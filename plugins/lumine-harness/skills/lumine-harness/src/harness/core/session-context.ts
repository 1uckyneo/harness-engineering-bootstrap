import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { requireHarnessRoot, readRootManifest } from "./root-resolver.ts";
import { loadProjectConfig } from "./project-config.ts";
import { buildSharedSkillCatalog } from "./skill-catalog.ts";
import { readSessionState } from "./work-status.ts";
import type { HarnessHookInput, HarnessProduct } from "./contracts.ts";

export interface SessionContextInput extends Partial<HarnessHookInput> { root?: string; prompt?: string; product?: HarnessProduct; }
function activePlans(root: string): string[] {
  const dir = path.join(root, "docs", "exec-plans", "active");
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isFile() && entry.name.endsWith(".md")).filter((entry) => {
    const source = readFileSync(path.join(dir, entry.name), "utf8");
    const status = source.match(/^status:\s*["']?([^"'\s]+)["']?\s*$/m)?.[1] ?? "";
    return /^(active|in-progress|ready|awaiting_user_review|awaiting_product_runtime_verification)$/.test(status);
  }).map((entry) => `docs/exec-plans/active/${entry.name}`).sort();
}
function shellArg(value: unknown): string { return `'${String(value).replaceAll("'", `'"'"'`)}'`; }
export function buildSessionStartContext(input: SessionContextInput = {}): string {
  const root = input.root ?? requireHarnessRoot(input);
  const manifest = readRootManifest(root);
  const config = loadProjectConfig(root);
  const zh = config.locale === "zh-CN";
  const lines = zh ? [
    "Lumine 项目上下文：",
    `- 根目录：${root} | 规则入口：根 ${manifest.instructions} | 规范 Skill：${manifest.skills}（./.lumine/cli skills search <query>）。`,
    `- 角色分工：lumine-plan（需求/Spec/Plan）、lumine-design（按需设计）、lumine-run（实施/验证/诊断）、lumine-knowledge（Repo Wiki 建库、wiki blueprint/audit/sync/export 与阅读器）。`,
    `- 阶段交接：按 ${manifest.skills}/lumine-plan/references/stage-handoff.md 推进；产品开发跨阶段（Spec → 必要设计回写 → Exec Plan → Run）须用户明确确认，阶段内自主推进；局部修复可直接处理。`,
    "- 知识与验证：按需使用 ./.lumine/cli wiki query <query> 或直接读源码，矛盾或过期时以源码为准；仅诊断或验证可以报告失败后完成，不因此自动修复；区分自动化测试、真实运行与人工接受。",
    "- 任务作用域：进入实施时使用 session begin --mode implement 并通过 task record / task bind 绑定目标、范围与证据；普通问答、只读分析与规划无需额外建任务（strict 模式见项目配置）。",
    "- 收尾协议：在回复末尾独立行输出 WORK_STATUS: done | continue | blocked（受阻原因与下一步写在正文）。"
  ] : [
    "Lumine project context:",
    `- Root: ${root} | Rules: root ${manifest.instructions} | Canonical Skills: ${manifest.skills} (./.lumine/cli skills search <query>).`,
    "- Roles: lumine-plan (Spec/Exec Plan), lumine-design (visual/interaction design), lumine-run (implement/verify/diagnose), lumine-knowledge (Repo Wiki blueprint/audit/sync/export/reader).",
    `- Stage handoff: follow ${manifest.skills}/lumine-plan/references/stage-handoff.md; wait for explicit user confirmation between feature stages (Spec -> optional design -> Exec Plan -> Run), work autonomously within a confirmed stage; scoped repairs may proceed directly.`,
    "- Knowledge & verification: use ./.lumine/cli wiki query <query> or inspect source directly as needed; diagnosis or verification may finish with failures without auto-fixing; separate automated checks, runtime evidence and human acceptance.",
    "- Request scope: declare implementation turns with session begin --mode implement and bind goal/scope/evidence via task record / task bind; ordinary Q&A, read-only analysis and planning need no implementation task (unless strict mode is configured).",
    "- Stop protocol: end with one terminal WORK_STATUS: done | continue | blocked line (explain blockers and next steps in prose)."
  ];
  if (manifest.migrationStatus && manifest.migrationStatus !== "complete") lines.push(zh ? "- 迁移尚未完整收口：请完成核实并执行 finalize。" : "- Migration is not fully complete: verify and finalize the active migration.");
  if (input.prompt) lines.push(buildSharedSkillCatalog(root, { query: input.prompt, limit: 3 }));
  if (input.product && input.sessionId) {
    const taskId = readSessionState(root, input.product, input.sessionId)?.taskId;
    if (taskId) lines.push(`${zh ? "- 已绑定任务" : "- Bound task"}: ${taskId}; ./.lumine/cli task show ${shellArg(taskId)}`);
  }
  if (input.product && ["deepseek-harness"].includes(input.product)) lines.push(`${zh ? "- 此宿主需要显式记录结束状态" : "- This host requires an explicit status record"}: ./.lumine/cli work-status <status> --product ${shellArg(input.product)} --session-id ${shellArg(input.sessionId)}.`);
  const plans = activePlans(root);
  if (plans.length) { lines.push(zh ? "- 活跃计划（按目标选择，不自动全部加载）：" : "- Active plans (select by goal; do not load all):"); lines.push(...plans.map((plan) => `  - ${plan}`)); }
  return lines.join("\n");
}
