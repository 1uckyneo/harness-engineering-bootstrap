# 项目协作约定

## 范围与基础约束

{{implementation_surface}}

在实际实现仓内执行代码、验证与 Git 操作。Harness 根由 `.lumine/root.json` 及项目身份确定，不用最近 Git 根替代。保留可写／只读边界、已有修改与恢复资料；不自动提交、推送、部署、切分支或改写历史。敏感值、私有地址和客户资料不进入公共文档、日志或截图。`.lumine/local/` 含本机态与私有资料，不能整体当作缓存清理。

## 规范入口

{{standards_entry}}

涉及代码、测试或工程规则编辑前，先完整读取此处声明的规范索引，再按任务读取规范、当前模板与示例；搜索命中和摘要不能代替必读。规则只维护一份正文，普通文档或知识同步不改变规范和授权。

## 工作与资料入口

- [README](README.md)：项目启动与使用。
- [项目 Wiki](<{{wiki_entry}}>)：项目现状的长期真源，包含结构、架构、核心机制与源码符号级锚点。
- [项目资料导航](docs/index.md)：`docs/repo-wiki/` 承载项目现状知识，`docs/specs/` 承载开工前方案、多板设计预览、实施计划与四维验收。
- 三核 HTML 可视化工作台：运行 `./.lumine/cli wiki serve` 打开 `项目知识 | 方案与设计 | 变更透视` 工作台（支持静态导出 `./.lumine/cli wiki export`）。

按当前任务实际读取适用入口，不以 Skill 名称命中代替读取：

- 产品/技术方案、就绪评估、Grill 与领域建模：[lumine-plan](.agents/skills/lumine-plan/SKILL.md)。
- 视觉与交互设计（多板 HTML 原型 / Open Artifact 画板 / 原位前端页面）：[lumine-design](.agents/skills/lumine-design/SKILL.md)。
- 实施、修复、诊断与四维验证：[lumine-run](.agents/skills/lumine-run/SKILL.md)。
- Repo Wiki 建库、富表现力升级、变更透视与阅读器：[lumine-knowledge](.agents/skills/lumine-knowledge/SKILL.md)。

## 阶段把关与收尾验收

产品或架构变更在开工前于 `docs/specs/` 完成方案、必要设计面与实施计划的人类把关（细则见[阶段交接](.agents/skills/lumine-plan/references/stage-handoff.md)）；阶段内自主推进，同一已确认范围不重复询问。明确的小范围修复、纯问答与仅诊断直接处理，不制造额外仪式。

代码改动完成后，运行 `./.lumine/cli verify` 执行项目健康、Wiki 校验、UI taste 与配置验证命令，并用 `./.lumine/cli wiki lens` 核对源码变动对 Repo Wiki 的影响。自动化测试、实机运行、知识同步与人类验收四维证据分开报告，不把单维通过等同于全部验收完成。
