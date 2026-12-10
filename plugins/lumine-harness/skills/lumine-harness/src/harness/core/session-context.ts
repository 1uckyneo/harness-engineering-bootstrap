import { requireHarnessRoot, readRootManifest } from "./root-resolver.ts";
import { loadProjectConfig } from "./project-config.ts";
import { buildSharedSkillCatalog } from "./skill-catalog.ts";
import { listPlanPackages } from "./plans-manager.ts";
import type { HarnessHookInput, HarnessProduct } from "./contracts.ts";

export interface SessionContextInput extends Partial<HarnessHookInput> { root?: string; prompt?: string; product?: HarnessProduct; }

export function buildSessionStartContext(input: SessionContextInput = {}): string {
  const root = input.root ?? requireHarnessRoot(input);
  const manifest = readRootManifest(root);
  const config = loadProjectConfig(root);
  const zh = config.locale === "zh-CN";
  const wikiRoot = config.wiki.root.replace(/\/$/, "");
  const lines = zh ? [
    "Lumine 项目上下文：",
    `- 根目录：${root} | 规则入口：根 ${manifest.instructions} | 规范 Skill：${manifest.skills}（./.lumine/cli skills search <query>）。`,
    `- 角色分工：lumine-plan（统一四目录方案包 docs/plans/<方案名称>/{specs/,design/,tasks/,validation/}）、lumine-design（离线多页 HTML 原型 / Open Artifacts 设计工程 / 原位前端）、lumine-run（实施、无插件直读设计产物、分层验收与完成后升格至 ${wikiRoot}/features/）、lumine-knowledge（RepoWiki ${wikiRoot}/ 与 Lumine 阅读器）。`,
    `- 阶段交接：按 ${manifest.skills}/lumine-plan/references/stage-handoff.md 推进；开工前在 docs/plans/<方案名称>/ 完成 specs/、按需 design/ 与 tasks/ 确认；明确的小范围修复或纯问答直接处理，不制造额外流程仪式。`,
    "- 知识与验证：按需使用 ./.lumine/cli wiki query <query> 或直接读源码，冲突时以源码为准；改动代码后运行 ./.lumine/cli verify 完成项目健康、RepoWiki 校验、方案包检查、UI taste 与配置命令验证，并用 ./.lumine/cli wiki lens 查看源码到 RepoWiki 的影响映射。",
    "- 可视化审阅：运行 ./.lumine/cli wiki reader start 打开 Lumine 阅读器（项目知识 | 方案与计划 | 变更透视），支持源码直达、从 specs/ 直达设计预览与离线静态导出（wiki export）。"
  ] : [
    "Lumine project context:",
    `- Root: ${root} | Rules: root ${manifest.instructions} | Canonical Skills: ${manifest.skills} (./.lumine/cli skills search <query>).`,
    `- Roles: lumine-plan (unified 4-folder packages docs/plans/<plan-name>/{specs/,design/,tasks/,validation/}), lumine-design (offline multi-HTML prototypes / Open Artifacts folders / in-place frontend UI), lumine-run (implementation, plugin-free design handoff reading, layered acceptance, and promotion into ${wikiRoot}/features/), lumine-knowledge (RepoWiki ${wikiRoot}/ & Lumine Reader).`,
    `- Stage handoff: follow ${manifest.skills}/lumine-plan/references/stage-handoff.md; confirm pre-coding specs/, optional design/ previews, and tasks/ under docs/plans/<plan-name>/ before coding; handle small scoped fixes and pure Q&A directly without ceremony.`,
    "- Knowledge & verification: query ./.lumine/cli wiki query <query> or inspect source directly; after code edits run ./.lumine/cli verify for health, RepoWiki checks, plan checks, UI taste, and configured verification commands, and ./.lumine/cli wiki lens for symbol-to-RepoWiki impact.",
    "- Visual review: run ./.lumine/cli wiki reader start to open Lumine Reader (RepoWiki | Plans & Tasks | Change Lens) with source drawers, design jumping from specs/, and offline static export (wiki export)."
  ];
  if (manifest.migrationStatus && manifest.migrationStatus !== "complete") {
    lines.push(zh ? "- 迁移尚未完整收口：请完成核实并执行 finalize。" : "- Migration is not fully complete: verify and finalize the active migration.");
  }
  if (input.prompt) lines.push(buildSharedSkillCatalog(root, { query: input.prompt, limit: 3 }));
  const activePlans = listPlanPackages(root).filter((p) => !p.archived);
  if (activePlans.length) {
    lines.push(zh ? "- 进行中方案与任务包（按目标选择，不自动全部加载）：" : "- Active plan packages (select by goal; do not load all):");
    lines.push(...activePlans.slice(0, 8).map((p) => `  - ${p.rootPath} [${p.status}] ${p.title}`));
  }
  return lines.join("\n");
}
