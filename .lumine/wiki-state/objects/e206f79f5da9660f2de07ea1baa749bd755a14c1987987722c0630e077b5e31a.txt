---
id: "lumine-architecture"
title: "Core、Skill、Adapter 与构建分发"
summary: "Lumine 保存项目理解与执行依据；规范资源通过独立服务端、浏览器和迁移构建进入同一安装与 Plugin 分发。"
type: "mechanism"
status: "current"
locale: "zh-CN"
---

<a id="coreskilladapter-与构建分发"></a>
# Core、Skill、Adapter 与构建分发

<a id="project-harness-purpose"></a>
## 为什么需要项目级 Harness

Agent 产品的 Harness 提供模型与工具循环、上下文管理、权限和生命周期。Lumine 提供项目级环境：目标、工程边界、方法、知识、进度和证据留在项目里，使换会话、换 Agent 后仍能恢复。二者互补；项目资产不会因为某个产品有更强模型就自动出现，也不能由安装一组脚本替代模型理解。

人通过 README 和 Wiki 架构专题、知识树理解工程；Agent 按任务选择规则、知识、源码与证据。Product Spec 保存目标，Exec Plan 保存本次技术变化，Wiki 分别维护已确认的领域语言、长期决策与已核实现状，Validation 保存实际观测。共享资产减少重复调查，但不把整个知识库固定塞入每次上下文。

<a id="canonical-source"></a>
## 哪一层可以修改

唯一规范包是 `skills/lumine-harness/`。TypeScript 在 `src/`，日常 Skills、双语模板与资产在 assets；`.mjs` 由构建生成。Plugin wrapper 通过 rsync 同步规范包，不是第二套实现。源仓维护者修改规范源码后构建与同步，不能只修项目 Runtime 或 wrapper，否则下一次升级会丢失修正并造成安装方式分叉。

```mermaid
flowchart TB
  T[规范 TypeScript] --> B[服务端实现构建为 Node 22 ESM]
  T --> G[薄入口先核对实际 Node]
  G -->|支持版本才加载实现| C
  B --> C[公共 Core 和 CLI]
  B --> A[Adapter 协议转换]
  B --> M[独立维护迁移器]
  R[浏览器 React 与 TypeScript] --> E[Markdown Mermaid 清洗与样式打包]
  L[选定语言规范 Skills] --> P[目标项目工具环境]
  C --> P
  A --> P
  E --> P
  M -->|提案与保护性转换| P
  P --> K[项目自己的知识 任务 证据]
  N[规范分发包] --> W[Plugin 同步副本]
```

Core 统一任务、身份、工作报告和停止条件；Adapter 只翻译宿主输入输出。四个 Skills 提供理解和判断方法，不能把关键词命中当授权或把检查结果当语义正确。阅读器只负责展示与文本定位，不内置模型聊天和任务管理。

<a id="server-browser-boundary"></a>
## 服务端与阅读器为何分别构建

正式 Runtime 接受 Node.js 22.18.0 或更新的正式版本。源码维护还需满足锁定的 pnpm 和构建依赖要求。服务端实现以 Node 22 为构建目标，Node 类型约束使用 22 系列。最低实际版本和各个验证过的版本以运行记录为准。

服务端入口先核对实际运行环境，再加载实现。构建清单保证每个规范源码进入正确的分发路径；宿主 Hook 配置也由同一套规范源码生成。

```lumine-view
version: 1
type: details
id: runtime-build-details
title: "版本入口、构建清单与分发路径"
body: |
  CLI、维护入口和外部 Node Hook 先在低语法薄层核对实际进程，支持时才动态导入内部实现。薄层与纯预检以 Node 18 语法生成，只为让旧环境收到版本、支持范围和升级动作，不代表继续支持 Node 18。公开函数仍从原入口导出，内部 `*-main`／`*.main` 文件不作为新的用户入口。入口身份对实际运行文件做真实路径归一，避免目录符号链接让合法 CLI 被误认为普通导入。

  `runtime-artifacts.ts` 将规范 TypeScript 映射成正式 `.mjs` 和类型合同；`build-runtime.ts` 在临时目录编译、添加生成标记、改写本地 vendor 引用并检查清单覆盖，避免漏分发或无源文件残留。Codex、Antigravity、Qoder、Trae、DeepSeek Harness 的 Hook 配置也由协议模板与共同 TypeScript 定位器生成，内联同一预检，合格之后才读取根标记；该定位器只用于配置生成，不另作为分发命令。
```

YAML 与忽略规则打包成本地 vendor。Mermaid 的绘图依赖由 `build-reader.ts` 用浏览器目标打包，不由 Node 服务端导入。阅读器的动态 chunk、CSS、HTML、许可和内容指纹 manifest 一并分发；只复制主 reader.js 会导致离线打开某类图时缺 chunk。构建一致性检查比较实际内容而非只看文件存在。

