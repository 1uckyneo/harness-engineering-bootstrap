# Expressive Markdown, `lumine-view`, and `lumine-html` Presentation

Choose presentation only when it sharpens understanding. Keep Markdown as the single source of truth so both human readers in **Lumine Reader** and coding agents reading plain files get full semantic fidelity.

## 1. Structured `lumine-view` Fences

Every `lumine-view` fence uses YAML with required `version: 1`, `type`, and `id` (ASCII identifier), plus optional `title`:

- **`steps`**: Ordered walkthrough linked to a preceding Mermaid diagram via `diagram: <id>` and per-step `nodes: [...]`. Placing a Mermaid fence immediately before its `steps` block forms a diagram walkthrough: both stay in normal document flow (no sticky diagram covering prose), and "Locate this step in the diagram" opens the zoom dialog with that step's nodes highlighted, its text below, and previous/next navigation; closing returns to the reading position.
- **`comparison`**: Side-by-side matrix (up to 4 columns, 30 rows) comparing trade-offs along shared dimensions.
- **`codemap`**: Layered map from architecture roles directly to `source` and `symbol` (verified by `wiki check`).
- **`decision`**: ADR card capturing `choice`, `alternatives`, `rationale`, `tradeoffs`, and `basis` (`documented` vs `inferred`).
- **`callout`**: Highlighted `invariant`, `boundary`, `warning`, or `note` card.
- **`tabs` / `metrics` / `term` / `code` / `details` / `design-showcase`**: Multi-perspective tabs, KPI summary tiles, inline glossary terms, titled collapsible code excerpts, supporting details, and multi-board UI links.

## 2. Open-by-Default Inline `lumine-html` Canvases

When interactive simulation (state machines, permission matrices, routing/gate rules) communicates far better than static prose, embed an inline ```` ```lumine-html ```` block directly inside the Markdown file—no external folder or registration manifest required:

- **Strictly Offline Sandbox**: Runs inside `sandbox="allow-scripts"` with zero external CDN requests, zero network access, and zero host DOM access. Always include equivalent prose conclusions in the surrounding Markdown.
- **Built-In Offline UI Tokens (`LUMINE_CANVAS_UI_CSS`)**: Writing an HTML fragment (without a full `<!doctype html>` wrapper) automatically injects Lumine Reader's offline warm-paper CSS variables (`--bg`, `--surface`, `--surface-muted`, `--border`, `--ink`, `--muted`, `--accent`, `--accent-soft`, `--success`, `--warning`, `--danger`) and clean component primitives (`.card`, `.lumine-card`, `.grid-2`, `.grid-3`, `.tabs`, `.tab-btn`, `.tab-btn.is-active`, `.btn`, `.btn-primary`, `.badge`, `.badge-accent`, `.badge-ok`, `.badge-warn`, `.badge-danger`, `.callout`, `.stat`, styled `<table>`) plus automatic `ResizeObserver` height syncing.

## 3. Native 5-Color GFM Alerts & Blueprint Badges

Lumine Reader natively renders pure Markdown GFM Alerts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`) with minimalist 4px semantic left bars (`#2563eb`, `#16a34a`, `#7c3aed`, `#d97706`, `#dc2626`) and highlights `[NEW]`, `[MODIFY]`, and `[DELETE]` tags inside headings and task checklists. Never hand-author `<div style="...">` in Markdown files.
