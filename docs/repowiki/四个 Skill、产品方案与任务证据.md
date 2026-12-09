---
id: lumine-workflow
title: 四个 Skill、方案包与客观验收
summary: 四个双语 Skill 按目标协同推进：在 docs/plans/<方案名称>/ 完成 specs/、按需 design/ 与分阶段 tasks/ 蓝图，以 ./.lumine/cli verify 客观验收并在交付后升格进 docs/repowiki/features/。
type: mechanism
status: current
locale: zh-CN
question: 四个双语 Skill 如何协同完成从开工前四目录方案包（docs/plans/）、多形态设计预览到无状态实施与分层验收的全链路？
pillars:
  - features
  - decisions
tags:
  - 工作流
  - 方案包
  - 四个Skill
  - 分层验收
aliases:
  - 工作流
  - 产品方案
  - 执行计划
  - 四个Skill
  - 任务证据
  - acceptance
relations:
  - target: lumine-architecture
    kind: related
    note: 理解 Skill、Core 与分发职责
  - target: lumine-root-config
    kind: depends_on
    note: 方案与证据依赖项目及仓库身份
  - target: lumine-task-check
    kind: related
    note: 停止门禁如何校验工作区指纹与验证回执
  - target: lumine-wiki
    kind: related
    note: 交付后功能如何升格并沉淀为 RepoWiki
---

<a id="lumine-workflow-overview"></a>
# 四个 Skill、方案包与客观验收

<a id="workflow-answer"></a>
## Skill 是能力入口，不是四道官僚手续

用户的目标可能是梳理需求、实现已确认方案、只读排查故障，或解释系统架构。Lumine 用四个双语日常 Skill 对应不同专业判断，用户无需先记住内部调度词：
- `lumine-plan`：Grill 澄清、领域建模、编写 `specs/` 规格与拆解分阶段 `tasks/` 文件级蓝图。
- `lumine-design`：在 `design/` 产出离线多板 HTML 原型、Open Artifact 多画板或原位前端页面，并回写 `specs/`。
- `lumine-run`：按已确认的 `tasks/` 实施、运行 `./.lumine/cli verify` 与 `./.lumine/cli wiki lens`、更新 `validation/` 分层验收；只读诊断时绝不改代码。
- `lumine-knowledge`：维护 100% 纯 Markdown 的 `docs/repowiki/`、将已交付功能升格进 `features/`、运行质量审计与受控启停 **Lumine 阅读器**。

```mermaid
flowchart LR
  subgraph pre["开工前把关（docs/plans/<方案名称>/）"]
    U["用户目标"] --> P["lumine-plan\nspecs/ 规格与 AC"]
    P -->|需要界面验证| D["lumine-design\ndesign/ 原型与画布"]
    D -.回写 ../design 链接.-> P
    P --> T["lumine-plan\ntasks/ 分阶段蓝图"]
  end
  subgraph exec["实施与长期沉淀"]
    T -->|人类确认| R["lumine-run\n编码与 cli verify"]
    R --> V["validation/\n分层验收与实机证据"]
    V -->|人类签收后升格| K["lumine-knowledge\nrepowiki/features/ + 归档"]
  end
```

<a id="workflow-routing"></a>
## 自然语言路由与防误触发边界

`phase-router.ts` 按中英文意图给出阶段候选，不替代人类授权。对于知识库与阅读器路由，系统严格要求显式命名空间（`Lumine 阅读器`、`卢米安阅读器`、`Lumine 项目阅读器`、`RepoWiki 阅读器`、`Lumine Reader`、`docs/repowiki`），绝不因泛化的“知识库”“知识库阅读器”等业务常见词误触发 `lumine-knowledge`。

<a id="workflow-docs"></a>
## 一条信息只有一个完整维护位置

| 读者的问题 | 唯一权威位置 | 严禁重复维护的内容 |
| --- | --- | --- |
| 为什么做、边界与验收标准是什么 | `docs/plans/<方案名称>/specs/`（`README.md` 薄总览 + `<模块规格名>.md`） | 详细文件级步骤与执行日志 |
| 视觉与交互怎么呈现 | `docs/plans/<方案名称>/design/`（离线 HTML 原型 / Open Artifact 画布） | 把大段交互稿贴进正文 |
| 分阶段改哪些文件、做到哪一步 | `docs/plans/<方案名称>/tasks/`（`README.md` 索引表 + `<任务名>.md` 蓝图与 `- [ ]`） | 在 `README.md` 重复复制复选框 |
| 实际测了什么、能否验收 | `docs/plans/<方案名称>/validation/`（`README.md` + 截图/日志） | 仅有“通过”字样而无命令/截图依据 |
| 当前系统实际上怎样工作 | `docs/repowiki/`（含升格后的 `features/`、架构、ADR 与指南） | 把未落地方案冒充现状 |

