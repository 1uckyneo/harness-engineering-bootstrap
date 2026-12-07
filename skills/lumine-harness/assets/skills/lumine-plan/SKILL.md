---
name: lumine-plan
description: 规划产品或技术方案，在开工前完成 Grill 澄清、领域建模、Spec 编写、设计回写与任务清单确认，输出面向人类审阅的 docs/plans/ 方案包与分层验收标准。
---

# lumine-plan：开工前规划、澄清、规格与任务拆解

## 核心职责

在真正改动业务代码之前，把模糊想法变成人类在 3 分钟内就能看懂、拍板的 `docs/plans/` 方案与任务包：

- **统一入口，按体量自适应**：
  - **标准功能 / 技术变更**：`docs/plans/<slug>/`（`spec.md`、`[design/]`、`tasks.md`、`[validation/]`），运行 `./.lumine/cli plan new <slug> --title "..."` 初始化。
  - **大型多模块串联需求**：`docs/plans/<slug>/`（总览 `spec.md` + 分模块 `specs/*.md` + 共用 `design/` + 统一 `tasks.md` + `validation/`），运行 `./.lumine/cli plan new <slug> --multi --title "..."` 初始化。
  - **小改动 / 单点需求**：单文件 `docs/plans/<slug>.md`（`./.lumine/cli plan new <slug> --single`），把目标、技术点、任务复选框与验收标准写在一份文件里。
  - 完整目录边界与写法规范见 `references/spec-and-tasks.md`。

## 推荐工作流（Spec → 按需 Design → Tasks）

1. **按需澄清与建模**：
   - 需求含糊或存在关键产品/边界分歧时，按 `references/grill.md` 与 `vendor/grilling/` 逐项追问澄清，不靠猜测开工。
   - 涉及复杂业务实体、状态流转或跨模块规则时，按 `vendor/domain-modeling/` 梳理领域模型与不变量。
2. **编写规格（`spec.md` / `specs/*.md`）**：
   - 写清背景目标、适用范围与非目标、核心场景与规则、关键技术选型（推荐用 `lumine-view` 的 `decision` / `comparison` / `callout` 卡片，避免强拆独立的 `tech-spec`）。
   - 定义可观察的验收标准（`### AC-001：...`、`### AC-002：...`），明确哪些项属于自动化、运行/实机、知识同步或人工验收（不适用项标为 `na`，不强凑全绿）。
3. **按需衔接设计并回写同一份 Spec**：
   - 涉及界面、复杂交互或视觉改版时，交由 `lumine-design` 在 `docs/plans/<slug>/design/` 生成多板 HTML 原型、Open Artifact 画布或原位前端页面。
   - 设计确认后，用相对链接把最终原型/画布路径与交互结论回写进 `spec.md`（例如 `[工作台全景原型](./design/01-overview.html)`），工作台阅读 `spec.md` 时可直接点击跳入互动设计舞台预览。
4. **拆解任务清单（`tasks.md`）**：
   - 使用 `- [ ]` 复选框列出模块落点、实现顺序、风险回退与验证命令；小改动可直接内联在单文件 `docs/plans/<slug>.md` 中。
   - 明确收尾动作：交付确认后将长期产品功能升格至 `docs/repowiki/features/`，再归档本方案包。
5. **人类把关（阶段交接）**：
   - 遵循 `references/stage-handoff.md`：告知人类可通过 `./.lumine/cli wiki serve` 打开工作台的「方案与计划」标签页审阅规格、点开原型、核对任务与验收清单，确认后再进入 `lumine-run` 实施。

## 常用命令

```bash
./.lumine/cli plan list                         # 查看进行中方案包
./.lumine/cli plan new <slug> --title "..."     # 创建标准方案包（--multi 创建多模块包，--single 创建单文件）
./.lumine/cli plan show <slug>                  # 查看单个方案包结构与进度
./.lumine/cli plan check                        # 检查设计引用与人工验收状态约束
./.lumine/cli plan archive <slug>               # 交付并升格至 RepoWiki 后整包归档至 docs/plans/archive/
```
