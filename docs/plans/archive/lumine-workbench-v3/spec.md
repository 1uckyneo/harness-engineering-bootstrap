---
id: lumine-workbench-v3
title: Lumine Harness v3 减重重构与三核可视化工作台
status: archived
summary: 废除机器填表仪式与多层 CAS 状态库，升级为三核 HTML 可视化工作台（项目知识 | 方案与计划 | 变更透视）、单一符号级锁文件与无状态客观验收门禁。
---

# Lumine Harness v3 减重重构与三核可视化工作台

## 核心目标

回归 Lumine Harness 的第一性原理：**帮人类快速看懂 AI 改过或维护中的项目现状、在开工前做好方案与设计把关、在改动后拿到客观可信的分层验收**，彻底移除加重人类负担的机器填表官僚机制。

## 设计原型与配套文档

- 互动设计原型：[三核工作台总览原型](./design/01-workbench-overview.html) · [变更透视与源码抽屉原型](./design/02-change-lens-drawer.html)
- 实施任务清单：[tasks.md](./tasks.md)
- 分层验收与实机截图：[validation/README.md](./validation/README.md)

## 关键架构取舍

```lumine-view
version: 1
id: v3-architecture-decision
title: 核心架构取舍：增厚人类可读表现力，削薄机器态官僚
type: decision
choice: 零尾注 Markdown + 单一 .lumine/wiki.lock.json + 三核 HTML 工作台（含默认展开 lumine-html 与多形态设计预览）+ 无状态工作区指纹门禁
rationale: 保留并增强人类理解与开工把关价值，同时将目标业务仓的 .lumine/ 资产体积从 ~35 MB 压减至 1 MB 以内
alternatives:
  - 退化为纯静态 Markdown（失去多板交互原型、左图右步分栏与变更透视能力）
  - 保留 .lumine/tasks/*.json 与五层 CAS 状态库（维护成本过高且在多宿主间频繁误拦）
tradeoffs: 依赖外置 Skill 包共享阅读器静态资源；纯离线隔离环境可通过 --bundle-reader 或 wiki export 解决
basis: documented
```

## 验收标准

### AC-01: 零尾注 RepoWiki 与单一符号锁文件

所有 `docs/repowiki/**/*.md` 不再包含文末机器 JSON 尾注；同文件内修改无关函数不误触发符号锚定文档的过期警报。

### AC-02: 三核 HTML 工作台与多形态设计预览

`./.lumine/cli wiki serve` 与 `./.lumine/cli wiki export` 同时提供「项目知识」「方案与计划」「变更透视」三核心视图；「方案与计划」原生支持多页 HTML 原型、Open Artifact 多画板与原位前端页面，并支持从 `spec.md` 一键跳入互动设计舞台。

### AC-03: 无状态客观门禁与一键验收

纯问答与无改动轮次静默放行；代码改动后由 `./.lumine/cli verify` 生成工作区指纹回执，未验证时仅做 1-shot 提醒并熔断。

### AC-04: 目标业务仓极致减重

升级已有 66 页 RepoWiki 业务仓后，`.lumine/` 体积从 ~35 MB 降至 1 MB 以内，66 篇文档无损迁移并完整导出静态工作台。
