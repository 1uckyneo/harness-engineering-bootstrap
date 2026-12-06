import { stderr } from "node:process";
import { buildSessionStartOutput } from "./lib/session-start-context.ts";
import { normalizeHookInput, readHookInput, writeHookOutput } from "../../../core/hook-io.ts";
import { requireHarnessRoot } from "../../../core/root-resolver.ts";
import { initializeSessionState, observeHarnessEvent } from "../../../core/work-status.ts";
import { appendVerificationEvent } from "../../../core/verification.ts";

export async function runHookMain(): Promise<void> {
  try {
    const raw = await readHookInput();
    const input = normalizeHookInput("codex", "session_start", raw);
    const root = requireHarnessRoot(input);
    initializeSessionState(root, input);
    observeHarnessEvent(root, input, { eventId: input.eventId });
    appendVerificationEvent(root, input, { raw });
    writeHookOutput(buildSessionStartOutput({ ...raw, cwd: input.cwd }));
  } catch (error) {
    stderr.write(`session-start hook failed: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}