阅读器资源更新会影响已经打开的页面，因此入口与按需资源有各自的生命周期。升级保留必要旧资源，回滚后遇到新资源失效则提示重新载入；不能只覆盖一个主脚本就认为分发完整。

```lumine-view
version: 1
type: details
id: reader-asset-lifecycle
title: "阅读资源的构建、清理与升级回滚"
body: |
  浏览器入口是 `reader.tsx`，React 负责本地阅读与静态导出界面；Markdown 清洗、Mermaid 渲染与离线字体打包在 `assets/wiki-reader/` 内。`build-reader.ts` 先原子写入新 chunk 与样式，再切换 `reader.js` 与 `manifest.json`，随后立即清理旧版本失效 chunk，避免历史死 chunk 随迭代无限堆积。升级提案同样跳过未变更文件的冗余 base64 载荷并删除过时受管 chunk（备份在恢复日志中可完整回滚）；浏览器在检测到动态 chunk 更新时弹出温和刷新提示条。采用与回滚细节见[迁移恢复](首次采用、升级与迁移恢复.md#cas-and-recovery)。
```

知识正文不属于 Runtime 模板。升级不能用旧受管文件淘汰逻辑删除 `.lumine/wiki-state/`、任务与项目检查扩展。模型撰写的知识、人工决定和恢复候选都可能是唯一资产，不能当作可重新下载的工具副本。

<a id="locales-and-installation"></a>
## 中英文与两种安装保持同一行为

中文规范在 assets，英文条目用 `SKILL.md.template` 避免递归发现重复 Skill。安装时选定一种语言，去掉 template 后缀，目标项目只有四个日常入口。行为标记、Runtime 和验收共用，语言切换不应引入另一套状态或授权逻辑。维护入口 lumine-harness 负责采用与升级，不成为第五个日常阶段。

源仓自用 root manifest 将 skills 指向规范资产、runtime 指向构建目录；采用项目则指向自己的 `.agents/skills` 与 `.lumine`。两者的项目状态仍各自保存，不能根据当前 cwd 猜资源根。详情见配置与根解析专题。

<a id="build-failures-verification"></a>
## 构建故障与修改验证

新增模块后，要同时检查源码运行和独立安装包。源码仓能够解析某个依赖，不代表安装项目也能找到它；清单映射、生成 import 路径、共享阅读模型及 YAML 导出都需要分发回归。

维护顺序是 typecheck、Runtime build、源码与分发测试、build consistency、Skill 包检查、Plugin sync 与一致性检查。涉及阅读交互另做浏览器验收；涉及宿主生命周期另看真实事件。正式包脱离源码仓依赖、无缓存和无模型调用仍应可阅读检索已有 Wiki 并绘图。发布版本、真实宿主结果和阅读验收分别记录在对应交付证据中。


<a id="implementation-map"></a>
## 技术栈、核心依赖与代码落点

工程与授权边界直接读根 `AGENTS.md`，架构正文由本专题维护，不再另设根 `ARCHITECTURE.md`。以下运行时与核心依赖均核实自仓库根 `package.json`：

| 层次 | 关键技术 / 依赖 | 锁定版本 | 职责与定制点 |
| --- | --- | --- | --- |
| 运行时与包管理 | Node.js / pnpm | `>=22.18.0` / `11.13.0` | 正式分发 Runtime 零外部运行依赖；对外入口薄层预检实际进程版本 |
| 服务端构建与语言 | TypeScript / tsdown / tsx | `^5.x` / `^0.22.14` / `^4.23.12` | `scripts/build-runtime.ts` 将 `skills/lumine-harness/src/` 编译为自包含 `.mjs` |
| 浏览器阅读器 | React / react-aria-components / esbuild | `19.2.0` / `1.22.1` / `0.28.2` | `scripts/build-reader.ts` 打包离线与静态导出双模式 HTML 阅读器 |
| 图解与代码高亮 | Mermaid / Shiki / lucide-react | `11.16.1` / `4.6.0` / `1.73.0` | 客户端即时渲染 Mermaid；服务端与静态导出预计算 Shiki 高亮 tokens |

