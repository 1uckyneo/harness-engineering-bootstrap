---
id: lumine-wiki
title: Wiki 扫描、检索、增量更新与阅读
summary: 围绕读者问题持续核实和整理知识，联动更新正文、图解与入口；扫描与安全保存提供依据，但不代替 Agent 的语义判断。
type: mechanism
status: current
locale: zh-CN
pillars:
  - architecture
  - data-model
  - decisions
question: Lumine Repo Wiki 如何在保证 9 大支柱完整度、函数级源码定位与 HTML 共享的同时防止历史状态膨胀？
tags:
  - repo wiki
  - knowledge
  - 知识库
  - Agentic Search
aliases:
  - repo wiki
  - knowledge
  - 知识库
  - Agentic Search
  - 检索
  - threeWayMerge
  - prepareUpdate
  - coverage
relations:
  - target: lumine-architecture
    kind: related
    note: 知识生产与工具构建的职责
  - target: lumine-wiki-reader
    kind: related
    note: 同一文本的浏览器阅读
  - target: lumine-adoption
    kind: related
    note: 格式转换保留当前正文与真实基线
  - target: lumine-workflow
    kind: related
    note: 知识与任务产物的权威分工
---

<a id="wiki-扫描检索增量更新与阅读"></a>
# Wiki 扫描、检索、增量更新与阅读

<a id="knowledge-producer"></a>
## 什么真正产生知识

Agent 根据问题选择 Wiki、源码或组合，理解入口、调用链、约束与异常，再撰写正文和 Mermaid。`wiki scan` 只发现来源变化；`wiki update` 接收已经写好的文本，没有独立模型生成过程。没有活动 Agent 时只能登记待处理线索，不能把来源扫描完成显示为知识更新完成。

```mermaid
flowchart LR
  Q[当前任务与问题] --> A[Agent 选择调查路径]
  K[已有正文与知识地图] --> A
  S[源码 配置 证据] --> A
  A --> T[理解并撰写文本候选]
  S --> C[扫描和输入指纹]
  T --> U[校验 三方比较 安全保存]
  C --> U
  U --> K
  K --> N[后续会话按需复用]
```

重要缺口、过期或矛盾应在核实后形成相关知识增量；显式只读请求不写文件，没有新认识的小修可以零更新。检索不到已有内容时先考虑别名、关键词或结构，不立即复制另一篇。Wiki 分别维护已确认的领域语言、长期决策与已核实现状，Spec 维护目标，Plan 保留本次技术变化，运行证据仍在 Validation。

<a id="reader-question-maintenance"></a>
## 后续开发怎样持续维护知识

一次维护先选一个真实读者问题，例如“这个能力从哪里开始，何时算完成”。从首页或模块入口读到答案，再对照本轮变更与必要来源，定位解释的缺口。来源指纹变化只是调查起点：排版、注释或路径变化不一定改变业务含义；即使文件未变，原有说明也可能遗漏例外或误解实现。工具检查通过不能代替这一步。

Agent 按影响范围同时检查摘要、正文、术语、图解、导航与关联主题。新增能力补上可发现的落点；旧模块替换后核对入口及历史边界；流程变化要修正旧图与上下游说明；长页按读者的独立问题拆分并保留有效链接。规则的条件、否定和适用范围不能在整理中丢失；普通同步也不能悄悄改变规范效力。无需每轮重扫全库，明确只读时仅报告发现。

候选保存后，从原来的入口重新走一遍阅读路径，检查读者能否找到并解释当前能力、限制及依据。能调用另一名未参与撰写的 Agent 时，让其独立检查这些问题；作者自检、独立复核、自动检查与人类阅读分别报告。将本次完成、保留与未解决内容写回原 Plan 和任务，不增加另一套维护台账。具体命令与字段见[维护与阅读知识](../../skills/lumine-harness/assets/skills/lumine-knowledge/references/maintenance.md)。

<a id="hierarchy-and-sections"></a>
## 阅读路径和覆盖各管什么

`.lumine/wiki-state/navigation.json` 是编辑维护的阅读路径。将实际页面放在理解项目、开发与运行、查找与核实下合适的小节。每页一个主要位置，省略时解释原因。已授权规范进入开发与运行，且根 AGENTS 或其授权索引负责规则路由。覆盖台账继续记录主题问题、源码范围及 planned／partial／covered／deferred。两者可以随同更新，验证语义仍需要回读来源。

