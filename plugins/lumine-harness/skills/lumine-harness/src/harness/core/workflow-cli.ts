#!/usr/bin/env node
import { loadNodeMain, unavailableNodeRuntime } from "./node-bootstrap.ts";

const implementation = await loadNodeMain(() => import("./workflow-cli-main.ts"), { entryUrl: import.meta.url });
export const runWorkflowCommand: typeof import("./workflow-cli-main.ts").runWorkflowCommand = implementation
  ? implementation.runWorkflowCommand
  : unavailableNodeRuntime;

if (implementation && process.argv[1] && import.meta.url.endsWith(process.argv[1].replaceAll("\\", "/"))) {
  implementation.runWorkflowCli();
}
