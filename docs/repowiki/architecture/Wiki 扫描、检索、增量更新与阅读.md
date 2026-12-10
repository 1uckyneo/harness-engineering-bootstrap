---
id: lumine-wiki
title: Wiki 扫描、检索、增量同步与审计
summary: 保持 docs/repowiki/ 为 100% 纯 Markdown 真源，用单一 .lumine/wiki.lock.json 符号级指纹、变更透视（Change Lens）、9 大支柱审计与零服务端静态导出持续维护知识。
type: mechanism
status: current
locale: zh-CN
pillars:
  - architecture
  - data-model
  - decisions
question: Lumine RepoWiki 如何在保持 100% 纯 Markdown、9 大支柱完整度与函数级源码定位的同时，彻底杜绝历史状态膨胀？
tags:
  - repo wiki
  - knowledge
  - 变更透视
  - 锁文件
aliases:
  - repo wiki
  - knowledge
  - 检索
  - wiki.lock.json
relations:
  - target: lumine-architecture
    kind: related
    note: 知识生产与工具构建的职责
  - target: lumine-wiki-reader
    kind: related
    note: 同一正文在 Lumine 阅读器中的渲染与交互
  - target: lumine-adoption
    kind: related
    note: 首次建库与旧版无尾注迁移边界
  - target: lumine-workflow
    kind: related
    note: 方案包与 RepoWiki 的权威分工
---

<a id="wiki-扫描检索增量更新与阅读"></a>
# Wiki 扫描、检索、增量同步与审计

<a id="knowledge-producer"></a>
## 100% 纯 Markdown 真源与单一符号锁文件

Agent 根据真实源码、调用链、测试与架构决策撰写纯净 Markdown 正文；Runtime 只做确定性的解析、符号定位、指纹比对、结构审计与静态导出，绝不代替模型编造业务语义。

```mermaid
flowchart LR
  subgraph author["人机共读写真源"]
    MD["docs/repowiki/*.md\n纯净正文与符号链接"]
    Nav[".lumine/wiki-navigation.json\n可选阅读目录"]
  end
  subgraph engine["确定性引擎与锁文件"]
    Sync["cli wiki sync\n提取符号哈希"]
    Lock[".lumine/wiki.lock.json\n单一指纹基线"]
    Lens["cli wiki lens\n变更符号映射"]
    Audit["cli wiki audit\n支柱与构图审计"]
  end

  MD --> Sync
  Nav --> Audit
  Sync --> Lock
  Lock --> Lens
  Lock --> Audit
```

<a id="reader-question-maintenance"></a>
## 变更透视与按影响范围增量同步

代码迭代后，不需要全库重写或翻找冗长台账，按三步完成增量维护：
1. **运行变更透视**：`./.lumine/cli wiki lens --range working`（或 `HEAD~1..HEAD`）实时将 Git diff 映射到变动导出符号与受影响的 RepoWiki 页面，并列出尚未被任何文档覆盖的新增源码文件。
2. **核实语义并精准修订**：若只是格式化或无关函数变动，`.lumine/wiki.lock.json` 的 `symbolHash` 自动免疫误报；若业务规则、接口或架构边界改变，直接编辑对应 `.md`（同步修正 Mermaid 图与行内 `source://path#symbol`）。
3. **单步刷新与审计**：运行 `./.lumine/cli wiki sync --all` 校验符号与视图块并刷新 `.lumine/wiki.lock.json`，再执行 `./.lumine/cli wiki audit` 与 `./.lumine/cli verify` 收口。详细写作与 5 条 Mermaid 构图铁律见 [建库与构图规范](../../../skills/lumine-harness/assets/skills/lumine-knowledge/references/建库与构图规范.md)。

<a id="hierarchy-and-sections"></a>
## 外置导航配置与稳定身份

- **导航配置外置**：`.lumine/wiki-navigation.json`（兼容只读回退旧路径）定义首页 `overview`、三大阅读意图（`understand` / `operate` / `reference`）和 `AGENTS.md` 授权规范 `norms`，确保 `docs/repowiki/` 目录中 100% 只有 `.md` 文件。
- **稳定身份与中文命名**：重要章节通过 `<a id="稳定ID"></a>` 固定锚点，文档通过 Frontmatter `id` 维持跨改名身份；`zh-CN` 项目新建 `.md` 文件名默认使用简体中文，4 个分类子目录固定小写英文（`features/`、`architecture/`、`decisions/`、`guides/`）。旧引用转向保存在 `.lumine/wiki-aliases.json`。

<a id="retrieval-and-budget"></a>
## 检索、预算与 9 大支柱审计

