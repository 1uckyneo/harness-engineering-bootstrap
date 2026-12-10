# 方案包（`docs/plans/`）与分阶段任务蓝图规范

## 一、统一四目录方案包（零重构扩展，杜绝外层冗余）

凡是需要落盘审阅、追踪进度或验收的方案，**无论单功能还是大型多模块联动需求，一律采用统一的 `docs/plans/<方案名称>/` 四目录结构**（明确的小范围修复、纯问答或仅诊断直接处理，不进入 `docs/plans/`）：
- `specs/`：
  - `README.md`（15–30 行薄总览：只写整体目标、非目标与子规格索引表，**绝不复制子规格正文**）。
  - `<模块规格名>.md`（单功能为 `specs/<方案名称>.md`；多模块拆分为 `specs/01-认证授权.md`、`specs/02-计费账本.md` 等）。
- `tasks/`：
  - `README.md`（批次、依赖与阶段索引表，**绝不重复复制 `- [ ]` 复选框**，避免进度双写漂移）。
  - `<任务名>.md`（例如 `tasks/01-数据模型与接口.md`、`tasks/02-前端工作台与验证.md`，采用任务蓝图写法；Lumine 阅读器自动汇总所有任务文件的完成进度并生成顶部切换条）。
- `design/`（按需）：离线多页 HTML 原型（`*.html`）或 [Open Artifacts](https://github.com/openartifactsai/open-artifacts) 设计工程目录（`design/open-artifacts/<名称>/`）。
- `validation/`（按需）：`README.md`（分层验收记录）、可选专项报告 `*.md`，以及实机截图（`.png/.jpg/.webp/.svg`）和结构化证据（`.json/.txt/.log`）。

## 二、中文命名与相对链接规则

- **自然中文命名（遵循与 RepoWiki 相同的命名原则）**：`locale: zh-CN` 项目下，`<方案名称>`、`specs/<模块规格名>.md`、`tasks/<任务名>.md` 默认使用简洁自然的简体中文（保留 `README.md` 与 `SSE`/`OAuth`/`API` 等专有名词），不直译造词、不堆叠多个「与」或数量词；方案名称用 2–10 字业务名词短语（如 `首版产品方案`、`阅读体验与中文命名优化`），任务文件按「两位序号-动作对象」命名（如 `01-数据模型与接口.md`）；文件名不含 Windows 非法字符或空格尾部。
- **跨目录相对链接与外部初稿边界**：由于正文位于 `specs/` 或 `tasks/` 子目录内，引用同包其他目录产物时统一使用 `../` 相对路径：
  - 引用设计原型：`[总览原型](../design/01-overview.html)` 或 `[设计工程](../design/open-artifacts/排期工作台)`
  - 引用任务或验证：`[阶段一任务](../tasks/01-核心实现.md)`、`[分层验收](../validation/README.md)`
  - 引用源码符号：`[runVerify](source://src/core/verify-runner.ts#runVerify)`
  - 承接已有初稿时：项目内共享参考文档（如 `docs/references/`）可保留原位并用相对路径溯源；**项目外本机绝对路径绝不写入任何共享方案文档**，只沉淀消化后的业务规则与验收标准。
  Lumine 阅读器会自动识别以上所有链接，支持一键跳入互动设计舞台、查看设计工程文件、切换任务文件或打开高亮源码抽屉，并提供「← 返回」回到原标签页与原文档。

## 三、`tasks/<任务名>.md` 实施蓝图写法（融合 `/plan` 风格）

每份任务蓝图保持高信息密度、可直接按文件落地执行：

1. **目标与红线**：1–3 句讲清本任务文件负责的阶段边界与不可破坏的约束。
2. **语义提示块（纯 Markdown GFM Alerts）**：用 5 色原生提示块承载关键口径、前提、风险与红线，**严禁在 `.md` 中手写内联 HTML `<div style="...">`**，且不连续堆叠或嵌套：
   - `> [!NOTE]`（蓝）：已确认口径、范围与依赖前提。
   - `> [!TIP]`（绿）：推荐做法与提效捷径。
   - `> [!IMPORTANT]`（紫）：开工前必读的强约束或核心不变量。
   - `> [!WARNING]`（琥珀）：兼容性风险、破坏性变更或易踩坑边界。
   - `> [!CAUTION]`（红）：不可逆数据/安全高危红线。
3. **分阶段文件级改动蓝图**：按 Phase 列出精确文件落点与 `- [ ]` 复选框，并用 `[NEW]` / `[MODIFY]` / `[DELETE]` 明确操作类型（Lumine 阅读器自动着色为绿/琥珀/红徽章）：
   ```markdown
   ### Phase 1：核心接口与模型
   - [ ] [NEW] `src/services/billing.ts` — 新增计费汇总服务与幂等校验
   - [ ] [MODIFY] `src/routes/index.ts` — 挂载 `/api/billing/summary` 路由
   - [ ] [DELETE] `src/legacy/old-ledger.ts` — 移除废弃旧账本入口
   ```
4. **分层验证计划（Verification Plan）**：逐项列明自动化测试命令、真实运行/浏览器验收步骤、受影响的 `docs/repowiki/` 知识同步范围以及需人类签收的验收项。

## 四、分层验收与升格归档闭环

- **分层验收**：区分自动化测试、运行/实机、知识同步、人工验收；不适用维度标为 `na`，绝不伪造通过。
- **严禁 AI 自填人工验收**：在未归档方案包中，AI 必须将人工验收保持为 `pending`，等待人类明确确认并记录日期/备注后才可标记 `approved`（否则 `./.lumine/cli plan check` 报 `HUMAN_ACCEPTANCE_PREMATURE`）。
- **先升格，再归档**：产品功能交付确认后，先将长期有效的功能说明、业务规则与代码落点升格写入 `docs/repowiki/features/`，再运行 `./.lumine/cli plan archive <方案名称>` 整包移入 `docs/plans/archive/`。
