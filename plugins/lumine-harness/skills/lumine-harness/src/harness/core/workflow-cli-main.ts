import { requireHarnessRoot } from "./root-resolver.ts";
import { commandLocale, formatCommandError, formatHumanIssue } from "./messages.ts";
import { archiveSpecPackage, checkSpecPackages, createSpecPackage, findSpecPackage, listSpecPackages } from "./specs-manager.ts";
import { runVerify } from "./verify-runner.ts";

function flagValue(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  if (index < 0) return undefined;
  if (!args[index + 1] || args[index + 1].startsWith("--")) throw new Error(`${name} requires a value.`);
  return args[index + 1];
}

export function runWorkflowCommand(args: string[]): unknown {
  const rootArg = flagValue(args, "--root");
  const root = requireHarnessRoot({ root: rootArg });
  const command = args[0] ?? "help";

  if (command === "verify") {
    const skipCommands = args.includes("--skip-commands");
    const designTarget = flagValue(args, "--design");
    return runVerify(root, { skipCommands, designTarget });
  }

  if (command === "spec") {
    const sub = args[1] ?? "list";
    if (sub === "list") {
      const includeArchived = args.includes("--archived") || args.includes("--all");
      const specs = listSpecPackages(root, { includeArchived });
      return { specs };
    }
    if (sub === "show") {
      const slug = args[2];
      if (!slug || slug.startsWith("--")) throw new Error("Usage: spec show <slug>");
      const pkg = findSpecPackage(root, slug);
      if (!pkg) throw new Error(`Spec package not found: ${slug}`);
      return pkg;
    }
    if (sub === "new") {
      const slug = args[2];
      if (!slug || slug.startsWith("--")) throw new Error("Usage: spec new <slug> [--title \"...\"] [--single]");
      const title = flagValue(args, "--title");
      const singleFile = args.includes("--single");
      return createSpecPackage(root, slug, { title, mode: singleFile ? "single" : "package" });
    }
    if (sub === "archive") {
      const slug = args[2];
      if (!slug || slug.startsWith("--")) throw new Error("Usage: spec archive <slug>");
      return archiveSpecPackage(root, slug);
    }
    if (sub === "check") {
      return checkSpecPackages(root);
    }
    throw new Error("Usage: spec <list|new|show|check|archive> [slug] [--title ...] [--single] [--archived] [--json]");
  }

  throw new Error("Usage: verify [--skip-commands] [--design <path>] [--json] | spec <list|new|show|check|archive> ...");
}

export function runWorkflowCli(): void {
  const argv = process.argv.slice(2);
  const locale = commandLocale(argv);
  const zh = locale === "zh-CN";
  const jsonOut = argv.includes("--json");
  try {
    const result = runWorkflowCommand(argv);
    if (jsonOut) {
      console.log(JSON.stringify(result, null, 2));
      if (result && typeof result === "object" && "ok" in result && (result as { ok: boolean }).ok === false) {
        process.exitCode = 1;
      }
      return;
    }
    if (argv[0] === "verify") {
      const receipt = result as ReturnType<typeof runVerify>;
      console.log(zh ? `Lumine 验收核检：${receipt.ok ? "通过" : "未通过"}` : `Lumine verify: ${receipt.ok ? "passed" : "failed"}`);
      for (const check of receipt.checks) {
        console.log(`  [${check.ok ? "OK" : "FAIL"}] ${check.name}: ${check.summary}`);
        for (const line of check.details ?? []) console.log(`    - ${line}`);
      }
      if (receipt.needsSyncDocs.length > 0) {
        console.log(zh
          ? `  [提示] 受本次改动影响且待复核同步的 Wiki：${receipt.needsSyncDocs.join(", ")}`
          : `  [Note] Wiki pages potentially impacted by changes: ${receipt.needsSyncDocs.join(", ")}`);
      }
      if (!receipt.ok) process.exitCode = 1;
      return;
    }
    if (argv[0] === "spec") {
      const sub = argv[1] ?? "list";
      if (sub === "list") {
        const { specs } = result as { specs: ReturnType<typeof listSpecPackages> };
        if (!specs.length) {
          console.log(zh ? "当前没有方案包（docs/specs/）。" : "No spec packages found under docs/specs/.");
          return;
        }
        for (const s of specs) {
          console.log(`- ${s.slug} [${s.status}] ${s.title} (${s.designBoards.length} design, ${s.acceptance.length} AC) -> ${s.rootPath}`);
        }
        return;
      }
      if (sub === "check") {
        const { ok, issues } = result as ReturnType<typeof checkSpecPackages>;
        console.log(zh ? `方案包检查：${ok ? "通过" : "发现问题"}` : `Spec check: ${ok ? "passed" : "failed"}`);
        for (const issue of issues) console.log(formatHumanIssue(issue, locale));
        if (!ok) process.exitCode = 1;
        return;
      }
      console.log(JSON.stringify(result, null, 2));
      return;
    }
  } catch (error) {
    console.error(formatCommandError(error, locale));
    process.exitCode = 2;
  }
}
