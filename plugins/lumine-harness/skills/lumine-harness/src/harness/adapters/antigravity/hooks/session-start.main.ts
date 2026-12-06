import { readHookInput, writeHookOutput, normalizeHookInput } from "../../../core/hook-io.ts";
import { requireHarnessRoot } from "../../../core/root-resolver.ts";
import { buildSessionStartContext } from "../../../core/session-context.ts";
import { initializeSessionState, observeHarnessEvent } from "../../../core/work-status.ts";
import { appendVerificationEvent } from "../../../core/verification.ts";
import type { UnknownRecord } from "../../../core/contracts.ts";

export function handleAntigravitySessionStart(raw: UnknownRecord = {}): UnknownRecord {
  const input = normalizeHookInput("antigravity", "session_start", raw);
  const root = requireHarnessRoot(input);
  initializeSessionState(root, input);
  observeHarnessEvent(root, input, { eventId: input.eventId });
  appendVerificationEvent(root, input, { raw });
  return {
    injectSteps: [
      {
        systemMessage: {
          systemMessage: buildSessionStartContext({ ...input, root })
        }
      }
    ]
  };
}

export async function runHookMain(): Promise<void> {
  try {
    const raw = await readHookInput();
    writeHookOutput(handleAntigravitySessionStart(raw));
  } catch (error) {
    process.stderr.write(`antigravity session-start hook failed: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
