# 项目资料导航

本项目只保留两类高价值文档目录，配合三核 HTML 可视化工作台（`./.lumine/cli wiki serve`）服务人类理解、开工前把关与改动后验收：

- **[项目知识库（Repo Wiki）](<{{wiki_docs_entry}}>)**（`docs/repo-wiki/`）：项目现状的长期真源。按 9 大知识支柱覆盖系统全景、架构分层、核心业务流、数据模型、关键技术选型（ADR）与开发运行手册，支持行内 `source://path#symbol` 源码定位与默认展开的 `lumine-html` 交互画布。
- **方案与设计包（`docs/specs/`）**：开工前的审阅与把关空间。
  - `docs/specs/<slug>/`：完整方案包（`spec.md`、`design/` 多板 HTML 原型或 Open Artifact 画布、`plan.md`、`validation.md` 四维验收矩阵）。
  - `docs/specs/<slug>.md`：小改动单文件方案。
  - `docs/specs/archive/`：已完成或历史归档方案。

## 常用工作台命令

```bash
./.lumine/cli wiki serve       # 打开三核 HTML 工作台（项目知识 | 方案与设计 | 变更透视）
./.lumine/cli wiki lens        # 查看当前改动影响哪些源码符号与 Wiki 页面
./.lumine/cli spec list        # 查看当前进行中的方案与设计包
./.lumine/cli verify           # 一键执行项目健康、Wiki 校验、UI taste 与配置验证命令
```
