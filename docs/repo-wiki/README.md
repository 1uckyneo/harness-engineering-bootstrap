---
id: lumine-project-overview
title: Lumine Harness
summary: "Lumine 让人和 Agent 在同一仓库里接续开发、查证实现。第一次使用，可以从一篇真实的知识文章开始。"
type: overview
status: current
locale: zh-CN
---

# Lumine Harness

开发做到一半换了会话，下一位 Agent 从哪里接手？Lumine Harness 让项目保留已确认的方案、执行进度和验证记录。Agent 把已核实的功能和约束写进项目的 Repo Wiki。你可以沿着文章找到源码或规则，核对结论，再决定下一步怎么做。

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

<!-- lumine-wiki-metadata:v1
{
  "aliases": [
    "卢米安",
    "项目协作",
    "功能知识",
    "wiki home"
  ],
  "repositories": [
    "project"
  ],
  "sources": [
    {
      "id": "entry",
      "repoId": "project",
      "path": "README.zh-CN.md",
      "kind": "source"
    },
    {
      "id": "knowledge",
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-knowledge/SKILL.md",
      "kind": "source"
    },
    {
      "id": "flow",
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-run/SKILL.md",
      "kind": "source"
    },
    {
      "id": "reader",
      "repoId": "project",
      "path": "skills/lumine-harness/src/browser/reader.tsx",
      "kind": "source"
    },
    {
      "id": "navigation",
      "repoId": "project",
      "path": "skills/lumine-harness/src/harness/wiki/navigation.ts",
      "kind": "source"
    },
    {
      "id": "contributing-rules",
      "repoId": "project",
      "path": "AGENTS.md",
      "kind": "source",
      "title": "Lumine Harness 源码仓库协作约定"
    }
  ],
  "sections": [
    {
      "id": "capabilities",
      "sources": [
        "entry",
        "knowledge"
      ]
    },
    {
      "id": "workflow-knowledge",
      "sources": [
        "flow",
        "knowledge"
      ]
    },
    {
      "id": "eng",
      "sources": [
        "entry",
        "contributing-rules"
      ]
    }
  ],
  "diagrams": [
    {
      "id": "workflow-knowledge-diagram",
      "title": "从功能方案到可复用的知识",
      "caption": "实施核实后维护正文和入口，后续发现缺口可以继续修订同一知识。",
      "sources": [
        "flow",
        "knowledge"
      ]
    }
  ],
  "relations": [
    {
      "target": "lumine-adoption",
      "kind": "related"
    },
    {
      "target": "lumine-workflow",
      "kind": "related"
    },
    {
      "target": "lumine-wiki-reader",
      "kind": "related"
    },
    {
      "target": "lumine-wiki",
      "kind": "related"
    },
    {
      "target": "reader-explanation",
      "kind": "related"
    },
    {
      "target": "lumine-collaboration-guide",
      "kind": "related"
    },
    {
      "target": "lumine-command-guide",
      "kind": "related"
    },
    {
      "target": "lumine-architecture",
      "kind": "related"
    }
  ]
}
-->
