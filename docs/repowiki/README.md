---
id: lumine-project-overview
title: Lumine Harness
summary: Lumine 让人和 Agent 在同一仓库里接续开发、查证实现。第一次使用，可以从一篇真实的知识文章开始。
type: overview
status: current
locale: zh-CN
question: Lumine Harness 如何帮人类看懂 AI 改过或维护中的项目现状、把关开工前方案并持续验证？
pillars:
  - overview
  - architecture
aliases:
  - 卢米安
  - 项目协作
  - 功能知识
  - wiki home
relations:
  - lumine-adoption
  - lumine-workflow
  - lumine-wiki-reader
  - lumine-wiki
  - reader-explanation
  - lumine-collaboration-guide
  - lumine-command-guide
  - lumine-architecture
---

# Lumine Harness

开发做到一半换了会话，或 AI 改完十几个文件后想确认“项目现在到底变成了什么样”？Lumine Harness 用 **三核 HTML 可视化工作台**（`项目知识 | 方案与设计 | 变更透视`）配合极简无状态验证（`./.lumine/cli verify`），让人在几分钟内直达真实源码符号与设计预览，彻底告别“向 AI 许愿”的黑盒维护。

```lumine-view
version: 1
id: lumine-v3-metrics
title: Lumine Harness v3 核心架构指标
type: metrics
items:
  - label: 可视化工作台
    value: "3 核心标签"
    hint: 项目知识 · 方案与设计 · 变更透视
    tone: good
    source: skills/lumine-harness/src/browser/reader.tsx#ReaderApp
  - label: 知识元数据锁
    value: "1 个文件"
    hint: .lumine/wiki.lock.json 符号级指纹免疫误报
    tone: good
    source: skills/lumine-harness/src/harness/wiki/lockfile.ts#evaluateDocFreshness
  - label: 宿主 Adapter
    value: "6 大产品"
    hint: Codex · Antigravity · Qoder · Trae · OpenCode · DeepSeek
    source: skills/lumine-harness/src/harness/core/products.ts
  - label: 日常规范 Skill
    value: "4 个双语"
    hint: plan · design · run · knowledge 唯一真源
    source: skills/lumine-harness/assets/skills/lumine-plan/SKILL.md
```

<a id="capabilities"></a>
## 第一次使用，从哪里开始

1. **先读一篇真实文章。** [代码变了，哪些知识需要一起检查](变化如何定位知识影响.md) 用搜索行为的变化举例，解释为什么一篇指南需要更新，而另一篇可以保留。在本地阅读器里，还可以点击步骤、改变例子条件来验证自己的判断。
2. **在自己的仓库试一次。** [首次接入指南](首次采用、升级与迁移恢复.md#first-adoption) 给出了第一句话，以及动手前应当在提案中看到的文件、保留项和备份。
3. **提一个关于项目的问题。** 接入后跟着[协作开发指南](guides/Lumine协作开发指南.md)问一个真实功能、找到实现依据。准备开发时，沿同一条路径确认需求、安排实施和查看验证结果。

<a id="workflow-knowledge"></a>
## 从功能到可复用的知识

```mermaid
flowchart LR
  S[方案明确角色和功能] --> D{需要验证设计吗}
  D -->|需要| V[选合适载体验证并回写]
  D -->|无需| P[安排实施和验证]
  V --> P
  P --> R[实现并核实]
  R --> K[更新功能说明与入口]
  K --> U[后来读者理解与核实]
  U -->|发现缺口| K
```

产品方案记下你想得到什么，验证记录说明实际检查了什么，Wiki 告诉后来的人今天可以怎样使用这个功能。再次调整同一功能时，可以从同一份方案、任务和文章继续。查看[一项需求怎样从方案走到验证](四个%20Skill、产品方案与任务证据.md)。

<a id="eng"></a>
## 开发与运行

想打开阅读器或查一条命令，可以照着[常用指令](guides/常用指令与阅读器.md)说。想追问一篇文章的依据，可以[从正文找到来源](知识树、图解与来源阅读.md)。

维护 Lumine 源码时，先读[仓库协作约定](../../AGENTS.md)，再查看 [Core、Skill、Adapter 怎样构建与分发](Core、Skill、Adapter%20与构建分发.md)。知识出现冲突时，参阅[增量更新与恢复](Wiki%20扫描、检索、增量更新与阅读.md)。

```lumine-view
version: 1
id: lumine-overview-codemap
title: 核心子系统入口速览
type: codemap
items:
  - layer: 三核工作台
    role: 项目知识、方案与设计预览、变更透视 React 浏览器入口
    source: skills/lumine-harness/src/browser/reader.tsx
    symbol: ReaderApp
  - layer: 知识与锁文件
    role: 无尾注 Markdown 解析、符号级锁文件与 9 大支柱审计
    source: skills/lumine-harness/src/harness/wiki/lockfile.ts
    symbol: evaluateDocFreshness
  - layer: 无状态验收
    role: 工作区指纹门禁与 ./.lumine/cli verify 一键核检
    source: skills/lumine-harness/src/harness/core/verify-runner.ts
    symbol: runVerify
```

## 关联源码

| 文件 | 职责 |
| --- | --- |
| [README.zh-CN.md](source://README.zh-CN.md) | 面向使用者的中文快速开始与安装入口 |
| [reader.tsx#ReaderApp](source://skills/lumine-harness/src/browser/reader.tsx#ReaderApp) | 三核 HTML 可视化工作台主界面 |
| [navigation.ts](source://skills/lumine-harness/src/harness/wiki/navigation.ts) | 项目知识目录解析与支柱自动归位 |
| [lumine-knowledge/SKILL.md](source://skills/lumine-harness/assets/skills/lumine-knowledge/SKILL.md) | 高表现力 Repo Wiki 维护指导 |
| [lumine-run/SKILL.md](source://skills/lumine-harness/assets/skills/lumine-run/SKILL.md) | 无状态实施与分层验收指导 |
| [AGENTS.md](source://AGENTS.md) | Lumine Harness 源码仓库协作约定 |