```lumine-view
version: 1
type: codemap
id: architecture-codemap
title: Core、构建分发与迁移管理器的代码落点
items:
  - layer: 构建清单
    role: 将规范 TypeScript 映射为可分发 .mjs 与类型合同
    source: manifest
    symbol: runtimeArtifacts
  - layer: 阅读器构建
    role: 打包离线 React/Mermaid/字体资源并清理过时历史 chunk
    source: reader
    symbol: publishReaderAssets
  - layer: 宿主配置生成
    role: 从单一启动器模板编译 6 个支持宿主的 Hook 配置
    source: hook-config-build
    symbol: hookConfigTemplates
  - layer: 迁移管理器
    role: 执行增量提案生成、CAS 应用、回滚、顺畅 finalize 与旧备份清理
    source: manager
    symbol: createProposal
  - layer: 上下文注入
    role: 构造精简的 SessionStart 项目规则与任务提示
    source: core
    symbol: buildSessionStartContext
```

```lumine-view
version: 1
type: decision
id: offline-fonts-vs-dead-chunks
title: 为什么保留离线字体同时彻底清除历史死 chunk
choice: 保留阅读器离线字体包保障跨系统与静态导出排版一致，同时删除不再可达的历史旧 chunk 并以刷新提示替代无限堆积
alternatives:
  - 永久保留所有历史构建 chunk（导致单仓死体积随构建不断膨胀并复制到每个目标工程）
  - 一并删除离线字体改用系统字体（不同操作系统中文渲染差异大，削弱 HTML 知识库阅读与团队共享质感）
rationale: 离线字体直接服务“人类高可读体验与离线团队共享”，而不可达死 chunk 零收益却制造数倍分发和升级提案膨胀
tradeoffs: 升级阅读器期间已打开的旧标签页若恰好加载未缓存动态块，需要点击提示条刷新一次页面
basis: documented
source: reader
```

```lumine-view
version: 1
type: callout
tone: boundary
id: canonical-source-boundary
title: 唯一源码真源与禁改生成产物边界
body: 所有运行逻辑必须修改 skills/lumine-harness/src/ 与 scripts/，再通过 pnpm runtime:build 与 scripts/sync-plugin-wrapper.sh 同步；严禁直接手工修补 assets/harness/**/*.mjs、assets/wiki-reader/* 或 plugins/lumine-harness/skills/。
source: root-rules
```

<a id="bundled-modules"></a>
## 内置提问为什么仍只有四个 Skill

`lumine-plan/vendor` 保存完整 grilling 与 domain-modeling 适配模块、格式资源、MIT 许可、来源与哈希清单。模块入口名为 INSTRUCTIONS.md，仅由 lumine-plan 按需读取；不是项目根规则，也不作为独立 Skill 发现。中文与英文安装共享这一份 vendor，避免语言选择漏装模块或形成两个修改源。健康检查校验实际分发的适配版字节；哈希通过只能证明完整性，不能证明问答质量。

<a id="decision-bundled-planning"></a>
### 长期决定：随框架内置、由规划能力按需调用

2026-10-13 已确认：选择完整模块随 Lumine 分发并做可追溯适配。备选是要求使用者另装第三方 Skill，或在 Lumine 重写精简提问能力。前者引入额外安装与全局解析差异，后者难以持续保留完整提问和领域建模行为；内置方式需要承担上游追踪、许可证和行为回归成本。适配将资料归入现有 Wiki/Spec/Plan，保留完整算法与语义边界。决定依据见[产品方案](../product-specs/内置提问与统一知识体系.md)与[执行计划](../exec-plans/active/内置提问与统一知识体系.md)。这项决定约束分发方式；具体实现与宿主效果仍由各自验证记录说明。