- **双端检索**：Agent 侧 `wiki query` / `wiki context` 结合中文分词、英文词项、代码标识符拆分与别名，默认返回最多 6 张卡片（12,000 字符预算）；**Lumine 阅读器**侧 `/api/search` 独立分页（每页默认 20 条、最多 30 条，基于游标校验文档快照一致性），且静态导出站点内置客户端离线检索索引。
- **确定性画像（`wiki blueprint`）**：零 LLM 解析 manifest、目录拓扑与实测依赖版本，计算 9 大自适应知识支柱（`overview`、`structure`、`tech-stack`、`architecture`、`features`、`data-model`、`interfaces`、`decisions`、`operations`）覆盖矩阵，不适用支柱标为 `not_applicable`。
- **双层质量雷达（`wiki audit`）**：
  - 阻断级 `error`：`SOURCE_SYMBOL_MISSING`（声明的函数/类在源码中已消失）、`DIAGRAM_NODES_UNMATCHED`（`steps` 引用了不存在的图节点）。
  - 改进级 `warning`：`PILLAR_MISSING`、`MODULE_COVERAGE_GAP`、`WALL_OF_TEXT`、`DIAGRAM_DENSE_UNLAYERED`（平铺 > 10 条边未用 `subgraph` 分层或节点标签 > 42 字符）、`SOURCE_UNANCHORED_LARGE_FILE`、`ARCHITECTURE_MISSING_CODEMAP`、`ARCHITECTURE_MISSING_DECISION`。

```lumine-view
version: 1
id: wiki-engine-codemap
title: Wiki 核心引擎、锁文件与变更透视代码落点
type: codemap
items:
  - layer: 确定性画像
    role: 解析仓库拓扑、锁定依赖与 9 大支柱覆盖矩阵
    source: skills/lumine-harness/src/harness/wiki/blueprint.ts
    symbol: analyzeWikiBlueprint
  - layer: 质量雷达
    role: 执行宏观支柱覆盖、微观符号锚点、文字墙与 DIAGRAM_DENSE_UNLAYERED 构图审计
    source: skills/lumine-harness/src/harness/wiki/audit.ts
    symbol: buildWikiAuditReport
  - layer: 符号锚定
    role: 跨语言动态定位声明起点与完整代码块范围
    source: skills/lumine-harness/src/harness/wiki/files.ts
    symbol: locateSourceSymbol
  - layer: 直改同步
    role: 校验 Markdown/视图/符号并原子刷新 .lumine/wiki.lock.json
    source: skills/lumine-harness/src/harness/wiki/engine.ts
    symbol: syncWiki
  - layer: 静态导出
    role: 生成零服务端静态 HTML 阅读器与预计算高亮源码片段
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
title: 为什么采用“纯 Markdown + 单锁文件 + 高表现力 Lumine 阅读器”
type: decision
choice: 100% 纯 Markdown 正文（零尾注）+ 单一 .lumine/wiki.lock.json（含 symbolHash）+ .lumine/wiki-navigation.json + 内置 ELK 与 lumine-html 的 Lumine 阅读器
rationale: Git 仓内保持极简人类可读 diff，符号级锁文件消除同文件误报与多层状态膨胀，浏览器端提供高密度视觉理解、交互画布与静态导出共享
alternatives:
  - 在每篇正文底部追加百行机器 JSON 与多层对象库（难以手工编辑与审阅，文件体量膨胀）
  - 退化为纯静态文本列表（丢失 ELK 正交架构图、交互画布、多板设计预览与变更透视）
tradeoffs: 修订正文后需执行 ./.lumine/cli wiki sync --all 刷新锁文件，并由人类复核语义准确性
basis: documented
source: skills/lumine-harness/src/harness/wiki/lockfile.ts#evaluateDocFreshness
```

## 关联源码

| 模块 | 源码入口 |
| --- | --- |
| 文档解析与无尾注迁移 | [documents.ts#parseDocument](source://skills/lumine-harness/src/harness/wiki/documents.ts#parseDocument) |
| 单一锁文件与符号级新鲜度 | [lockfile.ts#evaluateDocFreshness](source://skills/lumine-harness/src/harness/wiki/lockfile.ts#evaluateDocFreshness) |
| 变更透视（Change Lens） | [change-lens.ts#analyzeChangeLens](source://skills/lumine-harness/src/harness/wiki/change-lens.ts#analyzeChangeLens) |
| 知识扫描与同步引擎 | [engine.ts#syncWiki](source://skills/lumine-harness/src/harness/wiki/engine.ts#syncWiki) |
| 9 大支柱蓝图与审计 | [blueprint.ts#analyzeWikiBlueprint](source://skills/lumine-harness/src/harness/wiki/blueprint.ts#analyzeWikiBlueprint) / [audit.ts#buildWikiAuditReport](source://skills/lumine-harness/src/harness/wiki/audit.ts#buildWikiAuditReport) |
| 本地阅读服务与静态导出 | [server.ts#serveWiki](source://skills/lumine-harness/src/harness/wiki/server.ts#serveWiki) / [export.ts#exportWikiSite](source://skills/lumine-harness/src/harness/wiki/export.ts#exportWikiSite) |
| 目录导航与检索 | [navigation.ts](source://skills/lumine-harness/src/harness/wiki/navigation.ts) / [search.ts](source://skills/lumine-harness/src/harness/wiki/search.ts) |
