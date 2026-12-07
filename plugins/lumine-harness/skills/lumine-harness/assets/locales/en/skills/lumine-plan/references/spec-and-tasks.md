# Plan Packages (`docs/plans/`) & Tasks Breakdown

## Three Package Shapes

1. **Standard Feature / Tech Change**: `docs/plans/<slug>/`
   - `spec.md`: goals, rules, key technical decisions, design write-back links, and observable `AC-*` criteria.
   - `design/` (optional): multi-board HTML prototypes (`*.html`) or Open Artifact canvases (`project/canvas.json` + `*.dc.html`).
   - `tasks.md`: affected modules, `- [ ]` / `- [x]` implementation checklist, and verification plan.
   - `validation/` (optional): `README.md` (layered acceptance notes) plus screenshots (`.png/.jpg/.webp/.svg`) or structured evidence (`.json/.txt/.log`).
2. **Large Multi-Module Requirement**: `docs/plans/<slug>/`
   - `spec.md`: master overview with cross-module workflow, shared rules, and sub-spec links.
   - `specs/*.md`: per-module detailed specs rendered with a switcher bar in the workbench.
   - Shared `design/`, `tasks.md`, and `validation/` to avoid scattered M:N cross-directory sprawl.
3. **Lightweight Single-File Plan**: `docs/plans/<slug>.md`
   - For small scoped changes; keeps goal, technical choices, `- [ ]` checklist, and acceptance items in one file.

## Authoring Rules

- Always name the task checklist **`tasks.md`** (plural).
- Link prototypes or Open Artifact canvases from `spec.md` using relative Markdown links (e.g. `[Workbench Overview](./design/01-overview.html)`); the workbench turns them into direct jumps to the Interactive Design Stage with a one-click return button.
- Anchor critical code locations with `source://path#symbol` for instant source-drawer inspection.

## Layered Acceptance & Promotion Before Archiving

- Report Automated, Runtime, Knowledge, and Human acceptance layers separately; mark non-applicable layers `na`.
- **AI never self-approves Human acceptance**: keep `human` as `pending` on active packages until the human explicitly signs off with a confirmation note/date (`./.lumine/cli plan check` flags premature approvals as `HUMAN_ACCEPTANCE_PREMATURE`).
- **Promote before archiving**: once delivered and confirmed, promote lasting product capabilities into `docs/repowiki/features/`, then archive the package via `./.lumine/cli plan archive <slug>`.
