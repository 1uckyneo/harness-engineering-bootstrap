# 方案包（`docs/plans/`）与任务拆解规范

## 三种结构形态（按体量选择，严禁过度拆分）

1. **标准功能 / 技术变更包**：`docs/plans/<slug>/`
   - `spec.md`：目标、业务/技术规则、关键技术选型、设计回写链接、可观察 AC 列表。
   - `design/`（按需）：多页 HTML 原型（`*.html`）或 Open Artifact 画布目录（`project/canvas.json` + `*.dc.html`）。
   - `tasks.md`：模块落点、实施复选框清单（`- [ ]` / `- [x]`）与验证安排。
   - `validation/`（按需）：`README.md`（分层验收记录）与实机截图（`.png/.jpg/.webp/.svg`）或结构化证据（`.json/.txt/.log`）。
2. **大型多模块串联需求包**：`docs/plans/<slug>/`
   - `spec.md`：大需求总入口（整体目标、跨模块串联流程、共用概念与子规格导航）。
   - `specs/*.md`：按子模块拆分的详细规格（如 `specs/01-auth.md`、`specs/02-billing.md`），在工作台顶部自动生成子规格切换条。
   - 共用一套 `design/`、`tasks.md` 与 `validation/`，避免跨目录 M:N 散落和重复文档。
3. **轻量单文件方案**：`docs/plans/<slug>.md`
   - 适合小改动或明确局部重构，将目标、选型、`- [ ]` 任务清单与验收条目写在同一文件中。

## 命名与正文规范

- 任务清单文件统一命名为复数 **`tasks.md`**，与目录包内的 `spec.md`、`specs/*.md`、`design/`、`validation/` 明确区分。
- 在 `spec.md` 或 `specs/*.md` 中引用设计产物时，使用标准相对 Markdown 链接（如 `[概览原型](./design/01-overview.html)` 或 `[画布](./design/canvas/project/canvas.json)`），工作台会自动渲染跳转徽章并支持一键返回原文档。
- 可用 `source://path#symbol` 在 `spec.md` 或 `tasks.md` 中锚定关键源码，工作台会直接弹出高亮源码抽屉。

## 分层验收与归档闭环

- **分层验收**：区分自动化测试、运行/实机、知识同步、人工验收；不适用维度标为 `na`，不得伪造通过。
- **严禁 AI 自填人工验收**：在未归档方案包中，AI 必须将人工验收保持为 `pending`，等待人类明确确认并记录确认备注/日期后才可标记 `approved`（否则 `./.lumine/cli plan check` 会报 `HUMAN_ACCEPTANCE_PREMATURE`）。
- **先升格，再归档**：产品功能交付确认后，先将长期有效的功能介绍、业务规则与入口升格写入 `docs/repowiki/features/`，再运行 `./.lumine/cli plan archive <slug>` 将整个方案包移入 `docs/plans/archive/`。
