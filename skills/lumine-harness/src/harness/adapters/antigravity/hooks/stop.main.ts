import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { readHookInput, writeHookOutput, normalizeHookInput } from "../../../core/hook-io.ts";
import { requireHarnessRoot } from "../../../core/root-resolver.ts";
import { evaluateStopPolicy } from "../../../core/stop-policy.ts";
import { continuationDeliveryFor } from "../../../core/continuation-delivery.ts";
import { appendVerificationEvent } from "../../../core/verification.ts";
import type { UnknownRecord } from "../../../core/contracts.ts";

interface TranscriptMessage {
  text: string;
  emissionId: string | null;
}

function resolveTranscriptFile(file: unknown): string | null {
  if (typeof file !== "string" || !file.trim()) return null;
  if (path.basename(file) === "transcript.jsonl") {
    const full = path.join(path.dirname(file), "transcript_full.jsonl");
    if (existsSync(full)) return full;
  }
  return existsSync(file) ? file : null;
}

export function extractAntigravityTranscriptMessage(file: unknown): TranscriptMessage | null {
  const target = resolveTranscriptFile(file);
  if (!target) return null;
  try {
    const lines = readFileSync(target, "utf8").trim().split(/\r?\n/).reverse();
    for (const line of lines) {
      if (!line.trim()) continue;
      const item = JSON.parse(line) as Record<string, unknown>;
      if (item.type === "USER_INPUT" || item.source === "USER_EXPLICIT" || item.role === "user") break;
      const hasToolCalls = Array.isArray(item.tool_calls) && item.tool_calls.length > 0;
      if (item.type === "PLANNER_RESPONSE" && !hasToolCalls && typeof item.content === "string" && item.content.trim()) {
        const emissionId = item.step_index !== undefined && item.step_index !== null
          ? `antigravity-step:${String(item.step_index)}:${String(item.created_at ?? "")}`
          : null;
        return { text: item.content, emissionId };
      }
      if (item.role === "assistant" && typeof item.text === "string" && item.text.trim()) {
        return { text: item.text, emissionId: null };
      }
      const message = item.message as Record<string, unknown> | undefined;
      if (message?.role === "assistant" && typeof message.content === "string" && message.content.trim()) {
        return { text: message.content, emissionId: null };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function handleAntigravityStop(raw: UnknownRecord = {}): UnknownRecord {
  if (typeof raw.error === "string" && raw.error.trim()) return {};
  if (typeof raw.terminationReason === "string" && raw.terminationReason && raw.terminationReason !== "NO_TOOL_CALL") return {};
  if (raw.fullyIdle === false) return {};

  const input = normalizeHookInput("antigravity", "stop", raw);
  const root = requireHarnessRoot(input);
  if (!input.lastAssistantMessage?.trim()) {
    const extracted = extractAntigravityTranscriptMessage(raw.transcriptPath);
    if (extracted) {
      input.lastAssistantMessage = extracted.text;
      if (!input.statusEmissionId && extracted.emissionId) input.statusEmissionId = extracted.emissionId;
    }
  }
  const decision = evaluateStopPolicy(input, { root });
  appendVerificationEvent(root, input, { raw, decision });
  const delivery = continuationDeliveryFor(input.product, decision);
  if ((decision.disposition === "reject_completion" || decision.disposition === "request_continuation")
    && decision.shouldDeliver === true && delivery === "automatic") {
    return { decision: "continue", reason: decision.message };
  }
  return {};
}

export async function runHookMain(): Promise<void> {
  try {
    const raw = await readHookInput();
    writeHookOutput(handleAntigravityStop(raw));
  } catch (error) {
    process.stderr.write(`antigravity stop hook failed: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