<!-- lumine-wiki-metadata:v1
{
  "reading": {
    "question": "Lumine Harness 的仓库分层、技术栈版本、服务端/阅读器独立构建与分发边界是如何组织的？",
    "audience": "Lumine Harness 维护者与想了解框架结构的工程师",
    "purpose": "2 分钟掌握唯一源码真源、核心技术栈与构建分发代码落点"
  },
  "pillars": ["structure","tech-stack","architecture","interfaces","decisions"],
  "tags": ["architecture","架构","build distribution","分发"],
  "aliases": ["architecture","架构","build distribution","分发","Agent Harness","Project Harness","runtimeArtifacts","offline"],
  "repositories": ["project"],
  "sources": [
    {"id":"position","repoId":"project","path":"README.zh-CN.md"},
    {"id":"core","repoId":"project","path":"skills/lumine-harness/src/harness/core/session-context.ts"},
    {"id":"routing","repoId":"project","path":"skills/lumine-harness/src/harness/core/phase-router.ts"},
    {"id":"build","repoId":"project","path":"scripts/build-runtime.ts"},
    {"id":"manifest","repoId":"project","path":"scripts/runtime-artifacts.ts"},
    {"id":"reader","repoId":"project","path":"scripts/build-reader.ts"},
    {"id":"wrapper","repoId":"project","path":"scripts/sync-plugin-wrapper.sh"},
    {"id":"sync-check","repoId":"project","path":"scripts/check-repo-sync.sh"},
    {"id":"manager","repoId":"project","path":"skills/lumine-harness/src/scripts/harness-manager-main.ts","startLine":1,"endLine":1500},
    {"id":"node-policy","repoId":"project","path":"skills/lumine-harness/src/harness/core/node-runtime.ts"},
    {"id":"node-bootstrap","repoId":"project","path":"skills/lumine-harness/src/harness/core/node-bootstrap.ts"},
    {"id":"manager-entry","repoId":"project","path":"skills/lumine-harness/src/scripts/harness-manager.ts"},
    {"id":"runtime-types","repoId":"project","path":"package.json"},
    {"id":"build-target","repoId":"project","path":"tsdown.config.ts"},
    {"id":"hook-config-build","repoId":"project","path":"scripts/build-hook-configs.ts"},
    {"id":"hook-root-dispatch","repoId":"project","path":"skills/lumine-harness/src/adapter-launchers/root-dispatcher.ts"},
    {"id":"vendor-manifest","repoId":"project","path":"skills/lumine-harness/assets/skills/lumine-plan/vendor/manifest.json"},
    {"id":"root-rules","repoId":"project","path":"AGENTS.md"},
    {"id":"decision-spec","repoId":"project","path":"docs/product-specs/内置提问与统一知识体系.md"},
    {"id":"decision-plan","repoId":"project","path":"docs/exec-plans/active/内置提问与统一知识体系.md"},
    {"id":"integrity","repoId":"project","path":"skills/lumine-harness/src/harness/core/method-modules.ts"},
    {"id":"health","repoId":"project","path":"skills/lumine-harness/src/harness/check-main.ts"},
    {"id":"discovery","repoId":"project","path":"skills/lumine-harness/src/harness/core/skill-catalog.ts"}
  ],
  "relations": [
    {"target":"lumine-root-config","kind":"depends_on","note":"所有运行与来源以登记根和身份定位"},
    {"target":"lumine-workflow","kind":"related","note":"模型工作方法与文档职责"},
    {"target":"lumine-adapters","kind":"related","note":"宿主具体协议和能力边界"},
    {"target":"lumine-adoption","kind":"related","note":"安装与升级如何选择这些资源"},
    {"target":"lumine-wiki","kind":"related","note":"知识生产与确定性工具的分工"}
  ],
  "watchScopes": [
    {"repoId":"project","path":"AGENTS.md"},
    {"repoId":"project","path":"README.zh-CN.md"},
    {"repoId":"project","path":"docs/exec-plans/active/内置提问与统一知识体系.md"},
    {"repoId":"project","path":"docs/product-specs/内置提问与统一知识体系.md"},
    {"repoId":"project","path":"package.json"},
    {"repoId":"project","path":"scripts/build-hook-configs.ts"},
    {"repoId":"project","path":"scripts/build-reader.ts"},
    {"repoId":"project","path":"scripts/build-runtime.ts"},
    {"repoId":"project","path":"scripts/check-repo-sync.sh"},
    {"repoId":"project","path":"scripts/runtime-artifacts.ts"},
    {"repoId":"project","path":"scripts/sync-plugin-wrapper.sh"},
    {"repoId":"project","path":"skills/lumine-harness/assets/skills/lumine-plan/vendor/manifest.json"},
    {"repoId":"project","path":"skills/lumine-harness/src/adapter-launchers/root-dispatcher.ts"},
    {"repoId":"project","path":"skills/lumine-harness/src/harness/check-main.ts"},
    {"repoId":"project","path":"skills/lumine-harness/src/harness/core/method-modules.ts"},
    {"repoId":"project","path":"skills/lumine-harness/src/harness/core/node-bootstrap.ts"},
    {"repoId":"project","path":"skills/lumine-harness/src/harness/core/node-runtime.ts"},
    {"repoId":"project","path":"skills/lumine-harness/src/harness/core/phase-router.ts"},
    {"repoId":"project","path":"skills/lumine-harness/src/harness/core/session-context.ts"},
    {"repoId":"project","path":"skills/lumine-harness/src/harness/core/skill-catalog.ts"},
    {"repoId":"project","path":"skills/lumine-harness/src/scripts/harness-manager-main.ts"},
    {"repoId":"project","path":"skills/lumine-harness/src/scripts/harness-manager.ts"},
    {"repoId":"project","path":"tsdown.config.ts"}
  ],
  "diagrams": [
    {"id":"layers","title":"从规范源码到项目环境","caption":"服务端与浏览器分别打包，知识和任务保存在项目，不由工具升级重新生成。","sources":["build","manifest","reader","wrapper","manager","node-policy","node-bootstrap"]}
  ]
}
-->
