import { readHookInput, writeHookOutput, normalizeHookInput } from "../../../core/hook-io.ts";
import { requireHarnessRoot } from "../../../core/root-resolver.ts";
import { evaluateStopPolicy } from "../../../core/stop-policy.ts";
import { continuationDeliveryFor } from "../../../core/continuation-delivery.ts";
import { appendVerificationEvent } from "../../../core/verification.ts";
import type { UnknownRecord } from "../../../core/contracts.ts";

export function handleAntigravityStop(raw: UnknownRecord = {}): UnknownRecord {
  if (typeof raw.error === "string" && raw.error.trim()) return {};
  if (typeof raw.terminationReason === "string" && raw.terminationReason && raw.terminationReason !== "NO_TOOL_CALL") return {};
  if (raw.fullyIdle === false) return {};

  const input = normalizeHookInput("antigravity", "stop", raw);
  const root = requireHarnessRoot(input);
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
