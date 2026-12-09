---
id: lumine-workbench-v3-core
title: 核心架构与 Lumine 阅读器规格
status: archived
summary: 详细约定零尾注 RepoWiki、单一符号锁文件、Lumine 阅读器多视图与设计预览，以及无状态客观验证门禁。
---

# 核心架构与 Lumine 阅读器规格

## 核心目标

回归 Lumine Harness 的第一性原理：**帮人类快速看懂 AI 改过或维护中的项目现状、在开工前做好方案与设计把关、在改动后拿到客观可信的分层验收**，彻底移除加重人类负担的机器填表官僚机制。

> [!IMPORTANT]
> **视觉表现力与反膨胀双重底线**
> 减重只砍掉面向机器的冗余账本与仪式字段，绝不削弱人类在浏览器中理解架构、预览交互原型和直达源码符号的表现力。

## 设计原型与配套文档

- 互动设计原型：[阅读器总览原型](../design/01-workbench-overview.html) · [变更透视与源码抽屉原型](../design/02-change-lens-drawer.html)
- 分阶段任务蓝图：[01-阅读器与减重任务.md](../tasks/01-阅读器与减重任务.md)
- 分层验收与实机截图：[validation/README.md](../validation/README.md)

## 关键架构取舍

```lumine-view
version: 1
id: v3-architecture-decision
title: 核心架构取舍：增厚人类可读表现力，削薄机器态官僚
type: decision
choice: 100% 纯 Markdown（零尾注）+ 单一 .lumine/wiki.lock.json + Lumine 阅读器（内置 ELK、默认展开 lumine-html 与多形态设计预览）+ 无状态工作区指纹门禁
rationale: 保留并增强人类理解与开工把关价值，同时将目标业务仓的 .lumine/ 资产体积从 ~35 MB 压减至 1 MB 以内
alternatives:
  - 退化为纯静态 Markdown（失去多板交互原型、左图右步分栏与变更透视能力）
  - 保留复杂回合任务账本与多层对象状态库（维护成本过高且在多宿主间频繁误拦）
tradeoffs: 依赖外置 Skill 包共享阅读器静态资源；纯离线隔离环境可通过 --bundle-reader 或 wiki export 解决
basis: documented
```

## 验收标准

### AC-01: 零尾注 RepoWiki 与单一符号锁文件

所有 `docs/repowiki/**/*.md` 不再包含文末机器 JSON 尾注；同文件内修改无关函数不误触发符号锚定文档的过期警报。

### AC-02: Lumine 阅读器与多形态设计预览

`./.lumine/cli wiki reader start` / `wiki serve` 与 `./.lumine/cli wiki export` 同时提供「项目知识」「方案与计划」「变更透视」三视图；「方案与计划」原生支持多页 HTML 原型、Open Artifact 多画板与原位前端页面，并支持从 `specs/` 一键跳入互动设计舞台并返回原文档。

### AC-03: 无状态客观门禁与一键验收

纯问答与无改动轮次静默放行；代码改动后由 `./.lumine/cli verify` 生成工作区指纹回执，未验证时仅做 1-shot 提醒并熔断。

### AC-04: 目标业务仓极致减重

升级已有 66 页 RepoWiki 业务仓后，`.lumine/` 体积从 ~35 MB 降至 1 MB 以内，66 篇文档无损迁移并完整导出静态阅读器。
