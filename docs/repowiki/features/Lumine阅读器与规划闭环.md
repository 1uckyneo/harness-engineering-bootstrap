---
id: lumine-workbench-and-planning-loop
title: Lumine 阅读器与规划闭环
summary: 说明 Lumine Harness 的纯 Markdown RepoWiki（docs/repowiki/）与统一四目录方案包（docs/plans/）双目录体系、Lumine 阅读器可控生命周期及交付后升格归档闭环。
type: business
status: current
locale: zh-CN
question: Lumine 如何把开工前的 specs/ 规格、design/ 原型、tasks/ 任务蓝图、改动影响与长期产品知识串成一个人类一眼看懂的闭环？
pillars:
  - features
  - overview
---

# Lumine 阅读器与规划闭环

Lumine Harness 将所有面向人的工程协作产物收敛为两大高价值目录，并由 **Lumine 阅读器**（`./.lumine/cli wiki reader start` 或前台 `./.lumine/cli wiki serve`）统一承载，覆盖开工前把关、改动后核查与长期知识沉淀：

1. **项目知识（`docs/repowiki/`）**：100% 纯 Markdown 活文档，按 `features/`、`architecture/`、`decisions/`、`guides/` 组织；所有文件与符号级指纹保存在单一 `.lumine/wiki.lock.json`，可选导航外置到 `.lumine/wiki-navigation.json`。
2. **方案与计划（`docs/plans/`）**：统一四目录方案包 `docs/plans/<方案名称>/{specs/,design/,tasks/,validation/}`，由 [plans-manager.ts](source://skills/lumine-harness/src/harness/core/plans-manager.ts#listPlanPackages) 自动解析多规格文档、多阶段任务进度、设计画板与分层验收（同时保留对旧外层 `spec.md`/`tasks.md` 的静默只读兼容）。
3. **变更透视（Change Lens）**：由 [change-lens.ts](source://skills/lumine-harness/src/harness/wiki/change-lens.ts#analyzeChangeLens) 追踪「未提交改动 / 上次拉取更新（`ORIG_HEAD..HEAD`）/ 最近 1 个或 5 个 Git Commit」的代码改动，并结合 `.lumine/wiki.lock.json` 全局基线检出非 Agent 手动提交造成的知识漂移。

```mermaid
flowchart LR
  subgraph planning["开工前把关（docs/plans/<方案名称>/）"]
    Specs["specs/\n总览与模块规格"] --> Design["design/\n离线原型 / Open Artifacts"]
    Design -.相对链接回写.-> Specs
    Specs --> Tasks["tasks/\n分阶段任务蓝图"]
  end
  subgraph delivery["实施与长期沉淀"]
    Tasks --> Verify["cli verify + validation/\n分层验收与实机证据"]
    Verify -->|人类确认后升格| Features["docs/repowiki/features/\n长期产品知识"]
    Features --> Archive["docs/plans/archive/\n整包归档可回溯"]
  end
```

## Lumine 阅读器核心体验与实现落点

```lumine-view
version: 1
id: workbench-codemap
type: codemap
title: Lumine 阅读器与规划闭环关键实现落点
items:
  - layer: 规划与方案包内核
    source: skills/lumine-harness/src/harness/core/plans-manager.ts
    symbol: listPlanPackages
    role: 解析四目录方案包（specs/、tasks/、design/、validation/）、Unicode 中文名、多任务文件进度汇总与分层验收
  - layer: 受控生命周期服务
    source: skills/lumine-harness/src/harness/wiki/reader-daemon.ts
    symbol: manageWikiReader
    role: 实现 wiki reader start|stop|restart|status，核验进程归属、自动避让冲突端口、绝不强杀未知 PID
  - layer: 只读回环 API
    source: skills/lumine-harness/src/harness/wiki/server.ts
    symbol: serveWiki
    role: 提供 /api/plans、/api/plan-preview、/api/plan-asset、/api/lens 与 /api/explainer 只读接口
  - layer: 方案与计划前端视图
    source: skills/lumine-harness/src/browser/reader-plans.tsx
    symbol: PlansView
    role: 渲染 specs/tasks/validation 多文档切换条、5 色 GFM Alerts、[NEW]/[MODIFY]/[DELETE] 徽章与设计舞台互跳
  - layer: 离线 ELK 图解引擎
    source: skills/lumine-harness/src/browser/reader-diagrams.tsx
    symbol: drawMermaid
    role: 默认内置离线 @mermaid-js/layout-elk 正交总线布局与自适应宽度缩放
  - layer: 一键客观验收
    source: skills/lumine-harness/src/harness/core/verify-runner.ts
    symbol: runVerify
    role: 执行健康检查、RepoWiki、方案包、UI taste 与配置验证命令并写入工作区指纹回执
```

## 交付闭环与防漂移约束

- **在 `specs/` 内直达设计预览并原位返回**：当 `specs/*.md` 或 `tasks/*.md` 以 `../design/*.html` 或 `../design/open-artifacts/<名称>` 相对链接指向设计产物时，Lumine 阅读器渲染跳转徽章；离线 HTML 原型进入带视口切换的设计舞台，Open Artifacts 工程展示零格式耦合的文件卡片并支持点击一键开源码抽屉，点击「← 返回」精准回到原标签页与原文档。
- **纯 Markdown 五色语义提示块与文件级蓝图**：方案包与 RepoWiki 均原生渲染 GFM `> [!NOTE|TIP|IMPORTANT|WARNING|CAUTION]` 左竖线色块及 `[NEW]/[MODIFY]/[DELETE]` 徽章，源码保持纯 Markdown 零内联 HTML。
- **实时验收回执与人工确认红线**：「分层验收」页顶部直接读取 `.lumine/local/verify-receipt.json`，以横幅提醒所有 `pending` 的人工验收项；`checkPlanPackages` 对未归档方案包擅自标记 `human: approved` 发出 `HUMAN_ACCEPTANCE_PREMATURE` 警告。
- **先升格，再归档**：功能经人类确认交付后，先将长期产品能力升格写入 `docs/repowiki/features/`，再执行 `./.lumine/cli plan archive <方案名称>` 整包归档。
