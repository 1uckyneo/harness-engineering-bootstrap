---
name: lumine-knowledge
description: 构建与维护面向人类深度理解的高表现力 RepoWiki（docs/repowiki/），支持极简 Frontmatter、行内源码符号链接、默认展开的 lumine-html 交互画布、左图右步分栏、单一锁文件 wiki.lock.json 与三核可视化工作台。
---

# lumine-knowledge：高表现力 RepoWiki 与三核工作台

## 核心目标

RepoWiki 不是给机器消费的台账，而是让人类开发者在 5 分钟内看懂项目现状、已交付产品功能（`features/`）与核心机制，并随时一键跳到真实源码符号的可视化工程知识库。

## 目录结构与 9 大知识支柱

默认目录为 `docs/repowiki/`（已有项目保留其 `.lumine/project.json` 中配置的 `wiki.root`），按职责清晰分层：
- `README.md`：项目总览与阅读地图。
- `features/`：已交付并升格的长期产品功能说明与业务规则（方案包归档前必须将长期功能升格至此，避免归档后产品知识流失）。
- `architecture/`、`decisions/`、`guides/`：系统架构、关键架构决策（ADR）与开发运行指南。

先运行 `./.lumine/cli wiki blueprint` 扫描项目拓扑、技术栈与覆盖缺口，确保核心支柱有高质量页面覆盖：
1. 系统全景（`overview`）
2. 目录与模块拓扑（`structure`）
3. 技术栈与依赖（`tech-stack`）
4. 架构分层与依赖关系（`architecture`）
5. 核心产品功能与业务流程（`features`）
6. 数据模型与状态持久化（`data-model`）
7. 接口协议与对外契约（`interfaces`）
8. 关键技术选型与架构决策 ADR（`decisions`）
9. 开发运行、安全边界与运维（`operations`）

## 极简正文格式（零尾注）

每篇 `docs/repowiki/**/*.md` 只保留纯净、人类可读的 Markdown：

- **极简 Frontmatter**：仅需 `title`、`summary`、`question`（本页回答的核心问题）、`pillars`（关联支柱）、可选 `relations` 与 `watch`（目录监听路径）。**严禁写入任何文末机器 JSON 尾注块**。
- **行内源码符号锚点**：在正文或列表里直接写 `[handleLogin](source://src/auth/login.ts#handleLogin)`，系统自动提取来源并在工作台一键弹出对应符号高亮源码；所有文件与符号指纹统一保存在单一 `.lumine/wiki.lock.json`（同文件无关改动自动免疫误报）。

## 富视觉表现力组件（优先使用）

让复杂机制一目了然，拒绝大段枯燥文字：
1. **默认展开的交互式 HTML 画布（```` ```lumine-html ````）**：
   ````markdown
   ```lumine-html title="门禁状态模拟器" height="440"
   <style>/* 使用 --paper / --accent 等工作台暖色变量 */</style>
   <div id="sim">...</div>
   <script>/* 零外部 CDN 依赖的交互脚本 */</script>
   ```
   ````
   无需注册任何 `registry.json`，打开页面直接默认渲染，自带 `100% / 768px / 390px` 视口切换与全屏按钮。
2. **左图右步交互分栏**：紧邻放置 `mermaid` 图与引用该图 `diagram` ID 的 `lumine-view`（`type: steps`），宽屏自动呈现左侧粘性固定架构图 + 右侧分步讲解点击高亮节点。
3. **结构化 `lumine-view` 卡片**：
   - `codemap`：按分层泳道自动归组，直达符号源码。
   - `decision`：ADR 架构与技术选型决策卡（`choice` / `alternatives` / `rationale` / `tradeoffs`）。
   - `tabs`：多角色/多方案标签页切换。
   - `metrics`：关键规模与健康指标卡网格。
   - `design-showcase`：多原型 / Open Artifact / 原位前端展示卡。
   - `callout`（`invariant` / `boundary` / `warning` / `note`）与 `comparison`。

## 常用维护命令

```bash
./.lumine/cli wiki blueprint          # 扫描项目结构、技术栈与 9 大支柱覆盖缺口
./.lumine/cli wiki sync --all         # 重建 .lumine/wiki.lock.json 符号级指纹基线
./.lumine/cli wiki audit              # 深度审计结构、符号锚点、图解、ADR 与视觉可读性
./.lumine/cli wiki lens               # 变更透视：追踪当前改动到源码符号与 RepoWiki 的影响
./.lumine/cli wiki migrate            # 将旧版尾注文档无损迁移为极简 Frontmatter + wiki.lock.json
./.lumine/cli wiki serve              # 启动三核 HTML 工作台（项目知识 | 方案与计划 | 变更透视）
./.lumine/cli wiki export --out dist  # 导出零依赖离线静态 HTML 站点
```
