# Open Artifacts 团队协作边界

本文档仅约定团队共享目录、Git 边界与无插件接力原则；官方项目唯一地址为 [https://github.com/openartifactsai/open-artifacts](https://github.com/openartifactsai/open-artifacts)。

## 1. 目录落点与 Git 边界

- 团队需要随方案包共享 Open Artifacts 产物时，统一放在 `docs/plans/<方案名称>/design/open-artifacts/<名称>/`（存量项目原有 `design/<目录>/` 或 `.lumine/project.json` 的 `design.openArtifactDir` 保持兼容，无需强行搬迁）。
- **只提交共享源文件，不提交本机运行态**：保持 `.gitignore` 忽略 `**/.artifact.json`、`**/_agent/` 以及本地注册、分享通道与服务历史等机器私有状态。
- 定稿后将最终交互规则、状态说明与相对路径回写进对应的 `docs/plans/<方案名称>/specs/<模块规格名>.md`。如需让未安装 Open Artifacts 的成员在 **Lumine 阅读器**内直接浏览完整视觉画面，可选使用 Open Artifacts 自带的导出功能导出一份标准单文件 `.html` 或 `.png` 放到 `design/` 下。

## 2. 已安装 Open Artifacts 时的权威来源

- 创建、接手、编辑、校验与导出 **100% 以当前环境已安装的 Open Artifacts 自身 `SKILL.md` 及工具实时返回的 `instructions` 为唯一权威真源**。
- Lumine 刻意不复述任何 Open Artifacts 内部协议参数或特定版本 JSON 结构，以免随着 Open Artifacts 迭代误导新版 Agent 按旧格式工作。

## 3. 未安装 Open Artifacts 时的无插件接力与兼容查询

- **只读实现无需安装**：先以 `specs/<模块规格名>.md` 中回写的已确认规格为契约真源，再直接列出并阅读 `design/open-artifacts/<名称>/` 目录下的实际可读文本、标记、样式或导出文件，按真实文件内容还原界面文案、结构与交互状态——**不预设固定旧版文件名或 schema 版本**。
- **需要创建或实时编辑 Open Artifacts 产物但本机缺少工具时**：保留原有文件不动，如实说明当前可直读的范围；如需告知用户如何安装，由当前 Agent 查阅官方仓库 `https://github.com/openartifactsai/open-artifacts` 最新文档核对自身宿主是否支持插件或独立 Skill，绝不自动安装外部插件，也不把个人机器的工具状态写进团队配置或 RepoWiki。
