import { runExternalHook } from "../../hook-bootstrap.ts";

await runExternalHook("antigravity session-start", async () => {
  const implementation = await import("./session-start.main.ts");
  await implementation.runHookMain();
});
