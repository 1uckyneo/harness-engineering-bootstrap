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
  - lumine-anti-bloat-charter
  - lumine-architecture
---

# Lumine Harness

开发做到一半换了会话，或 AI 改完十几个文件后想确认“项目现在到底变成了什么样”？Lumine Harness 用 **Lumine 阅读器**（`项目知识 | 方案与计划 | 变更透视`）配合无状态客观验证（`./.lumine/cli verify`），让人在几分钟内直达真实源码符号、ELK 正交架构图与设计预览，彻底告别“向 AI 许愿”的黑盒维护。

```lumine-view
version: 1
id: lumine-v3-metrics
title: Lumine Harness 核心架构指标
type: metrics
items:
  - label: Lumine 阅读器
    value: "3 核心视图"
    hint: 项目知识 / 方案与计划 / 变更透视（内置离线 ELK 构图）
    tone: good
    source: skills/lumine-harness/src/browser/reader.tsx#ReaderApp
  - label: 知识元数据锁
    value: "1 个文件"
    hint: .lumine/wiki.lock.json 符号级指纹免疫误报
    tone: good
    source: skills/lumine-harness/src/harness/wiki/lockfile.ts#evaluateDocFreshness
  - label: 宿主 Adapter
    value: "6 大产品"
    hint: Codex / Antigravity / Qoder / Trae / OpenCode / DeepSeek
    source: skills/lumine-harness/src/harness/core/products.ts
  - label: 日常规范 Skill
    value: "4 个双语"
    hint: plan / design / run / knowledge 唯一真源
    source: skills/lumine-harness/assets/skills/lumine-plan/SKILL.md
```

<a id="capabilities"></a>
## 第一次使用，从哪里开始

1. **先读一篇真实文章。** [代码变了，哪些知识需要一起检查](architecture/变化如何定位知识影响.md) 用搜索行为的变化举例，解释为什么一篇指南需要更新，而另一篇可以保留。在 Lumine 阅读器里，还可以点击步骤、改变内联交互画布条件来验证自己的判断。
2. **在自己的仓库试一次。** [首次接入指南](architecture/首次采用、升级与迁移恢复.md#first-adoption) 给出了第一句话，以及动手前应当在提案中看到的文件、保留项、可选 `dev-servers` 配方和备份。
3. **提一个关于项目的问题。** 接入后跟着 [协作开发指南](guides/Lumine协作开发指南.md) 问一个真实功能、找到实现依据。准备开发时，沿同一条路径在 `docs/plans/<方案名称>/` 确认规格、原型与任务蓝图。

<a id="workflow-knowledge"></a>
## 从功能到可复用的知识

```mermaid
flowchart LR
  S["specs/ 明确目标与 AC"] --> D{"需要设计预览吗"}
  D -->|需要| V["design/ 验证并回写 specs/"]
  D -->|无需| P["tasks/ 拆解任务蓝图"]
  V --> P
  P --> R["lumine-run 实施与 verify"]
  R --> K["升格至 repowiki/features/"]
  K --> U["后续读者查证与 Change Lens"]
  U -.发现缺口.-> K
```

`specs/` 记下你想得到什么，`tasks/` 记下文件级实施步骤，`validation/` 说明实际检查了什么，`docs/repowiki/features/` 告诉后来的人今天可以怎样使用这个功能。查看 [Lumine 阅读器与规划闭环](features/Lumine阅读器与规划闭环.md) 与 [四个 Skill、方案包与客观验收](architecture/四个%20Skill、产品方案与任务证据.md)。

<a id="eng"></a>
## 开发与运行

想启停 Lumine 阅读器或查一条命令，可以照着 [常用指令与阅读器](guides/常用指令与阅读器.md) 操作。想追问一篇文章的依据，可以查看 [知识树、图解与来源阅读](architecture/知识树、图解与来源阅读.md)。

维护 Lumine 源码前，先读 [仓库协作约定](../../AGENTS.md) 与 [架构演进教训与反膨胀设计宪章](guides/架构演进教训与反膨胀设计宪章.md)，再查看 [Core、Skill、Adapter 与构建分发](architecture/Core、Skill、Adapter%20与构建分发.md)。

```lumine-view
version: 1
id: lumine-overview-codemap
title: 核心子系统入口速览
type: codemap
items:
  - layer: Lumine 阅读器
    role: 项目知识、方案与计划、变更透视 React 浏览器入口与受控生命周期守护
    source: skills/lumine-harness/src/browser/reader.tsx
    symbol: ReaderApp
  - layer: 知识与锁文件
    role: 纯 Markdown 解析、单一符号级锁文件与 9 大支柱审计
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
| [README.zh-CN.md](source://README.zh-CN.md) | 面向使用者的中文快速开始与双源安装入口 |
| [reader.tsx#ReaderApp](source://skills/lumine-harness/src/browser/reader.tsx#ReaderApp) | Lumine 阅读器主界面 |
| [reader-daemon.ts#manageWikiReader](source://skills/lumine-harness/src/harness/wiki/reader-daemon.ts#manageWikiReader) | Lumine 阅读器受控启停与端口避让 |
| [navigation.ts](source://skills/lumine-harness/src/harness/wiki/navigation.ts) | 项目知识目录解析（`.lumine/wiki-navigation.json`）与支柱自动归位 |
| [lumine-knowledge/SKILL.md](source://skills/lumine-harness/assets/skills/lumine-knowledge/SKILL.md) | RepoWiki 建库与 Lumine 阅读器管理指导 |
| [AGENTS.md](source://AGENTS.md) | Lumine Harness 源码仓库协作约定 |
