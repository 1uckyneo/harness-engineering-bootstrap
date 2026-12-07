import { createHash, randomUUID } from "node:crypto";
import { execFileSync, execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadProjectConfig, resolveProjectPath } from "./project-config.ts";
import { checkPlanPackages } from "./plans-manager.ts";
import { analyzeChangeLens } from "../wiki/change-lens.ts";
import { checkWiki } from "../wiki/engine.ts";
import { runChecks } from "../check-main.ts";

export interface ChangedWorkspaceFile {
  repoId: string;
  path: string;
  status: "added" | "modified" | "deleted";
}

export interface WorkspaceState {
  fingerprint: string;
  isGit: boolean;
  changedFiles: ChangedWorkspaceFile[];
  changedCodeFiles: ChangedWorkspaceFile[];
  changedUiFiles: ChangedWorkspaceFile[];
  changedWikiFiles: ChangedWorkspaceFile[];
}

export interface VerifyStepResult {
  name: string;
  ok: boolean;
  summary: string;
  details?: string[];
}

export interface VerifyReceipt {
  schemaVersion: 1;
  ok: boolean;
  workspaceFingerprint: string;
  verifiedAt: string;
  checks: VerifyStepResult[];
  needsSyncDocs: string[];
  changedCodeCount: number;
}

const IGNORED_PREFIX = /^(?:\.lumine\/local\/|\.lumine-migrations\/|\.playwright-cli\/|\.pnpm-store\/|output\/|node_modules\/|plugins\/lumine-harness\/skills\/|skills\/lumine-harness\/assets\/(?:harness|wiki-reader)\/)/;
const UI_EXT = /\.(?:vue|tsx|jsx|html)$/i;
const DOC_ONLY_EXT = /\.(?:md|txt)$/i;

const slash = (value: string): string => value.split(path.sep).join("/");
const sha = (value: string | Buffer): string => createHash("sha256").update(value).digest("hex");

function runGit(cwd: string, args: string[]): string | null {
  try {
    return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 10_000 });
  } catch {
    return null;
  }
}

export function computeWorkspaceState(root: string): WorkspaceState {
  const config = loadProjectConfig(root);
  const wikiRoot = slash(config.wiki.root).replace(/\/$/, "");
  const changedFiles: ChangedWorkspaceFile[] = [];
  const hashParts: string[] = [];
  let anyGit = false;

  for (const repo of config.repositories) {
    const repoRoot = resolveProjectPath(root, repo.path, "repository.path");
    const isGit = runGit(repoRoot, ["rev-parse", "--is-inside-work-tree"])?.trim() === "true";
    if (!isGit) continue;
    anyGit = true;
    const porcelain = runGit(repoRoot, ["status", "--porcelain=v1", "-uall"]) ?? "";
    for (const rawLine of porcelain.split(/\r?\n/)) {
      if (rawLine.length < 4) continue;
      const code = rawLine.slice(0, 2);
      let rel = rawLine.slice(3).trim();
      if (rel.includes(" -> ")) rel = rel.split(" -> ").pop()!.trim();
      if (rel.startsWith('"') && rel.endsWith('"')) rel = rel.slice(1, -1);
      rel = slash(rel);
      if (!rel || IGNORED_PREFIX.test(rel)) continue;
      const status: ChangedWorkspaceFile["status"] = code.includes("D") ? "deleted" : (code === "??" || code.includes("A")) ? "added" : "modified";
      changedFiles.push({ repoId: repo.id, path: rel, status });
      const abs = path.join(repoRoot, rel);
      let contentDigest = "deleted";
      if (status !== "deleted" && existsSync(abs)) {
        try {
          const stat = statSync(abs);
          if (stat.isFile()) {
            contentDigest = stat.size <= 2_000_000 ? sha(readFileSync(abs)) : `${stat.size}:${stat.mtimeMs}`;
          }
        } catch {
          contentDigest = "unreadable";
        }
      }
      hashParts.push(`${repo.id}:${status}:${rel}:${contentDigest}`);
    }
  }

  hashParts.sort();
  const changedWikiFiles = changedFiles.filter((f) => f.path === wikiRoot || f.path.startsWith(`${wikiRoot}/`));
  const changedCodeFiles = changedFiles.filter((f) => {
    if (f.path === wikiRoot || f.path.startsWith(`${wikiRoot}/`)) return false;
    if (f.path === ".lumine/wiki.lock.json") return false;
    if (f.path.startsWith("docs/plans/") || f.path.startsWith("docs/specs/") || f.path.startsWith("docs/product-specs/") || f.path.startsWith("docs/exec-plans/") || f.path.startsWith("docs/validation/")) return false;
    if (DOC_ONLY_EXT.test(f.path) && (f.path.startsWith("docs/") || /^(?:README|AGENTS|CHANGELOG|SECURITY)/i.test(f.path))) return false;
    return true;
  });
  const changedUiFiles = changedCodeFiles.filter((f) => f.status !== "deleted" && UI_EXT.test(f.path));

  return {
    fingerprint: hashParts.length ? sha(hashParts.join("\n")) : "clean",
    isGit: anyGit,
    changedFiles,
    changedCodeFiles,
    changedUiFiles,
    changedWikiFiles,
  };
}

export function verifyReceiptPath(root: string): string {
  return resolveProjectPath(root, ".lumine/local/verify-receipt.json", "verify receipt");
}

export function readVerifyReceipt(root: string): VerifyReceipt | null {
  const file = verifyReceiptPath(root);
  if (!existsSync(file)) return null;
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8")) as VerifyReceipt;
    if (parsed && parsed.schemaVersion === 1 && typeof parsed.workspaceFingerprint === "string") {
      return parsed;
    }
  } catch { /* ignore unreadable receipt */ }
  return null;
}

