# Lumine Harness

[English](README.md) · 简体中文 · [![skills.sh](https://skills.sh/b/1uckyneo/lumine-harness)](https://skills.sh/1uckyneo/lumine-harness)

Lumine Harness 是**面向人和编程 Agent 的项目级工程协作框架**。你用 Codex、Antigravity、Trae 等工具运行 Agent，Lumine 把项目的工程约定、已确认的需求、执行进度和验证结果留在仓库里。一项功能横跨前后端仓库，或是写到一半需要换会话，接手的人和 Agent 都能查到当初为什么这样定、接下来该做什么。

**Product Spec → 按需设计并回写同一份 Spec → Exec Plan → Run**

[看一项功能怎样推进](#一项功能怎样推进) · [把 Lumine 接入我的项目](#开始使用) · [浏览 Lumine 自己的知识库](docs/repo-wiki/README.md)

## 一项功能怎样推进

1. **Product Spec（产品方案）。** 先明确给谁用、遇到什么问题、怎样算做好。Agent 调查项目现状，把需要你决定的业务规则和验收条件写进方案，供你确认。
2. **按需设计。** 如果只读文字难以做出选择，可以在实际界面或独立原型里试一试。设计确认后，把确定的行为和验收条件写回同一份 Spec，再确认补充后的要求。交互已经明确时，确认 Spec 后可以直接编制执行计划。
3. **Exec Plan（执行计划）。** 看准备怎么实现、涉及哪些模块、准备用什么办法验证。你确认这份计划后，Agent 就有了明确的实施范围。
4. **Run（实施与验证）。** Agent 按计划实施，记录进度，对照验收条件验证结果。下次换个会话，可以沿用原任务，从计划和已有证据接着做。

阶段交接由你确认，阶段内由 Agent 自主推进。验证可以在 Run 中或之后进行，无需另行确认。单独提问、诊断原因可以直接开始。沿用既定行为、无需新产品决策或跨任务协调的局部修复也可以直接处理。[阶段交接指南](skills/lumine-harness/assets/skills/lumine-plan/references/stage-handoff.md)

举个 Lumine 自己的例子。本次 v3 架构升级如何兼顾高表现力可视化工作台与极致减重？可以查看归档的 [Lumine Workbench v3 方案包](docs/specs/archive/lumine-workbench-v3/spec.md)、[两板 HTML 交互原型](docs/specs/archive/lumine-workbench-v3/design/01-workbench-overview.html) 以及 [四维验收矩阵](docs/specs/archive/lumine-workbench-v3/validation.md)。

## 开始使用

运行 Lumine 需要 **Node.js 22.18.0 或更新的正式版本**。业务项目可以继续用自己的 Node。[为 Lumine 单独选择 Node](docs/adapter-compatibility.zh-CN.md#运行环境)

### 1. 安装接入工具

在终端任选一个来源安装同一个 `lumine-harness` Skill。安装这个入口不会修改你的目标工程。

**GitHub / skills.sh**

```bash
npx skills add 1uckyneo/lumine-harness -g
```

**Gitee / skills.sh**

```bash
npx skills add https://gitee.com/thrulife2gether/lumine-harness.git -g
```

<details>
<summary>手动克隆源码接入</summary>

任选其一克隆，再让 Agent 读取克隆目录中的 `skills/lumine-harness/SKILL.md`。

**GitHub**

```bash
git clone https://github.com/1uckyneo/lumine-harness.git
```

**Gitee**

```bash
git clone https://gitee.com/thrulife2gether/lumine-harness.git
```

</details>

### 2. 在项目里发出第一条请求

从要接入的仓库根目录打开 Agent。若前后端分属多个仓库，从能够覆盖它们的共同父目录开始。该目录本身可以没有 Git。把下面这句话发给 Agent。

> 用 lumine-harness 检查这个项目，采用中文优先。先给我看准备新增、修改和保留哪些文件，以及怎样恢复。

你会先看到一份接入提案（Migration Proposal），包括项目边界、所选语言、宿主支持、已有文件的处理方式和备份。核对提案后，说“按这份提案接入”。Agent 依照确认的范围写入，保护业务规则和未提交改动。首次建库会调查主要模块，你也可以指定先解释哪部分，或将建库留到以后。

团队用 Open Artifact 做界面设计时，可以在接入或升级请求里指定目录，例如“把 Open Artifact 设计放在 `docs/design-docs/画布/`”。默认目录是 `docs/design-docs/artifacts/`，每份设计有自己的子目录。团队成员可以从同一份 Git 内容接手。[设计画布的创建与接手](skills/lumine-harness/assets/skills/lumine-design/references/open-artifact.md)

### 3. 在自己的项目里试一次

- **开始开发一项功能。** “我想做［功能名称］。先查项目现在怎么处理，再帮我写 Product Spec，把待定规则和验收条件列出来。”你可以和 Agent 一起修订这份方案，再决定下一步。
- **先弄懂已有项目。** 有了第一批知识页，可以说：“打开知识库，带我找到主要功能和对应源码。”从首页进入一个主题，展开文章里的来源，就能核实它描述的实现。

默认知识目录是 `docs/repo-wiki/`，开工前方案与设计包位于 `docs/specs/`。运行 `./.lumine/cli wiki serve` 启动**三核 HTML 可视化工作台**（`项目知识 | 方案与设计 | 变更透视`），或使用 `./.lumine/cli wiki export --out <dir>` 导出零服务端离线静态站点：
- **项目知识（Repo Wiki）**：极简 Frontmatter + 行内 `source://path#symbol` 源码定位 + 单一符号级锁文件（`.lumine/wiki.lock.json`，同文件无关修改免疫误报），支持 9 大知识支柱画像（`wiki blueprint`）、默认展开的 `lumine-html` 交互画布、宽屏左图右步分栏、泳道 `codemap`、`decision`（ADR）、`tabs`、`metrics`、`design-showcase` 与双层质量审计（`wiki audit`）。
- **方案与设计（Specs & Designs）**：开工前在工作台集中审阅 `docs/specs/` 方案、**多板 HTML 原型**、**Open Artifact 多画板**、**原位前端页面**以及 **四维 AC 验收矩阵**（Automated / Runtime / Knowledge / Human）。
- **变更透视（Change Lens）**：运行 `./.lumine/cli wiki lens` 或切换工作台标签，直观看到本次改动涉及哪些导出符号与待同步 Wiki；改动代码后只需 `./.lumine/cli verify` 一键完成客观验收，彻底告别填表仪式与 `WORK_STATUS` 状态机。阅读器静态资源默认由 Skill 包外置共享，不污染目标业务仓体积。第一次接入的详细步骤与中断恢复见[接入与恢复指南](docs/repo-wiki/首次采用、升级与迁移恢复.md)。

## 日常开发怎么使用

直接告诉 Agent 想得到什么。以下四句话可以独立使用。

- **想清楚一项需求。** “整理这个需求的使用场景和验收条件，把还要我决定的问题列出来。”

  `lumine-plan` 梳理产品方案和技术计划。关键规则有歧义时，Agent 会追问并把答案写回同一份方案。

- **做出设计选择。** “用现有内容比较两种页面布局，让我试试哪种更容易找到目标。”

  `lumine-design` 可以直接用项目组件和模拟数据做出能继续开发的页面，也可以用独立 HTML 原型、图片或已有设计。选择 Open Artifact 时，有插件的成员可以继续编辑原画布，其他成员可以读 Spec 和仓库里的原生画板来实现。影响产品行为的决定会回写同一份产品方案。

- **实施或接续工作。** “按已确认的计划继续，先核对上次做到哪里，完成后给我看验证结果。”

  `lumine-run` 恢复进度、实施和验证。也可以单独要求“只找原因”或“只验证”。

- **理解一个已有项目。** “一次请求从哪里进入，在哪一步检查权限？带我沿源码走一遍。”

  `lumine-knowledge` 帮你查找实现、核实来源，也能把新发现写回知识库。

## 在哪里看项目知识、进度和验证结果

- **接手开发任务**，先读根目录的 `AGENTS.md`。它写明项目的基本约定、工作边界和规则优先级，也告诉你和 Agent 这项任务要读哪些规范、用哪个 Skill。例如，修改权限逻辑时，可以沿其中的指引阅读完整的安全规范。
- **了解项目现在怎么工作**，从 Repo Wiki 首页进入相关主题，沿文中的来源查到实现。
- **核对一项工作的目标与进度**，看 Product Spec 中确认的规则和验收条件，再看 Exec Plan 中的实施选择、进度和下一步。更新需求时仍能接续原任务。
- **判断到底验证了什么**，看 Validation 中实际执行的操作、结果和限制。这里可以区分自动测试、实际运行和用户验收。[项目资料导航](docs/index.md)

想看看一篇带来源的知识说明是什么样，可以读[代码变了，哪些知识需要一起检查](docs/repo-wiki/变化如何定位知识影响.md)。在仓库里就能从一个文件的变化追到受影响的页面。用本地阅读器打开，还可以改变示例中页面之间的关联，观察哪些说明需要重新核对。

代码变化后，Agent 会根据来源和关联主题定位可能受影响的说明，再核实正文、图解或入口是否需要修订。拉取代码时可以明确说“拉取后检查知识库”或“拉取并更新相关说明”。前者报告发现，后者还会修订受影响的知识。单纯拉取只做 Git 同步。[知识维护与恢复](skills/lumine-harness/assets/skills/lumine-knowledge/references/maintenance.md)

## 宿主、升级与维护

**选择开发工具。** Codex、Antigravity、Trae 等宿主共用项目规范和四个日常 Skill。各宿主发现 Skill、加载 Hook 和继续任务的方式不同。配置存在、静态检查通过和真实宿主生效分别报告。Codex 用户也可以使用本仓提供的 Plugin，与独立安装任选一种。各宿主的开关、检查命令和验证边界见[接入方式与限制](docs/adapter-compatibility.zh-CN.md)。

如果业务项目使用旧版 Node，可以在启动 CLI 或桌面宿主的环境中，把 `LUMINE_NODE` 设为受支持的 Node 可执行文件绝对路径。默认使用各自 `PATH` 中的 Node。构建 Lumine 源码时还需满足锁定的 pnpm 和开发依赖要求。

**升级已接入的项目。** 通过 skills.sh 安装时，先在终端更新全局入口。

```bash
npx skills update lumine-harness -g -y
```

手动克隆的用户从对应远端快进更新。随后回到目标项目，对 Agent 说“用新版 Lumine 检查这个项目，给我看升级提案”。项目按确认的提案升级，保留已有知识、人工修订和恢复资料。Git 提交、推送或发布由你另行决定。[迁移与恢复](docs/repo-wiki/首次采用、升级与迁移恢复.md)

Lumine 中文写作“[卢米安](https://www.zhihu.com/people/thrulife2gether)”。[维护者约定](AGENTS.md) · [MIT 许可证](LICENSE)