Markdown 页面是三方合并主要单位。重要章节在标题前用 `<a id="稳定ID"></a>` 固定身份，标题和文件改名不应改变该 ID。parser 识别代码围栏外的 H1—H6，记录层级、范围及可选来源关联。`show 文档ID#片段ID` 展开章节或图解，片段不存在返回错误，不静默退回全文；图 ID 与章节 ID 不能碰撞。章节没有独立审批状态机。

旧引用映射可以同时移动文档和章节；精确的 `旧文档#旧片段` 优先于只移动文档的记录。CLI 的 `show` 保持章节／图解选择合同。浏览器显式请求完整正文及规范引用，把旧 ID、旧路径或旧片段换成当前地址后定位；不存在的片段显示失效提示并保留正文与有效目录，不猜测替代章节。详见[阅读器的旧引用定位](知识树、图解与来源阅读.md#reading-navigation)。

<a id="retrieval-and-budget"></a>
## 检索怎样选择文本，什么时候不足

本地词项检索结合中文分词、英文词项、代码标识符拆分和常用双语别名。标题、章节、正文、来源和图解文字参与排名，稀有词与命中覆盖影响得分，常见问句词被过滤。结果包含稳定引用、片段、命中原因、来源与时效。Agent 的 `wiki query` 默认最多六张卡片，并受总字符预算限制；少于上限不补齐。浏览器的 `/api/search` 独立分页，每页默认 20 条、最多 30 条，返回 `total`、`hasMore` 和 `nextCursor`。读者用返回的 cursor 继续看下一页；查询条件或结果文档变化后，旧 cursor 失效，应重新搜索。浏览器分页不占用 Agent 的上下文预算。

浏览器默认只搜 Wiki 正文；主动切到全部范围时，才会同时搜索 Spec、Plan，以及在 `wiki.searchValidationFiles` 中逐文件登记的 Validation Markdown。验证记录以历史材料标识，不因此成为现状结论；目录或通配符不能代替逐文件登记。这不是任意跨语言语义检索。问法与术语不一致时，可重述查询或直接看目录／源码。卡片片段不能代替完整限定条件，Agent 修改前按需要 `wiki show 文档ID#片段ID` 展开；代码位置已知时直接读文件合理。

查询读取已保存正文与状态，不逐页扫描源码。同一操作复用文档解析与事务视图，关联查询在同一份目录快照中查找摘要；普通阅读不解码完成事务的历史全文。操作开始重新核对文件与事务清单，外部编辑和 CLI 应用会改变下一次读取的内容。正文索引和导航可从持久文本重建，缺少缓存不需要重新调用模型。已提交且与当前正文版本一致的 `observations/` 在新克隆或清除 `.lumine/local/` 后保持 `current`，不再触发全员 `KNOWLEDGE_UNVERIFIED` 假警报；直接手工改文未同步时准确显示 `unverified`，真实源码变化显示 `stale`，登记仓库缺失显示 `missing-source`。

查询只核对根存在与已提交状态，不哈希或遍历整仓源码。显式 `wiki scan`、`wiki sync`、成功应用候选或语义核实会重新检查适用来源并更新观察。即使状态显示 `current`，时效仍指上次观察，当前任务的关键行为应按需要核实源码。

<a id="task-context-and-impact"></a>
## 开始任务与完成变更时怎样找到相关知识

需要项目背景时，wiki context 将问题匹配的章节、关联主题和完整规范入口放在一起。结果有原文和来源，Agent据此决定继续读哪处实现；它既不生成答案，也不能替代AGENTS要求的完整规则。明确文件位置的小任务可以直接读源码。

发生变化后，wiki impact 接受登记仓库和相对路径，包括删除的文件。工具从来源、监控范围及主题范围找直接候选，再沿已登记关系检查一层相邻说明。没有命中的路径单独列出，不把未知误报为无影响。候选不是必须改写的结论，Agent继续核对行为、条件和交接。

prepare清单可以附briefing，写明读者问题、读者、页面职责与保留要求。每页工作单元结合原文派生主题问题、相关说明、章节、图和人工差异；不另维护一套会过时的摘要事实。方法与示范见[从调查到可读的解释](../../skills/lumine-harness/assets/skills/lumine-knowledge/references/写作与编排.md)。

<a id="source-and-review"></a>
## 来源未变不等于解释正确

精确 sources 给出结论依据，watchScopes 发现新增、删除、改名及未提交变化；扫描按仓库和重叠范围复用快照。没有精确来源引用的文件先是线索，不会自动生成正文。Git 项目中的各级忽略文件、仓库本地排除和全局排除也限制范围走查和直接来源读取。Agent 对照主题问题和当前源码，判断它已由现有解释覆盖、需要补充解释，还是暂缓；`wiki classify` 将文件、主题、监控范围、内容指纹、处置理由和时间保存于 `.lumine/wiki-state/source-dispositions.json`。`needs-explanation` 只是待补正文的判断，不能当成知识已更新。

以后文件内容、关联主题的定义、该主题关联 Wiki 文档的版本，或项目监控范围改变，旧处置在扫描结果中标为过期并重新进入待分类清单，原理由仍可查看；首次发现则标为待分类。即使先前判断为“已覆盖”或“暂缓”，关联解释正文变化后也须重新核实，不能直接沿用旧判断。分类输入采用预期文件指纹，避免把依据已变化的决定直接写入。仓库 ID 与相对路径通过登记根解析，忽略私有文件、Runtime 副本、备份和候选，真实路径不能越界。源码只能证明当前开发实现，不能证明已部署或外部服务运行。

来源观察记录核对时间与来源指纹；语义审阅另记正文版本、来源指纹、实际范围、发现、限制及作者或独立审阅者。正文或来源改变后，旧审阅不再适用；未审阅不能因来源一致自动显示已核实。仅审阅可保存记录而不重写正文：在允许写入观察的维护中先运行 `wiki scan --json`，再从 `wiki show <文档ID> --json` 原样取得 `revision` 和 `sourceObservation.sourceFingerprint`，按公开合同提交审阅，不猜测内部哈希。结构检查保留语义、运行和人类接受的未验证边界。

来源的稳定 ID 用于关联，可选 `title` 用于帮助人识别资料，`note` 解释它支持本页哪项判断。真实英文资料保留英文标题，中文资料保留中文标题；文件范围、来源版本和规则效力不因显示名称改变。旧页缺少标题时阅读器可从 Markdown 派生，不需要为显示名称全库重写。

<a id="protected-update"></a>
## 新建、拆页和更新怎么保存

代码同步后可另行请求检查知识。Run 将同步前后的实际提交差异交给 Knowledge。只检查时用只读的 `wiki impact` 找候选，再对照源码及随远程更新的正文、图与关系。用户要求更新时才将核实后仍有缺口的内容纳入工作包。

prepare 工作包绑定配置、来源、当前正文和生成基线。新页要求路径预期不存在，避免覆盖同期创建；更新比较上次生成全文、当前含人工编辑的正文和新候选。无基线页面先按人工资产保护。新增来源或监控范围要在准备清单中声明，不能生成后偷偷扩大来源集合。若旧来源或范围已移除，更新清单需显式选择替换来源或监控范围，并列出完整、非空的新集合；默认仍为追加。替换同样接受来源快照、候选和三方比较的检查。

```mermaid
flowchart TB
  B[上次生成全文] --> M[三方比较]
  H[当前人工内容] --> M
  C[Agent候选] --> M
  M -->|无冲突| T[可恢复依赖组事务]
  M -->|重叠| F[保留候选和人工内容]
  T --> D[正文 目录 基线 来源观察]
```

含目录或引用移动的变更组一起处理。例如拆页同时修改总览、创建子页、更新导航、覆盖与旧引用映射；不能子页已出现而目录仍指向被删章节。应用前重新核对源码与配置，漂移则保留候选并重新评估。事务保存 before／after，读者在未完成组期间读取上一个完整版本；恢复接受预期旧值或本次输出，第三种修改保留冲突。各独立组分别报告，不把部分完成当全部完成。

<a id="durable-state-and-validation"></a>
## 什么能清理，怎样验证

`.lumine/wiki-state/` 的真实基线、目录、审阅、候选、人工决定和事务是项目资产，适合共享的内容纳入 Git。`.lumine/local/wiki/` 仅放可重建缓存和本机运行态；重新让模型写一遍不是无损恢复。不要删除正在运行的锁或唯一恢复材料。

修改维护工具应覆盖人工改文与改图、重叠冲突、并发新建、生成期间源码漂移、同组中断与恢复、错误引用和新文件漏扫。检索应用中文、英文、代码符号、模糊问法及明确无答案测试；更重要的是未参与建库的 Agent 能否据此正确回答、定位实现并维护新知识。程序通过不能单独证明内容质量。

<a id="storage-lifecycle"></a>
## 内容复用与显式整理

Wiki 的磁盘存储将正文与来源快照按 SHA-256 保存为不可变对象，基线、活动包和候选通过引用复用。读取校验哈希、字节长度、类型与路径；缺失对象明确失败，不将当前含人工修改的正文冒充生成基线。候选不再同时保存 Markdown 和 JSON 内全文。成功包与事务只留身份、结果、组关系及版本指纹回执，回执中的审计哈希不永久保留历史全文；prepared、partial、冲突、defer 和 keep-current 继续保留有效恢复内容。

无变化扫描保留共享观察时间，同包重复应用和恢复不产生新版本；实际来源变化仍会更新观察，真正的新语义审阅也会保存。回收只处理无当前状态、活动操作或恢复记录引用的对象，不按年龄删除。文档改名／归档回滚记录维持原格式。

旧项目先升级双读 Runtime，再用 `wiki storage compact --plan --output <plan.json>` 审阅预计收益和精确清单，`--apply <plan.json> --expect <plan-sha256>` 应用；`inspect/check` 提供用量与完整性，`recover <operation-id>` 续跑，`--rollback` 回滚。迁移先将 project schemaVersion 提升为 3 阻止旧 writer，workflowVersion 保持 2；最后核验引用并回收。忽略的 `.lumine-migrations/` 保存原始字节，回滚遇后来人工修改停止覆盖。普通提交只减小当前状态和后续增长，恢复备份及 Git 历史需单独计量。启用编辑编排使用同一迁移预演加 `--editorial`，在锁内设置项目 schema 4。使用显式候选提交新导航，保留 workflowVersion 2 与对象格式。

<a id="quality-export-prune"></a>
## 9 大支柱画像、双层质量审计、直改同步与静态 HTML 导出

为了同时保证知识库覆盖完整度、HTML 可读性、函数级代码精准定位与团队共享，Wiki 引擎在确定性层补齐了五项能力：

- **确定性项目画像（`wiki blueprint`）**：零 LLM 解析 manifest、目录树、入口与子系统信号，输出锁定技术栈版本、未覆盖源码模块及 9 大自适应知识支柱覆盖矩阵（不适用支柱自动标为 `not_applicable`）。
- **双层质量雷达（`wiki audit`）**：同时检测宏观缺口（`PILLAR_MISSING`、`MODULE_COVERAGE_GAP`）与微观质量问题（`WALL_OF_TEXT`、`SOURCE_UNANCHORED_LARGE_FILE`、`SOURCE_ORPHAN`、`ARCHITECTURE_MISSING_CODEMAP`、`ARCHITECTURE_MISSING_DECISION`），并把失效符号（`SOURCE_SYMBOL_MISSING`）与断联图节点（`DIAGRAM_NODES_UNMATCHED`）作为硬错误阻断。
- **符号级源码锚定（`symbol`）**：在 `SourceRef` 与 `codemap` 中声明函数/类/方法符号，由多语言定位器动态定位完整代码块，突破整文件前 200 行截断且抗行号漂移。
- **直接编辑一键同步（`wiki sync`）**：人或 Agent 直接修订 Markdown 后单步完成结构/视图/符号校验、来源快照、紧凑尾注格式化与基线更新。
- **零服务端静态 HTML 导出（`wiki export --out <dir>`）与自动存储收口（`wiki storage prune`）**：导出的静态站点自带 9 支柱全景面板、预计算代码高亮与客户端全文检索；`applyUpdate`/`syncWiki` 完成后自动收口已完成的历史收据并回收孤儿对象。

```lumine-view
version: 1
id: wiki-engine-codemap
title: Wiki 核心引擎与持久化代码落点
type: codemap
items:
  - layer: 确定性画像
    role: 解析仓库拓扑、锁定依赖与 9 大支柱覆盖矩阵
    source: skills/lumine-harness/src/harness/wiki/blueprint.ts
    symbol: analyzeWikiBlueprint
  - layer: 质量雷达
    role: 执行宏观支柱覆盖与微观单页结构/符号/文字墙审计
    source: skills/lumine-harness/src/harness/wiki/audit.ts
    symbol: buildWikiAuditReport
  - layer: 符号锚定
    role: 跨语言动态定位声明起点与完整代码块范围
    source: skills/lumine-harness/src/harness/wiki/files.ts
    symbol: locateSourceSymbol
  - layer: 直改同步
    role: 校验 Markdown/视图/符号并原子更新基线与观察记录
    source: skills/lumine-harness/src/harness/wiki/engine.ts
    symbol: syncWiki
  - layer: 静态导出
    role: 生成零服务端静态 HTML 站点与预计算高亮源码片段
    source: skills/lumine-harness/src/harness/wiki/export.ts
    symbol: exportWikiSite
  - layer: 锁文件与新鲜度
    role: 用单一 .lumine/wiki.lock.json 维护文件与符号级指纹，免疫同文件无关改动
    source: skills/lumine-harness/src/harness/wiki/lockfile.ts
    symbol: evaluateDocFreshness
  - layer: 变更透视
    role: 对比工作区或提交范围 diff，输出变动符号与受影响 Wiki 页面状态
    source: skills/lumine-harness/src/harness/wiki/change-lens.ts
    symbol: analyzeChangeLens
```

```lumine-view
version: 1
id: wiki-pillar-symbol-decision
title: 为什么用“单锁文件 + 符号锚定 + 富表现力 HTML 工作台”而非多层 CAS 状态库
type: decision
choice: 零尾注纯净 Markdown + 单一 .lumine/wiki.lock.json（含 symbolHash）+ 默认展开 lumine-html 与三核 HTML 工作台
rationale: Git 仓内保持人类友好且 diff 极简的 Markdown，符号级锁文件消除整文件误报与五层 JSON 膨胀，浏览器工作台承担高密度视觉理解与交互预览
alternatives:
  - 保留 .lumine/wiki-state 五层 CAS 对象库与每篇尾部 JSON 块（文件膨胀、难以手工编辑与审阅）
  - 退化为纯 Markdown 文本（丧失多图联动、交互画布与可视化设计预览的表现力）
tradeoffs: 仍需在改动后执行 ./.lumine/cli wiki sync 刷新锁文件，并由人类复核语义准确性
basis: documented
source: skills/lumine-harness/src/harness/wiki/lockfile.ts#evaluateDocFreshness
```

```lumine-view
version: 1
id: wiki-clean-markdown-invariant
title: 正文真源零机器尾注与单锁文件边界
type: callout
tone: invariant
body: 所有 docs/repo-wiki/*.md 正文禁止追加 lumine-wiki-metadata:v1 尾部 JSON 块；源码锚点通过行内 source://path#symbol 与 lumine-view 自动提取，基线哈希统一写入单一 .lumine/wiki.lock.json。
source: skills/lumine-harness/src/harness/wiki/documents.ts#migrateWikiFilesToCleanMarkdown
```

## 关联源码

| 模块 | 源码入口 |
| --- | --- |
| 文档解析与无尾注迁移 | [documents.ts#parseDocument](source://skills/lumine-harness/src/harness/wiki/documents.ts#parseDocument) |
| 单一锁文件与符号级新鲜度 | [lockfile.ts#evaluateDocFreshness](source://skills/lumine-harness/src/harness/wiki/lockfile.ts#evaluateDocFreshness) |
| 变更透视（Change Lens） | [change-lens.ts#analyzeChangeLens](source://skills/lumine-harness/src/harness/wiki/change-lens.ts#analyzeChangeLens) |
| 知识扫描与同步引擎 | [engine.ts#syncWiki](source://skills/lumine-harness/src/harness/wiki/engine.ts#syncWiki) |
| 9 大支柱蓝图与审计 | [blueprint.ts#analyzeWikiBlueprint](source://skills/lumine-harness/src/harness/wiki/blueprint.ts#analyzeWikiBlueprint) / [audit.ts#buildWikiAuditReport](source://skills/lumine-harness/src/harness/wiki/audit.ts#buildWikiAuditReport) |
| 本地工作台服务与静态导出 | [server.ts#serveWiki](source://skills/lumine-harness/src/harness/wiki/server.ts#serveWiki) / [export.ts#exportWikiSite](source://skills/lumine-harness/src/harness/wiki/export.ts#exportWikiSite) |
| 目录导航与检索 | [navigation.ts](source://skills/lumine-harness/src/harness/wiki/navigation.ts) / [search.ts](source://skills/lumine-harness/src/harness/wiki/search.ts) |
