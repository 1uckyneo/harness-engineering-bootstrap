import { requireHarnessRoot, readRootManifest } from "./root-resolver.ts";
import { loadProjectConfig } from "./project-config.ts";
import { buildSharedSkillCatalog } from "./skill-catalog.ts";
import { listSpecPackages } from "./specs-manager.ts";
import type { HarnessHookInput, HarnessProduct } from "./contracts.ts";

export interface SessionContextInput extends Partial<HarnessHookInput> { root?: string; prompt?: string; product?: HarnessProduct; }

export function buildSessionStartContext(input: SessionContextInput = {}): string {
  const root = input.root ?? requireHarnessRoot(input);
  const manifest = readRootManifest(root);
  const config = loadProjectConfig(root);
  const zh = config.locale === "zh-CN";
  const lines = zh ? [
    "Lumine 项目上下文：",
    `- 根目录：${root} | 规则入口：根 ${manifest.instructions} | 规范 Skill：${manifest.skills}（./.lumine/cli skills search <query>）。`,
    `- 角色分工：lumine-plan（方案与计划 docs/specs/）、lumine-design（多板 HTML 原型 / Open Artifact / 原位前端）、lumine-run（实施与四维验证）、lumine-knowledge（Repo Wiki 与三核可视化工作台）。`,
    `- 阶段交接：按 ${manifest.skills}/lumine-plan/references/stage-handoff.md 推进；开工前在 docs/specs/ 完成方案、必要设计面与实施计划确认；明确的小范围修复或纯问答直接处理，不制造额外流程仪式。`,
    "- 知识与验证：按需使用 ./.lumine/cli wiki query <query> 或直接读源码，冲突时以源码为准；改动代码后运行 ./.lumine/cli verify 完成项目健康、Wiki 校验、UI taste 与配置命令验证，并用 ./.lumine/cli wiki lens 查看源码到 Wiki 的影响映射。",
    "- 可视化审阅：运行 ./.lumine/cli wiki serve 打开三核 HTML 工作台（项目知识 | 方案与设计 | 变更透视），支持源码直达与静态导出。"
  ] : [
    "Lumine project context:",
    `- Root: ${root} | Rules: root ${manifest.instructions} | Canonical Skills: ${manifest.skills} (./.lumine/cli skills search <query>).`,
    "- Roles: lumine-plan (docs/specs/ specs & plans), lumine-design (multi-board HTML prototypes / Open Artifact / in-place frontend UI), lumine-run (implementation & 4D verification), lumine-knowledge (Repo Wiki & 3-core HTML workbench).",
    `- Stage handoff: follow ${manifest.skills}/lumine-plan/references/stage-handoff.md; confirm pre-coding specs, optional design previews, and plans under docs/specs/ before coding; handle small scoped fixes and pure Q&A directly without ceremony.`,
    "- Knowledge & verification: query ./.lumine/cli wiki query <query> or inspect source directly; after code edits run ./.lumine/cli verify for health, Wiki checks, UI taste, and configured verification commands, and ./.lumine/cli wiki lens for symbol-to-Wiki impact.",
    "- Visual workbench: run ./.lumine/cli wiki serve to open the 3-core HTML workbench (Repo Wiki | Specs & Designs | Change Lens)."
  ];
  if (manifest.migrationStatus && manifest.migrationStatus !== "complete") {
    lines.push(zh ? "- 迁移尚未完整收口：请完成核实并执行 finalize。" : "- Migration is not fully complete: verify and finalize the active migration.");
  }
  if (input.prompt) lines.push(buildSharedSkillCatalog(root, { query: input.prompt, limit: 3 }));
  const activeSpecs = listSpecPackages(root).filter((s) => !s.archived);
  if (activeSpecs.length) {
    lines.push(zh ? "- 进行中方案包（按目标选择，不自动全部加载）：" : "- Active spec packages (select by goal; do not load all):");
    lines.push(...activeSpecs.slice(0, 8).map((s) => `  - ${s.rootPath} [${s.status}] ${s.title}`));
  }
  return lines.join("\n");
}
