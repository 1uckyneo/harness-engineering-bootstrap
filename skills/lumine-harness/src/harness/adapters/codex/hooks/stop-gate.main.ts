import { stderr } from "node:process";
import { decideStopHookResponse } from "./lib/stop-gate.ts";
import { readHookInput, writeHookOutput } from "../../../core/hook-io.ts";

export async function runHookMain(): Promise<void> {
  try {
    const input = await readHookInput();
    const response = decideStopHookResponse(input);
    if (response) writeHookOutput(response);
  } catch (error) {
    stderr.write(`stop-gate hook failed: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}
