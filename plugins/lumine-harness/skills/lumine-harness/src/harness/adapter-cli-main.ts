#!/usr/bin/env node
import path from "node:path";
import { adapterHelp, formatAdapterResult, formatSkillResult, runAdapterCommand, runSkillCommand } from "./adapter-manager.ts";
import { commandLocale } from "./core/messages.ts";

export function runAdapterCli(): void {
  const argv = process.argv.slice(2);
  const locale = commandLocale(argv);
  try {
    const rootIndex = argv.indexOf("--root");
    if (rootIndex >= 0 && (!argv[rootIndex + 1] || argv[rootIndex + 1].startsWith("--"))) throw new Error("--root requires a project directory.");
    const root = rootIndex >= 0 ? path.resolve(argv[rootIndex + 1]) : undefined;
    const filtered = argv.filter((_value, index) => rootIndex < 0 || (index !== rootIndex && index !== rootIndex + 1));
    const [command, ...args] = filtered;
    const options = { locale, ...(root ? { root, cwd: root } : {}) };
    if (!command || ["help", "--help", "-h"].includes(command) || (command === "adapter" && (!args.length || args.some((arg) => ["help", "--help", "-h"].includes(arg))))) {
      process.stdout.write(`${adapterHelp(locale)}\n`);
    } else if (command === "adapter") {
      const json = args.includes("--json");
      const details = args.includes("--details");
      const result = runAdapterCommand(args.filter((item) => !["--json", "--details"].includes(item)), { ...options, details });
      process.stdout.write(`${json ? JSON.stringify(result, null, 2) : formatAdapterResult(result)}\n`);
    } else if (command === "skills") {
      const result = runSkillCommand(args, options);
      process.stdout.write(`${formatSkillResult(result)}\n`);
    } else {
      throw new Error("Usage: adapter help | skills <list|search|inspect> ...");
    }
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${locale === "en" ? "Command failed" : "命令未完成"}: ${detail}\n`);
    process.exitCode = 2;
  }
}
