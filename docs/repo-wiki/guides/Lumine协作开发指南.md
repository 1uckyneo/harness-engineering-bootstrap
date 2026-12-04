---
id: lumine-collaboration-guide
title: "Lumine 协作开发指南"
summary: "接入后提出第一个项目问题，沿回答核对依据。开发新功能时选用合适的设计方式，通过同一份方案和设计原件交接。"
type: guide
status: current
locale: zh-CN
---

# Lumine 协作开发指南

项目接入后，可以直接告诉 Agent 你想弄懂什么。先选自己熟悉的功能，看看它能否解释清楚，并带你找到依据。

> 我想了解这个项目。选一个核心功能，带我从入口走到结果，指出其中一条重要规则和支持这条规则的源码。

你应该能从回答里看懂谁发起操作、下一步发生什么、在哪个条件下结果会改变。打开它引用的 Wiki 章节，沿来源核对其中一个判断。在 Lumine 自己的仓库，可以从[代码变了，哪些知识需要一起检查](../变化如何定位知识影响.md)做同样的练习。如果答案和实际使用不一致，把差异告诉 Agent，请它核对相关实现和说明。

## 从一个目标开始

准备开发时，可以说“先把这个需求整理成产品方案，列出要解决的问题和验收条件”。Agent 梳理已有规则，把尚未决定的问题提出来。讨论结果会写回同一份产品方案（Spec），方便下一轮继续。

如果操作界面需要比较，先看设计，选定后把影响行为的决定写回方案。如果目标已经明确且无需设计，可以说“确认这份方案，开始编写执行计划”。等计划说明了要改哪里、怎样验证，再决定是否让 Agent 实施。

只想排查问题也可以直接说“只找原因，给我依据，先别改代码”。局部修复、知识查询与独立核实都按这次请求的范围处理。

<a id="design-handoff"></a>
## 设计界面时，同事怎样接着做

想直接试用项目里的页面，可以说“用项目已有组件做这个页面，先用模拟数据，我想试试编辑和保存失败两种状态”。你会在独立的开发入口看到实际组件；确认后，开发者能沿用这些组件，在获准实施时接入业务数据。如果只需比较配色或页面布局，一张参考图或独立 HTML 原型就够了。

需要一起批注、调整多个画板时，可以说“用 Open Artifact 做这项设计，把确认采用的画板链接写进产品方案”。首次接入或以后升级时都可以指定团队的设计父目录，默认是 `docs/design-docs/artifacts/`。每项设计保存在自己的子目录，团队共享原件。

接手时从产品方案打开对应画布。想继续改设计的同事可以用 Open Artifact 打开原件；想实现页面的同事直接从 Git 读取 `project/canvas.json` 找到选定的画板，再读对应的 `.dc.html`、样式与资源，用项目自己的组件还原交互。有插件的同事以后仍能在同一份画布上续改。[设计画布的创建与接手](../../../skills/lumine-harness/assets/skills/lumine-design/references/open-artifact.md)

## 回答与成果

- **想知道答应了什么**，看产品方案里的目标、规则和验收条件。
- **想知道开发到了哪里**，看执行计划（Plan）的当前进度和下一步。
- **想判断结果能否使用**，看验证记录（Validation）里的实际操作、结果和未覆盖项。要了解今天这个功能怎么用，再回到 Wiki 的功能说明。

## 继续与完成

换会话时可以说“继续这项任务，先告诉我上次确认了什么、已经验证了什么”。Agent 对照原计划、任务和当前工作区，核对授权后接着推进。需要提交或推送时，在请求里明确分支与远端。

想知道这些材料怎样关联，阅读[四个 Skill、产品方案与任务证据](../四个%20Skill、产品方案与任务证据.md)。要打开、重启阅读器或核对最近改动，可以从[常用指令与阅读器](常用指令与阅读器.md)选一句直接使用。维护 Lumine 源仓还应先读[仓库协作约定](../../../AGENTS.md)。

<!-- lumine-wiki-metadata:v1
{
  "tags": [
    "Lumine",
    "使用指南"
  ],
  "sources": [
    {
      "id": "rules",
      "repoId": "project",
      "path": "AGENTS.md"
    },
    {
      "id": "plan",
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-plan/SKILL.md"
    },
    {
      "id": "handoff",
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-plan/references/stage-handoff.md"
    },
    {
      "id": "run",
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-run/SKILL.md"
    },
    {
      "id": "writeback",
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-plan/references/grill.md"
    },
    {
      "id": "design",
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-design/SKILL.md"
    },
    {
      "id": "canvas",
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-design/references/open-artifact.md"
    },
    {
      "id": "setup",
      "repoId": "project",
      "path": "skills/lumine-harness/references/adoption.md"
    }
  ],
  "watchScopes": [
    {
      "repoId": "project",
      "path": "AGENTS.md"
    },
    {
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-plan/SKILL.md"
    },
    {
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-plan/references/grill.md"
    },
    {
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-plan/references/stage-handoff.md"
    },
    {
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-run/SKILL.md"
    },
    {
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-design/SKILL.md"
    },
    {
      "repoId": "project",
      "path": "skills/lumine-harness/assets/skills/lumine-design/references/open-artifact.md"
    },
    {
      "repoId": "project",
      "path": "skills/lumine-harness/references/adoption.md"
    }
  ],
  "relations": [
    {
      "target": "lumine-workflow",
      "kind": "related"
    },
    {
      "target": "lumine-command-guide",
      "kind": "related"
    },
    {
      "target": "reader-explanation",
      "kind": "related"
    }
  ],
  "sections": [
    {
      "id": "design-handoff",
      "sources": [
        "design",
        "canvas",
        "setup",
        "run"
      ]
    }
  ]
}
-->
