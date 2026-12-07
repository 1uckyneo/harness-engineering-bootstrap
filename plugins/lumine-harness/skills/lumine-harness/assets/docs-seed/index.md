# 项目资料导航

本项目只保留两类高价值文档目录，配合三核 HTML 可视化工作台（`./.lumine/cli wiki serve`）服务人类理解、开工前把关与改动后验收：

- **[项目知识库（RepoWiki）](<{{wiki_docs_entry}}>)**（`docs/repowiki/`）：项目现状的长期真源。覆盖系统全景、已交付功能（`features/`）、架构分层、核心业务流、关键决定与开发运行手册，支持行内 `source://path#symbol` 源码定位与默认展开的 `lumine-html` 交互画布。
- **方案与计划包（`docs/plans/`）**：开工前审阅与施工期间追踪空间。
  - `docs/plans/<slug>/`：标准方案包（`spec.md`、`[specs/*.md]`、`[design/]` 多板 HTML 原型或 Open Artifact 画布、`tasks.md`、`[validation/]` 分层验收记录与实机截图/证据）。
  - `docs/plans/<slug>.md`：小改动单文件方案。
  - `docs/plans/archive/`：已完成且功能已升格进 `docs/repowiki/features/` 的历史方案包归档。

## 常用工作台命令

```bash
./.lumine/cli wiki serve       # 打开三核 HTML 工作台（项目知识 | 方案与计划 | 变更透视）
./.lumine/cli wiki lens        # 查看当前改动影响哪些源码符号与 RepoWiki 页面
./.lumine/cli plan list        # 查看当前进行中的方案与计划包
./.lumine/cli verify           # 一键执行项目健康、RepoWiki 校验、方案包检查、UI taste 与配置验证命令
```
