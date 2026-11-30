# Lumine Harness

[English](README.md) · 简体中文 · [![skills.sh](https://skills.sh/b/1uckyneo/lumine-harness)](https://skills.sh/1uckyneo/lumine-harness)

Lumine Harness 帮你和编程 Agent 在同一个仓库里协作。你可以沿着知识库理解一个陌生项目，看到功能说明对应的源码，也可以把一项开发工作交给 Agent。下次换个会话，双方仍能找到当时确认的目标、做到哪一步，以及哪些结果已经验证。

**[先看 Lumine 自己的知识库](docs/repo-wiki/README.md)** · **[把 Lumine 接入我的项目](#开始使用)**

想先读一篇？[代码变了，哪些知识需要一起检查](docs/repo-wiki/变化如何定位知识影响.md) 以一个文件变化为例，带你判断哪些说明要核对、哪些可以保留。在仓库里就能读正文。用本地阅读器打开，还可以改变示例中页面之间的关联，观察结果怎样变化。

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

### 3. 去看接入后的结果

有了第一批知识页，可以说：“打开这个项目的知识库，带我找到主要功能和对应源码。”你会从项目首页进入具体说明，沿文章里的来源核实实现。新会话也可以从同一入口继续阅读。

默认知识目录是 `docs/repo-wiki/`。已有正文可直接在仓库里阅读。随项目安装的本地阅读器还支持搜索、图文联动、就地展开源码和宽屏阅读。它使用本机 Node 和随包资源，无需单独安装前端依赖或连接模型。第一次接入的详细步骤与中断恢复见[接入与恢复指南](docs/repo-wiki/首次采用、升级与迁移恢复.md)。

## 日常开发怎么使用

直接告诉 Agent 想得到什么。以下四句话可以独立使用。

- **理解一个已有项目。** “一次请求从哪里进入，在哪一步检查权限？带我沿源码走一遍。”

  `lumine-knowledge` 帮你查找实现、核实来源，也能把新发现写回知识库。

- **想清楚一项需求。** “整理这个需求的使用场景和验收条件，把还要我决定的问题列出来。”

  `lumine-plan` 梳理产品方案和技术计划。关键规则有歧义时，Agent 会追问并把答案写回同一份方案。

- **做出设计选择。** “用现有内容比较两种页面布局，让我试试哪种更容易找到目标。”

  `lumine-design` 按问题选择原位预览、独立原型或视觉探索。影响产品行为的决定会回写产品方案。

- **实施或接续工作。** “按已确认的计划继续，先核对上次做到哪里，完成后给我看验证结果。”

  `lumine-run` 恢复进度、实施和验证。也可以单独要求“只找原因”或“只验证”。

开发完整功能时，通常先确认产品方案（Product Spec），需要探索设计时确认设计并补充方案，再确认执行计划（Exec Plan），然后实施与验证（Run）。每次交接确认眼前的具体成果，同一范围内已经确认的工作可以继续。普通提问、独立诊断和明确的小修按自身范围处理。[阶段交接](skills/lumine-harness/assets/skills/lumine-plan/references/stage-handoff.md)

## 在哪里看项目知识、进度和验证结果

- **了解当前功能或查找适用规范**，从 Repo Wiki 首页开始。项目根目录的 `AGENTS.md` 标明适用规范及优先级，Agent 按任务读取所需全文。
- **核对一项工作的目标与进度**，看 Product Spec 中确认的规则和验收条件，再看 Exec Plan 中的实施选择、进度和下一步。更新需求时仍能接续原任务。
- **判断到底验证了什么**，看 Validation 中实际执行的操作、结果和限制。这里可以区分自动测试、实际运行和用户验收。[项目资料导航](docs/index.md)

代码变化后，Agent 会根据来源和关联主题定位可能受影响的说明，再核实正文、图解或入口是否需要修订。拉取代码时可以明确说“拉取后检查知识库”或“拉取并更新相关说明”。前者报告发现，后者还会修订受影响的知识。单纯拉取只做 Git 同步。[知识维护与恢复](skills/lumine-harness/assets/skills/lumine-knowledge/references/maintenance.md)

## 宿主、升级与维护

**选择开发工具。** Codex、Trae 等宿主共用项目规范和四个日常 Skill。各宿主发现 Skill、加载 Hook 和继续任务的方式不同。配置存在、静态检查通过和真实宿主生效分别报告。Codex 用户也可以使用本仓提供的 Plugin，与独立安装任选一种。各宿主的开关、检查命令和验证边界见[接入方式与限制](docs/adapter-compatibility.zh-CN.md)。

如果业务项目使用旧版 Node，可以在启动 CLI 或桌面宿主的环境中，把 `LUMINE_NODE` 设为受支持的 Node 可执行文件绝对路径。默认使用各自 `PATH` 中的 Node。构建 Lumine 源码时还需满足锁定的 pnpm 和开发依赖要求。

**升级已接入的项目。** 通过 skills.sh 安装时，先在终端更新全局入口。

```bash
npx skills update lumine-harness -g -y
```

手动克隆的用户从对应远端快进更新。随后回到目标项目，对 Agent 说“用新版 Lumine 检查这个项目，给我看升级提案”。项目按确认的提案升级，保留已有知识、人工修订和恢复资料。Git 提交、推送或发布由你另行决定。[迁移与恢复](docs/repo-wiki/首次采用、升级与迁移恢复.md)

Lumine 中文写作“[卢米安](https://www.zhihu.com/people/thrulife2gether)”。[维护者约定](AGENTS.md) · [MIT 许可证](LICENSE)
