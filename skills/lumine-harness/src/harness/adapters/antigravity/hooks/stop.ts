import { runExternalHook } from "../../hook-bootstrap.ts";

await runExternalHook("antigravity stop", async () => {
  const implementation = await import("./stop.main.ts");
  await implementation.runHookMain();
});
