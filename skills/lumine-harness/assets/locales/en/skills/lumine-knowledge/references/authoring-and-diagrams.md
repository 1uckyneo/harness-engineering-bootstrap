# RepoWiki Authoring, Naming & Diagram Standards

This standard governs both initial RepoWiki creation and incremental updates. The goal is to let human engineers understand system topology, architecture boundaries, delivered product features (`features/`), and exact source code entry points in minutes.

## 1. Pure-Markdown Layout & Naming

1. **100% Pure `.md` under `docs/repowiki/`**: Store only Markdown pages inside `docs/repowiki/`—no JSON, scripts, or images. Optional navigation belongs in `.lumine/wiki-navigation.json`; file and symbol fingerprints belong in `.lumine/wiki.lock.json`.
2. **Four Fixed Lowercase Category Folders (Living Architecture + Decision Records)**:
   - `docs/repowiki/README.md`: project overview, system context diagram, and reading map (never paste raw `package.json` dependency dumps into overviews or `lumine-html` cards).
   - `docs/repowiki/features/`: delivered product capabilities and business rules ("what the product does").
   - `docs/repowiki/architecture/`: living current-state architecture ("how the system is structured and works today")—module boundaries, runtime flows, pipelines, state machines, and local single-module trade-offs; add or expand docs as new mechanisms land.
   - `docs/repowiki/decisions/`: cross-module, long-term, selection, or counter-intuitive global ADRs and known limits ("why we chose A over B"), recording supersession history and linking to `architecture/`—never dump architectural mechanisms here (small repos may keep ADRs inline in `architecture/`; early projects may include a concise locked tech-stack table alongside selection ADRs).
   - `docs/repowiki/guides/`: development setup, runbooks, and engineering standards.
3. **Clear, Consistent Names**: Use short noun phrases that stay consistent within each folder (`architecture/`, `decisions/`, `guides/`, `features/`), keep the filename stem aligned with Frontmatter `title`, and avoid internal framework jargon (such as "9 pillars") in business-facing RepoWiki prose (`pillars:` remains a Frontmatter machine key only). Avoid `< > : " / \ | ? *`, control characters, trailing spaces/dots, and Windows reserved names. Keep stable Frontmatter `id` and `.lumine/wiki-aliases.json` entries across renames.

## 2. Four-Stage Authoring Pipeline & 9 Documentation Topics

1. **Fact Discovery**: Run `./.lumine/cli wiki blueprint --json` first to inspect real repository topology, locked dependency versions, major modules, and 9-topic coverage. Never guess versions or skip major source directories, and never dump raw manifest scan lists straight into human overview cards.
2. **Topic & Navigation Planning**: Map applicable topics (`overview`, `structure`, `tech-stack`, `architecture`, `features`, `data-model`, `interfaces`, `decisions`, `operations`) into `.lumine/wiki-navigation.json`. Skip `not_applicable` topics rather than creating empty stubs.
3. **Source-Anchored Writing**: Keep minimal Frontmatter (`id`, `title`, `summary`, `question`, `pillars`, optional `relations`/`watch`) with zero trailing machine JSON blocks. Link code directly with `[symbolName](source://path/to/file.ts#symbolName)`; always use `symbol` or exact line ranges for files over 300 lines.
4. **Quality Audit & Cold-Start Review**: Run `./.lumine/cli wiki sync --all` and `./.lumine/cli wiki audit` to clear blocking errors (`SOURCE_SYMBOL_MISSING`, `DIAGRAM_NODES_UNMATCHED`) and high-priority warnings (`PILLAR_MISSING`, `WALL_OF_TEXT`, `DIAGRAM_DENSE_UNLAYERED`, `ARCHITECTURE_MISSING_CODEMAP`, `DOC_TOO_BROAD`).

## 3. Five Mermaid Diagram Iron Rules (Offline Mermaid dagre Layout)

**Lumine Reader** bundles offline **Mermaid** with hierarchical `dagre` layout, smooth curves, and a warm light theme so diagrams stay legible without network access. Pair it with these five authoring rules so complex architecture diagrams stay crisp:

1. **Layer nodes with `subgraph`**: Group frontend, API/services, domain core, and infrastructure layers instead of placing 8+ nodes flat at top level.
2. **Prune transitive edges**: Do not draw `A -> C` when `A -> B -> C` already explains the path, unless `A` has a genuine bypass direct to `C`.
3. **Cap each diagram at ≤ 12 nodes**: Split larger systems into a high-level context map plus focused subsystem diagrams.
4. **Keep node labels concise (≤ 2 lines, ≤ 42 chars)**: Put the identifier (package, module, or command) on the first line and one short role phrase on the second (e.g. `apps/api<br/>HTTP + SSE service`); the reader renders the first line as a bold title and later lines as muted description. Avoid dumping ports or field lists into boxes (labels > 42 chars trigger `DIAGRAM_DENSE_UNLAYERED`).
5. **Distinguish line styles**: Solid `-->` for primary control/data flow; dashed `-.->` for async events, optional hooks, or type contracts. Prefer `flowchart TB` for layered architecture and `flowchart LR` for sequential flows.
6. **Avoid mid-dot (` · `) label concatenation**: In `codemap` `layer` badges and metadata tags, use parentheses or separate tags (for example `Contracts (contracts)`) rather than joining with ` · `.

## 4. Anti-Wall-of-Text & 5-Color GFM Alerts

- Break sections exceeding 1,200 characters of unbroken prose with subheadings, tables, Mermaid diagrams, `lumine-view` blocks (`codemap`, `decision`, `comparison`, `tabs`, `steps`), or inline `lumine-html` canvases.
- Use pure Markdown 5-color GFM Alerts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`) for key takeaways, invariants, and hazards—never hand-written inline `<div style="...">`, and never stack or nest alerts.
- Keep `AGENTS.md`-authorized engineering standards intact; ordinary knowledge synchronization must never weaken standards or turn confirmed terms into proof of implementation.
