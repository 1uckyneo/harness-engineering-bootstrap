import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { resolveProjectPath } from "./project-config.ts";
import { recordSessionBaseline } from "./workspace-gate.ts";
import type {
  HarnessHookInput,
  HarnessProduct,
  HarnessSessionInput,
  SessionState,
  SessionStatePatch,
  SharedSkill,
  UnknownRecord
} from "./contracts.ts";

type RuntimeHookInput = HarnessHookInput & { raw?: UnknownRecord };

interface EventOptions {
  eventId?: string | null;
  userInitiated?: boolean;
}

export interface CurrentSessionPointer {
  product: HarnessProduct;
  sessionId: string;
  updatedAt: string;
}

function requireIdentity(product: HarnessProduct, sessionId: string | null | undefined): asserts sessionId is string {
  if (!product || !sessionId || sessionId === "unknown") {
    throw new Error("Harness session identity requires explicit product and sessionId.");
  }
}

function safe(value: unknown): string {
  return String(value).replace(/[^a-z0-9_.-]+/gi, "_").slice(0, 120);
}

export function hashRuntimeIdentifier(value: unknown): string {
  return createHash("sha256").update(String(value)).digest("hex");
}

export function getSessionStatePath(root: string, product: HarnessProduct, sessionId: string | null): string {
  requireIdentity(product, sessionId);
  return resolveProjectPath(
    root,
    `.lumine/local/runtime/sessions/${safe(product)}--${safe(sessionId)}--${hashRuntimeIdentifier(sessionId)}.json`,
    "session state"
  );
}

export function getCurrentSessionPointerPath(root: string, product: HarnessProduct): string {
  if (!product) throw new Error("Harness product is required.");
  return resolveProjectPath(root, `.lumine/local/runtime/current/${safe(product)}.json`, "session pointer");
}

export function writeCurrentSessionPointer(root: string, product: HarnessProduct, sessionId: string | null): void {
  requireIdentity(product, sessionId);
  const file = getCurrentSessionPointerPath(root, product);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify({ product, sessionId, updatedAt: new Date().toISOString() }, null, 2)}\n`, "utf8");
}

export function readCurrentSessionPointer(root: string, product: HarnessProduct): CurrentSessionPointer | null {
  const file = getCurrentSessionPointerPath(root, product);
  if (!existsSync(file)) return null;
  try { return JSON.parse(readFileSync(file, "utf8")) as CurrentSessionPointer; } catch { return null; }
}

export function listCurrentSessionPointers(root: string): CurrentSessionPointer[] {
  const dir = resolveProjectPath(root, ".lumine/local/runtime/current", "session pointers");
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => {
      try { return JSON.parse(readFileSync(path.join(dir, entry.name), "utf8")) as CurrentSessionPointer; } catch { return null; }
    })
    .filter((item): item is CurrentSessionPointer => Boolean(item?.product && item?.sessionId));
}

export function readSessionState(root: string, product: HarnessProduct, sessionId: string | null): SessionState | null {
  const file = getSessionStatePath(root, product, sessionId);
  if (!existsSync(file)) return null;
  try { return JSON.parse(readFileSync(file, "utf8")) as SessionState; } catch { return null; }
}

export function writeSessionState(root: string, product: HarnessProduct, sessionId: string | null, patch: SessionStatePatch = {}): SessionState {
  requireIdentity(product, sessionId);
  const file = getSessionStatePath(root, product, sessionId);
  mkdirSync(path.dirname(file), { recursive: true });
  const current = readSessionState(root, product, sessionId);
  const next: SessionState = {
    ...current,
    ...patch,
    schemaVersion: 3,
    product,
    sessionId,
    updatedAt: new Date().toISOString()
  };
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  renameSync(temp, file);
  return next;
}

export function initializeSessionState(root: string, input: HarnessSessionInput): SessionState {
  requireIdentity(input.product, input.sessionId);
  try { recordSessionBaseline(root, input.product, input.sessionId); } catch { /* non-fatal in minimal fixtures */ }
  const now = new Date().toISOString();
  writeCurrentSessionPointer(root, input.product, input.sessionId);
  const current = readSessionState(root, input.product, input.sessionId);
  const mode = input.sessionMode ?? current?.sessionMode ?? null;
  const resetRead = mode === "resume" || mode === "compact";
  if (current) {
    const expectedSkills = Array.isArray(current.expectedSkills)
      ? (resetRead ? current.expectedSkills.map((skill) => ({ ...skill, read: false, readAt: null })) : current.expectedSkills)
      : [];
    return writeSessionState(root, input.product, input.sessionId, {
      cwd: input.cwd,
      resumedAt: now,
      sessionMode: mode,
      expectedSkills,
      expectedSkillRead: expectedSkills.length ? expectedSkills.every((skill) => skill.read) : Boolean(!resetRead && current.expectedSkillRead)
    });
  }
  return writeSessionState(root, input.product, input.sessionId, {
    cwd: input.cwd,
    startedAt: now,
    sessionMode: mode,
    expectedSkill: null,
    expectedSkillPath: null,
    expectedSkillRead: false,
    expectedSkills: [],
    usedSkills: []
  });
}

export function observeHarnessEvent(root: string, input: RuntimeHookInput, options: EventOptions = {}): SessionState {
  requireIdentity(input.product, input.sessionId);
  const state = readSessionState(root, input.product, input.sessionId) ?? initializeSessionState(root, input);
  const userInitiated = options.userInitiated ?? input.userInitiated ?? input.event === "prompt_submit";
  if (userInitiated && input.event === "prompt_submit") {
    try { recordSessionBaseline(root, input.product, input.sessionId); } catch { /* non-fatal */ }
    writeCurrentSessionPointer(root, input.product, input.sessionId);
  }
  return state;
}

/** Adapter event coverage, not a claim that a real host emitted a read event. */
export function skillReadObservability(product: HarnessProduct): "tool_events" | "not_observable" {
  return ["qoder", "deepseek-harness"].includes(product) ? "tool_events" : "not_observable";
}

export function recordUsedSkill(root: string, input: HarnessSessionInput, skill: SharedSkill): SessionState {
  const state: Partial<SessionState> = readSessionState(root, input.product, input.sessionId) ?? {};
  const usedSkills = Array.isArray(state.usedSkills) ? state.usedSkills : [];
  const next = usedSkills.some((item) => item.name === skill.name && item.source === skill.relativeSource && item.contentHash === skill.hash)
    ? usedSkills
    : [...usedSkills.filter((item) => item.name !== skill.name), { name: skill.name, source: skill.relativeSource, readAt: new Date().toISOString(), contentHash: skill.hash }];
  return writeSessionState(root, input.product, input.sessionId, { usedSkills: next });
}
