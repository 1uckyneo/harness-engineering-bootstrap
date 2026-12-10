---
id: lumine-collaboration-guide
title: Lumine 协作开发指南
summary: 接入后提出第一个项目问题，沿回答核对依据。开发新功能时在 docs/plans/<方案名称>/ 完成规格、按需设计与分阶段任务蓝图，经 Lumine 阅读器把关后再实施。
type: guide
status: current
locale: zh-CN
question: 接入 Lumine Harness 后，团队如何用它提问查证、把关新需求与设计、并在换会话时无痛接续？
pillars:
  - operations
  - features
tags:
  - Lumine
  - 使用指南
relations:
  - lumine-workflow
  - lumine-command-guide
  - reader-explanation
---

# Lumine 协作开发指南

项目接入后，可以直接告诉 Agent 你想弄懂什么。先选自己熟悉的功能，看看它能否解释清楚，并带你找到真实源码依据。

> 我想了解这个项目。选一个核心功能，带我从入口走到结果，指出其中一条重要规则和支持这条规则的源码。

打开它引用的 RepoWiki 章节，点击行内符号链接即可在 **Lumine 阅读器**内查看带高亮的源码片段。在 Lumine 自己的仓库，可以从 [代码变了，哪些知识需要一起检查](../architecture/变化如何定位知识影响.md) 做同样的练习。

## 从一个目标开始（Specs → 按需 Design → Tasks → Run）

1. **编写规格（`specs/`）**：准备开发时，可以说“帮我在 `docs/plans/` 下为［功能名称］创建方案包，先在 `specs/` 列出目标、业务规则、关键技术选型和验收标准”。Agent 会梳理已有实现并提出待决问题；讨论结果写回对应 `specs/<模块规格名>.md`。
2. **按需设计（`design/`）**：需要对比界面或交互时，让 `lumine-design` 在同方案包的 `design/` 下产出离线多页 HTML 原型、[Open Artifacts](https://github.com/openartifactsai/open-artifacts) 设计工程目录（`design/open-artifacts/<名称>/`）或原位前端页面。确认后把 `../design/...` 相对链接与交互决定回写进规格文档，方便在 Lumine 阅读器中点击直达设计预览或工程文件。
3. **拆解分阶段任务蓝图（`tasks/`）**：规格确认后，在 `tasks/README.md` 与 `tasks/<任务名>.md` 中列出分阶段 `[NEW]` / `[MODIFY]` / `[DELETE]` 文件级落点、`- [ ]` 复选框和分层验证计划。你确认后，Agent 在约定范围内自主推进实施，不再对常规编码步骤反复请示。
4. **只读排查不改代码**：只想查原因时直接说“只找原因，给我依据，先别改代码”。局部小修、知识查询与独立核实都按本轮范围直接处理，不强行建方案包。

<a id="design-handoff"></a>
## 设计界面时，同事怎样接着做

- **原位前端页面**：说“用项目已有组件做这个页面，先用模拟数据，我想试试编辑和保存失败两种状态”。确认后直接接入真实业务数据。
- **离线 HTML 原型**：适合独立交互验证，放在 `docs/plans/<方案名称>/design/` 下，零外部 CDN，在 Lumine 阅读器中支持 `100% / 768px / 390px` 视口切换。
- **Open Artifacts 设计工程**：需要多画板可视化批注时，遵循 [Open Artifacts 团队协作边界](../../../skills/lumine-harness/assets/skills/lumine-design/references/open-artifact.md)，将共享工程放在 `docs/plans/<方案名称>/design/open-artifacts/<名称>/`（忽略 `.artifact.json` 与 `_agent/`）；未装插件的实现同学无需安装，直接以 `specs/` 为准并读取目录内实际源文件还原交互。

## 回答、验证与收尾升格

- **想知道答应了什么**：看 `docs/plans/<方案名称>/specs/` 中的目标、规则与 AC。
- **想知道开发到了哪里**：看 `docs/plans/<方案名称>/tasks/` 中的批次索引与各任务文件复选框进度。
- **想判断结果能否验收**：看 `docs/plans/<方案名称>/validation/README.md` 里的分层验收记录、实时 `cli verify` 回执与实机截图（AI 绝不代填人工通过）。
- **交付后怎么留存**：人类确认后，将长期产品能力升格写入 `docs/repowiki/features/`，再运行 `./.lumine/cli plan archive <方案名称>` 整包归档至 `docs/plans/archive/`。

换会话时可以直接说“继续 `docs/plans/<方案名称>/` 方案包，先告诉我当前 `tasks/` 进度和最近一次验证结果”。要启停 Lumine 阅读器或查看常用命令，见 [常用指令与阅读器](常用指令与阅读器.md)。维护 Lumine 源仓前，务必阅读 [仓库协作约定](../../../AGENTS.md) 与 [架构演进教训与反膨胀设计宪章](架构演进教训与反膨胀设计宪章.md)。

```lumine-view
version: 1
id: collaboration-guide-codemap
title: 日常协作命令与方案包源码入口
type: codemap
items:
  - layer: 四目录方案包
    role: 解析 docs/plans/<方案名称>/{specs/,design/,tasks/,validation/}、多任务文件进度与分层验收
    source: skills/lumine-harness/src/harness/core/plans-manager.ts
    symbol: listPlanPackages
  - layer: 实施与验收
    role: 执行 ./.lumine/cli verify 一键核检与工作区指纹回执
    source: skills/lumine-harness/src/harness/core/verify-runner.ts
    symbol: runVerify
```

## 关联源码

- [AGENTS.md](source://AGENTS.md)
- [lumine-plan/SKILL.md](source://skills/lumine-harness/assets/skills/lumine-plan/SKILL.md)
- [stage-handoff.md](source://skills/lumine-harness/assets/skills/lumine-plan/references/stage-handoff.md)
- [lumine-run/SKILL.md](source://skills/lumine-harness/assets/skills/lumine-run/SKILL.md)
- [lumine-design/SKILL.md](source://skills/lumine-harness/assets/skills/lumine-design/SKILL.md)
- [adoption.md](source://skills/lumine-harness/references/adoption.md)
