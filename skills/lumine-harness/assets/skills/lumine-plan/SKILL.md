---
name: lumine-plan
description: 规划产品或技术方案，在开工前完成 Grill 澄清、领域建模、规格（specs/）编写、设计回写与分阶段任务蓝图（tasks/）确认，输出面向人类审阅的 docs/plans/ 方案包与分层验收标准。
---

# lumine-plan：开工前规划、澄清、规格与任务蓝图

## 核心职责

在真正改动业务代码之前，把模糊想法收敛为人类 3 分钟内能看懂、拍板的 `docs/plans/` 方案包：

- **统一四目录方案包（标准功能与大型多模块需求一律同构，便于自然拓展）**：
  - `docs/plans/<方案名称>/`（运行 `./.lumine/cli plan new <方案名称> --title "..."` 初始化）：
    - `specs/`：`README.md`（15–30 行精简总览，严禁复制子规格正文）+ `<模块规格名>.md`（单功能通常为 `specs/<方案名称>.md`，大需求按模块拆分多个 `specs/<模块规格名>.md`）。
    - `tasks/`：`README.md`（批次与进度索引表，严禁重复写 `- [ ]` 复选框）+ `<任务名>.md`（如 `tasks/01-数据结构与接口.md`，采用文件级实施蓝图写法，支持多阶段拆分）。
    - `design/`（按需）：离线多页 HTML 原型（`*.html`）或 [Open Artifacts](https://github.com/openartifactsai/open-artifacts) 设计工程目录（`design/open-artifacts/<名称>/`）。
    - `validation/`（按需）：`README.md`（分层验收记录）及实机截图、日志与专项验证文档（`*.md`）。
- **轻量单文件方案（仅限极小改动）**：`docs/plans/<方案名称>.md`（`./.lumine/cli plan new <方案名称> --single`），把目标、选型、`- [ ]` 任务与验收标准写在一份文件里。
- **中文项目命名默认简体中文**：当项目 `locale: zh-CN` 时，`<方案名称>`、`specs/<模块规格名>.md` 与 `tasks/<任务名>.md` 默认使用简洁清晰的简体中文（仅保留 `README.md` 与必要技术专有名词，如 `SSE`、`OAuth`）。
- 完整目录边界与写法规范见 [方案包与任务蓝图规范](references/spec-and-tasks.md)。

## 推荐工作流（Specs → 按需 Design → Tasks）

1. **按需澄清与领域建模**：
   - 需求含糊或存在产品/边界分歧时，按 [Grill 澄清](references/grill.md) 与 `vendor/grilling/` 逐项追问澄清，不靠猜测开工。
   - 涉及复杂业务实体、状态流转或跨模块不变量时，按 `vendor/domain-modeling/` 梳理领域模型。
2. **编写规格（`specs/README.md` + `specs/<模块规格名>.md`）**：
   - `specs/README.md` 只保留总目标、模块导航表与全局非目标（15–30 行）。
   - `specs/<模块规格名>.md` 写清场景、业务规则、关键技术选型（优先用 `lumine-view` 的 `decision` / `comparison` / `callout` 或原生 GFM Alert）以及可观察验收标准（`### AC-001：...`），不适用维度标为 `na`。
3. **按需衔接设计并回写规格**：
   - 涉及界面、交互或视觉改版时，交由 `lumine-design` 在 `docs/plans/<方案名称>/design/` 生成离线多板 HTML 原型、[Open Artifacts](https://github.com/openartifactsai/open-artifacts) 工程目录（`design/open-artifacts/<名称>/`）或原位前端页面。
   - 设计确认后，用相对链接把最终原型/工程目录与交互结论回写进 `specs/<模块规格名>.md`（注意相对路径从 `specs/` 向上一层，例如 `[工作台原型](../design/01-overview.html)`），在 **Lumine 阅读器**中点击可直接查看设计预览或工程文件并一键返回原规格。
4. **拆解分阶段任务蓝图（`tasks/README.md` + `tasks/<任务名>.md`）**：
   - `tasks/<任务名>.md` 融合结构化蓝图写法：先写**目标与核心红线**，用纯 Markdown 5 色 GFM Alert（`> [!NOTE]` / `> [!TIP]` / `> [!IMPORTANT]` / `> [!WARNING]` / `> [!CAUTION]`）突出关键口径、依赖边界与高危风险（**严禁手写 `<div style="...">`，且不连续堆叠或嵌套**）；正文按阶段列出 `[NEW]` / `[MODIFY]` / `[DELETE]` 文件级落点与 `- [ ]` 复选框，文末附分层验证计划（自动化 / 运行实机 / 知识同步 / 人工确认）。
   - 明确交付收尾动作：人类确认后将长期产品功能升格至 `docs/repowiki/features/`，再执行归档。
5. **人类把关（阶段交接）**：
   - 遵循 [阶段交接原则](references/stage-handoff.md)：告知人类可通过 `./.lumine/cli wiki reader start` 打开 **Lumine 阅读器**的「方案与计划」标签页审阅规格、原型、任务蓝图与验收清单，确认后再进入 `lumine-run` 实施。

## 常用命令

```bash
./.lumine/cli plan list                            # 查看进行中方案包
./.lumine/cli plan new <方案名称> --title "..."     # 创建标准四目录方案包（--single 创建单文件）
./.lumine/cli plan show <方案名称>                  # 查看单个方案包结构、多任务文件进度与验收摘要
./.lumine/cli plan check                           # 检查设计引用与人工验收状态约束
./.lumine/cli plan archive <方案名称>               # 交付并升格至 RepoWiki 后整包归档至 docs/plans/archive/
```