export function hasValidVerifyReceipt(root: string, workspaceFingerprint: string): boolean {
  const receipt = readVerifyReceipt(root);
  return Boolean(receipt && receipt.ok && receipt.workspaceFingerprint === workspaceFingerprint);
}

function writeVerifyReceipt(root: string, receipt: VerifyReceipt): void {
  const file = verifyReceiptPath(root);
  mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${randomUUID()}.tmp`;
  writeFileSync(tmp, JSON.stringify(receipt, null, 2) + "\n", { mode: 0o600 });
  renameSync(tmp, file);
}

export function runVerify(root: string, options: { skipCommands?: boolean; designTarget?: string } = {}): VerifyReceipt {
  const config = loadProjectConfig(root);
  const state = computeWorkspaceState(root);
  const checks: VerifyStepResult[] = [];

  // 1. Project health & instruction/skill contracts
  const health = runChecks(root, "health");
  checks.push({
    name: "health",
    ok: health.ok,
    summary: health.ok ? "Project health & contracts passed" : `${health.issues.length} health issue(s)`,
    ...(health.issues.length ? { details: health.issues.map((i) => `[${i.code}] ${i.message}`) } : {}),
  });

  // 2. Repo Wiki link / symbol / lockfile check
  try {
    const wiki = checkWiki(root);
    const wikiOk = wiki.status === "passed";
    checks.push({
      name: "wiki",
      ok: wikiOk,
      summary: wikiOk ? "Wiki verified" : `${wiki.issues.length} wiki issue(s)`,
      ...(wiki.issues.length ? { details: wiki.issues.slice(0, 15).map((i) => `[${i.code}] ${i.document ? `${i.document}: ` : ""}${i.message}`) } : {}),
    });
  } catch (error) {
    checks.push({
      name: "wiki",
      ok: false,
      summary: error instanceof Error ? error.message : String(error),
    });
  }

  // 3. Plans & Designs packages contract check
  const planCheck = checkPlanPackages(root);
  checks.push({
    name: "plans",
    ok: planCheck.ok,
    summary: planCheck.ok ? `Plans & Designs passed (${planCheck.packages.length} packages)` : `${planCheck.issues.length} plan issue(s)`,
    ...(planCheck.issues.length ? { details: planCheck.issues.map((i) => `[${i.code}] ${i.path ? `${i.path}: ` : ""}${i.message}`) } : {}),
  });

  // 4. Auto taste check on dirty UI files
  if (state.changedUiFiles.length > 0) {
    const tasteDetails: string[] = [];
    for (const file of state.changedUiFiles.slice(0, 20)) {
      const repo = config.repositories.find((r) => r.id === file.repoId);
      const rel = repo && repo.path !== "." ? slash(path.posix.join(repo.path, file.path)) : file.path;
      const res = runChecks(root, "taste", rel);
      for (const issue of res.issues) tasteDetails.push(`${issue.path ?? rel}: ${issue.message}`);
    }
    checks.push({
      name: "taste",
      ok: tasteDetails.length === 0,
      summary: tasteDetails.length === 0
        ? `UI taste check passed (${Math.min(state.changedUiFiles.length, 20)} dirty UI files)`
        : `${tasteDetails.length} placeholder/UI issue(s)`,
      ...(tasteDetails.length ? { details: tasteDetails } : {}),
    });
  }

  // 5. Optional explicit design artifact check
  if (options.designTarget) {
    const design = runChecks(root, "design", options.designTarget);
    checks.push({
      name: "design",
      ok: design.ok,
      summary: design.ok ? `Design verified (${options.designTarget})` : `${design.issues.length} design issue(s)`,
      ...(design.issues.length ? { details: design.issues.map((i) => `[${i.code}] ${i.message}`) } : {}),
    });
  }

  // 6. Configured project verify commands
  const verifyCommands = Array.isArray(config.verify?.commands) ? config.verify.commands : [];
  if (!options.skipCommands && verifyCommands.length > 0) {
    for (const cmd of verifyCommands) {
      try {
        execSync(cmd, { cwd: root, stdio: "pipe", encoding: "utf8", timeout: 180_000 });
        checks.push({ name: `cmd:${cmd}`, ok: true, summary: `Passed: ${cmd}` });
      } catch (error) {
        const err = error as { stdout?: string; stderr?: string; message?: string };
        const tail = [err.stderr, err.stdout].filter(Boolean).join("\n").trim().split(/\r?\n/).slice(-8);
        checks.push({
          name: `cmd:${cmd}`,
          ok: false,
          summary: `Failed: ${cmd}`,
          details: tail.length ? tail : [err.message ?? "Command exited non-zero"],
        });
      }
    }
  }

  // 7. Change Lens awareness for Wiki impact
  let needsSyncDocs: string[] = [];
  try {
    const lens = analyzeChangeLens(root, { range: "working" });
    needsSyncDocs = lens.affectedDocuments.filter((d) => d.syncStatus === "needs-sync").map((d) => d.id);
  } catch { /* non-fatal */ }

  const ok = checks.every((c) => c.ok);
  const receipt: VerifyReceipt = {
    schemaVersion: 1,
    ok,
    workspaceFingerprint: state.fingerprint,
    verifiedAt: new Date().toISOString(),
    checks,
    needsSyncDocs,
    changedCodeCount: state.changedCodeFiles.length,
  };
  writeVerifyReceipt(root, receipt);
  return receipt;
}