明确的小范围修复、规则维护、纯问答与仅诊断不强制建立 `docs/plans/` 方案包；小改动可使用单文件 `docs/plans/<方案名称>.md`。

<a id="grilling-writeback"></a>
## 澄清回写、分层验收与升格归档

1. **按需 Grill 与领域建模**：遇到关键歧义时，`lumine-plan` 读取内置 `vendor/grilling` 与 `vendor/domain-modeling`，每轮用户回答原位写回对应 `specs/<模块规格名>.md`；确定的长期术语与架构决策沉淀至 `docs/repowiki/decisions/`。
2. **四层独立验收**：`validation/README.md` 分开记录自动化测试（Automated）、运行/实机（Runtime）、知识同步（Knowledge）与人工验收（Human）；不适用项标为 `na`。`checkPlanPackages` 对未归档方案包擅自标记 `human: approved` 报 `HUMAN_ACCEPTANCE_PREMATURE`，防止 AI 越权代签。
3. **先升格，再归档**：人类确认交付后，先将长期产品能力写入 `docs/repowiki/features/`，再执行 `./.lumine/cli plan archive <方案名称>` 整包归档至 `docs/plans/archive/`。

```lumine-view
version: 1
id: workflow-v3-codemap
title: 方案包管理、工作流 CLI 与分层验收代码落点
type: codemap
items:
  - layer: 四目录方案包
    role: 扫描 docs/plans/ 目录包（specs/、tasks/、design/、validation/）与单文件，支持中文名与多任务进度汇总
    source: skills/lumine-harness/src/harness/core/plans-manager.ts
    symbol: listPlanPackages
  - layer: 工作流命令
    role: 提供 ./.lumine/cli verify 与 ./.lumine/cli plan <list|new|show|check|archive>
    source: skills/lumine-harness/src/harness/core/workflow-cli-main.ts
    symbol: runWorkflowCommand
  - layer: 客观验收器
    role: 执行健康、RepoWiki、方案包、UI taste 与配置命令检查并签发工作区指纹回执
    source: skills/lumine-harness/src/harness/core/verify-runner.ts
    symbol: runVerify
  - layer: 会话上下文与路由
    role: 注入精简规则路由并执行防业务词碰撞的意图匹配
    source: skills/lumine-harness/src/harness/core/phase-router.ts
    symbol: suggestHarnessPhases
```

## 关联源码

| 模块 | 源码入口 |
| --- | --- |
| 四个日常双语 Skill | [lumine-plan](source://skills/lumine-harness/assets/skills/lumine-plan/SKILL.md) / [lumine-design](source://skills/lumine-harness/assets/skills/lumine-design/SKILL.md) / [lumine-run](source://skills/lumine-harness/assets/skills/lumine-run/SKILL.md) / [lumine-knowledge](source://skills/lumine-harness/assets/skills/lumine-knowledge/SKILL.md) |
| 方案包与分层验收解析 | [plans-manager.ts#listPlanPackages](source://skills/lumine-harness/src/harness/core/plans-manager.ts#listPlanPackages) |
| 一键验收与工作流 CLI | [verify-runner.ts#runVerify](source://skills/lumine-harness/src/harness/core/verify-runner.ts#runVerify) / [workflow-cli-main.ts#runWorkflowCommand](source://skills/lumine-harness/src/harness/core/workflow-cli-main.ts#runWorkflowCommand) |
| 阶段交接与方法模块 | [stage-handoff.md](source://skills/lumine-harness/assets/skills/lumine-plan/references/stage-handoff.md) / [grilling](source://skills/lumine-harness/assets/skills/lumine-plan/vendor/grilling/INSTRUCTIONS.md) / [domain-modeling](source://skills/lumine-harness/assets/skills/lumine-plan/vendor/domain-modeling/INSTRUCTIONS.md) |
| 阶段路由与文档元数据 | [phase-router.ts#suggestHarnessPhases](source://skills/lumine-harness/src/harness/core/phase-router.ts#suggestHarnessPhases) / [documents.ts](source://skills/lumine-harness/src/harness/core/documents.ts) |
