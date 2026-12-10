# Lumine Harness

[English](README.md) | 简体中文 | **当前版本 v3.3.0** | [![skills.sh](https://skills.sh/b/1uckyneo/lumine-harness)](https://skills.sh/1uckyneo/lumine-harness)

Lumine Harness 是**面向人和编程 Agent 的项目级工程协作框架**，解决 AI 编程中“开黑盒改代码、需求越写越散、换个会话就失忆”的问题。你使用 Codex、Antigravity、Trae、Qoder、OpenCode 或 DeepSeek Harness 运行 Agent，Lumine 把 100% 纯 Markdown 的项目现状知识、开工前方案与原型、分阶段任务蓝图和实测证据都留在仓库里，并配上一套零依赖离线的 **Lumine 阅读器**。

**Specs（定方案规格） → 按需 Design（试原型并回写 Specs） → Tasks（拆文件级任务蓝图） → Run & Verify（开发验收并升格进 RepoWiki）**

[产物落在哪里](#产物落在哪里与四个-skill-分工) | [一项功能怎样推进](#一项功能怎样推进) | [Lumine 阅读器](#lumine-阅读器) | [开始使用](#开始使用) | [浏览 Lumine 自己的知识库](docs/repowiki/README.md)

## 产物落在哪里与四个 Skill 分工

所有工程协作文档只收口到两个清晰目录，告别四处散落和历史失联：

```text
docs/
├── repowiki/                              # 100% 纯 Markdown 长期活文档（项目现状真源）
│   ├── README.md                          # 系统全景、架构总图与阅读入口
│   ├── features/                          # 已交付并升格的产品功能说明与业务规则
│   ├── architecture/                      # 系统架构、模块关系与数据流
│   ├── decisions/                         # 关键技术选型与架构决策（ADR）
│   └── guides/                            # 开发、构建、运维与协作指南（zh-CN 正文默认中文文件名）
└── plans/                                 # 开工前方案包（由 lumine-plan 管理，zh-CN 默认中文名）
    ├── <方案名称>/                         # 统一四目录方案包（单功能与大型多模块同构）
    │   ├── specs/                         # README.md 薄总览 + <模块规格名>.md 详细规格与 AC
    │   ├── design/                        # [涉及界面可选] 离线 HTML 原型或 design/open-artifacts/<名称>/ 工程目录
    │   ├── tasks/                         # README.md 批次索引 + <任务名>.md 分阶段文件级蓝图
    │   └── validation/                    # [按需] README.md 分层验收 + 实机截图/日志证据
    ├── <方案名称>.md                       # [小改动可选] 轻量单文件方案
    └── archive/                           # 已交付并升格进 repowiki/features/ 后的历史归档
```

| 阶段 / 场景 | Skill | 负责内容与落盘位置 |
| --- | --- | --- |
| 规划与拆解 | `lumine-plan` | Grill 澄清、领域建模、编写 `specs/` 规格、拆解 `tasks/<任务名>.md` 文件级蓝图与 AC |
| 界面与交互 | `lumine-design` | 在 `design/` 产出离线多页 HTML 原型、[Open Artifacts](https://github.com/openartifactsai/open-artifacts) 工程目录或原位前端，并回写 `specs/` |
| 实施与验收 | `lumine-run` | 按 `tasks/` 实施、运行 `./.lumine/cli verify`、填报 `validation/` 分层验收 |
| 知识与阅读器 | `lumine-knowledge` | 维护 `docs/repowiki/`、将已交付功能升格至 `features/`、执行变更透视与启停 **Lumine 阅读器** |
| 本地服务（可选） | `dev-servers` | 接入时按项目实际前后端/Worker 自动建议生成的项目专属启停技能（无服务仓不生成） |

## 一项功能怎样推进

1. **Specs（编写方案规格）。** 说：“我想做［功能名称］。先查项目现在怎么处理，帮我在 `docs/plans/` 下创建方案包，在 `specs/` 里列出待定规则、关键技术选型和可观察验收标准。”无论单功能还是跨模块需求，统一采用 `specs/README.md` 薄总览 + `specs/<模块规格名>.md`，需求扩展时零重构成本。
2. **按需 Design（设计预览并回写 Specs）。** 涉及界面或交互取舍时，由 `lumine-design` 在 `design/` 生成离线多页 HTML 原型、[Open Artifacts](https://github.com/openartifactsai/open-artifacts) 工程目录（`design/open-artifacts/<名称>/`，零强依赖，未装插件的成员可直接读 `specs/` 与目录源文件接力）或原位前端页面。确认后，把最终交互结论与 `../design/...` 相对链接回写进 `specs/`；在 **Lumine 阅读器**读规格时点链接即可直达预览或工程文件并原位返回。
3. **Tasks（确认分阶段任务蓝图）。** 在 `tasks/README.md` 与 `tasks/<任务名>.md` 中使用 5 色原生 GFM Alerts 与 `[NEW]` / `[MODIFY]` / `[DELETE]` 文件级蓝图列出改动落点、`- [ ]` 复选框和分层验证计划。你确认后，Agent 在该范围内自主推进，不再对常规编码步骤反复打扰。
4. **Run & Verify（实施、分层验收与升格归档）。** 改完代码运行 `./.lumine/cli verify` 一键完成健康检查、RepoWiki 校验、方案包检查、UI taste 与项目测试命令，并在 `validation/` 沉淀截图与证据。**AI 严禁代填人工验收通过**；待你实机确认后，将长期产品功能升格进 `docs/repowiki/features/`，再运行 `./.lumine/cli plan archive <方案名称>` 整包归档。

明确的小范围修复、纯问答和只读诊断可直接开始，不强制创建 `docs/plans/` 方案包。[阶段交接指南](skills/lumine-harness/assets/skills/lumine-plan/references/stage-handoff.md)

举个真实样例：可以直接查看本仓归档的 [Lumine v3 方案包总览](docs/plans/archive/lumine-workbench-v3/specs/README.md)、[两板 HTML 交互原型](docs/plans/archive/lumine-workbench-v3/design/01-workbench-overview.html)、[任务蓝图](docs/plans/archive/lumine-workbench-v3/tasks/01-阅读器与减重任务.md) 与 [分层验收及实机截图](docs/plans/archive/lumine-workbench-v3/validation/README.md)，以及已升格进知识库的 [Lumine 阅读器与规划闭环](docs/repowiki/features/Lumine阅读器与规划闭环.md)。

## Lumine 阅读器

运行 `./.lumine/cli wiki reader start` 后台启动 **Lumine 阅读器**（支持 `status | restart | stop`，也支持前台 `./.lumine/cli wiki serve` 或静态导出 `./.lumine/cli wiki export --out dist`），三大视图覆盖开发全链路：

- **项目知识（RepoWiki）**：100% 纯 Markdown + 行内 `source://path#symbol` 源码抽屉 + 单一 `.lumine/wiki.lock.json` 符号指纹基线（可选导航外置到 `.lumine/wiki-navigation.json`），永久默认内置离线 **ELK 正交总线布局引擎**（自动合并共享走线、消除斜线交叉）、默认展开的 `lumine-html` 交互画布（自带离线 `LUMINE_CANVAS_UI_CSS` 样式 Token）、宽屏左图右步分栏、泳道 `codemap`、ADR `decision` 卡与质量审计（`wiki audit`）。
- **方案与计划（Plans & Tasks）**：原生切换阅读多文档 `specs/`、`tasks/`（按文件显示完成进度微徽章与顶部总进度条）与 `validation/`，渲染纯 Markdown 5 色 GFM Alerts 与 `[NEW]/[MODIFY]/[DELETE]` 变更徽章；点击 `../design/...` 链接一键跳入带桌面 `100%` / 平板 `768px` / 手机 `390px` 视口切换的设计舞台与一键「← 返回」；在「分层验收」页实时展示最近一次 `cli verify` 回执、待人工确认横幅与实机截图画廊。
- **变更透视（Change Lens）**：运行 `./.lumine/cli wiki lens` 或切换视图，支持按「未提交改动 / 上次拉取更新（`ORIG_HEAD..HEAD`）/ 最近 1 个 Git Commit / 最近 5 个 Git Commit」查看变动符号与受影响 RepoWiki，同时通过 `.lumine/wiki.lock.json` 全局基线检出非 Agent 手动提交造成的知识漂移，告别黑盒修改。阅读器静态资源默认由 Skill 包外置共享，不增加业务仓库体积。

## 开始使用

运行 Lumine 需要 **Node.js 22.18.0 或更新的正式版本**。业务项目可保留自己的 Node 版本，通过环境变量 `LUMINE_NODE` 为 Lumine 单独指定可执行文件路径。[运行环境与宿主说明](docs/adapter-compatibility.zh-CN.md#运行环境)

### 1. 安装接入入口

在终端任选一个来源安装同一个 `lumine-harness` Skill（不会修改当前目标工程）：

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

### 2. 在目标项目里发出接入请求

从要接入的仓库根目录打开 Agent（前后端多仓库则从它们的共同父目录启动，该父目录本身可以不是 Git 仓库），发送：

> 用 lumine-harness 检查这个项目，采用中文优先。先给我看准备新增、修改和保留哪些文件，以及怎样恢复。

Agent 会先生成一份迁移提案（Migration Proposal），列明语言、宿主 Adapter、新增/保留/备份清单，并在探测到项目验证命令或前后端开发服务时，向你提议配置 `verify.commands` 或按需生成专属 `dev-servers` Skill。你核对确认后，再让它按提案落地。首次接入完成后，即可使用 `./.lumine/cli wiki reader start` 与 `./.lumine/cli verify`。[首次采用与迁移恢复指南](docs/repowiki/architecture/首次采用、升级与迁移恢复.md)

## 日常指令、宿主与升级

直接用自然语言提出目标：
- **规划需求**：“帮我在 `docs/plans/` 下起草［功能］方案包，先在 `specs/` 列出待我确认的业务规则和验收标准。”
- **设计预览**：“为这个方案做两套离线 HTML 原型放到 `design/` 对比交互，确认后把链接写回 `specs/`。”
- **实施验收**：“按已确认的 `tasks/` 实施，跑通 `./.lumine/cli verify` 并更新分层验收记录。”
- **启停阅读器**：“启动 / 重启 / 停止 **Lumine 阅读器**。”（仅在显式带 Lumine / 卢米安 / RepoWiki 品牌名时触发，不与业务项目自身的“知识库”功能冲突。）

**多宿主与升级**：Codex、Antigravity、Trae、Qoder、OpenCode 与 DeepSeek Harness 共用同一套项目规则和 4 个日常 Skill，真实宿主 Hook 会自动被动记录运行观察证据，无需手动探针；配置存在、静态检查通过和真实宿主生效分别报告。[宿主兼容性与限制](docs/adapter-compatibility.zh-CN.md)

升级全局入口后，回到项目让 Agent 生成升级提案即可（保留已有知识、人工修订与恢复记录）：

```bash
npx skills update lumine-harness -g -y
```

Lumine 中文写作“[卢米安](https://www.zhihu.com/people/thrulife2gether)”。[维护者约定](AGENTS.md) | [项目资料导航](docs/index.md) | [反膨胀设计宪章](docs/repowiki/guides/架构演进教训与反膨胀设计宪章.md) | [MIT 许可证](LICENSE)
