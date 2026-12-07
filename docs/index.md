# 文档导航与维护约定

本仓精简为两大高价值文档目录，配合三核 HTML 可视化工作台（`./.lumine/cli wiki serve`）提供架构理解、开工把关与变更透视；源码仓库协作约束见 [AGENTS.md](../AGENTS.md)。

## 资料导航与职责

| 资料 | 默认位置 | 正文职责 |
| --- | --- | --- |
| RepoWiki | [知识入口](repowiki/README.md) | 零尾注、符号锚定的系统现状真源：系统全景、已交付功能（`features/`）、架构、核心机制、决策 ADR、指南与默认展开交互画布；基线哈希统一保存在 `.lumine/wiki.lock.json`。 |
| Plans & Designs | `plans/`（归档位于 `plans/archive/`） | 开工前把关空间：方案与任务包（`spec.md`、`[specs/*.md]`、`[design/]` 多板 HTML 原型或 Open Artifact 画布、`tasks.md`、`[validation/]` 分层验收记录与实机截图/证据）与单文件小方案。 |
| 宿主兼容性 | [adapter-compatibility.zh-CN.md](adapter-compatibility.zh-CN.md) / [adapter-compatibility.md](adapter-compatibility.md) | 6 大宿主协议边界、配置开关、被动观察证据与限制说明。 |

## 常用工作台与验证命令

```bash
./.lumine/cli wiki serve       # 启动三核 HTML 工作台（项目知识 | 方案与计划 | 变更透视）
./.lumine/cli wiki lens        # 查看当前改动命中的源码符号与受影响 RepoWiki 页面
./.lumine/cli wiki audit       # 9 大知识支柱覆盖与微观结构/锚点审计
./.lumine/cli plan list        # 查看 docs/plans/ 下的方案与任务包
./.lumine/cli verify           # 一键执行项目健康、RepoWiki、方案包、UI taste 与配置命令验证
```

## 工作方式入口

- 规划与阶段把关：[lumine-plan](../skills/lumine-harness/assets/skills/lumine-plan/SKILL.md) / [阶段交接](../skills/lumine-harness/assets/skills/lumine-plan/references/stage-handoff.md)
- 多形态界面设计：[lumine-design](../skills/lumine-harness/assets/skills/lumine-design/SKILL.md)
- 无状态实施与分层验收：[lumine-run](../skills/lumine-harness/assets/skills/lumine-run/SKILL.md)
- 知识库与三核工作台：[lumine-knowledge](../skills/lumine-harness/assets/skills/lumine-knowledge/SKILL.md)
