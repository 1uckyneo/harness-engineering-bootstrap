# Plan Packages (`docs/plans/`) & Phased Task Blueprints

## 1. Two Package Forms (Consistent Growth Without Folder Churn)

1. **Unified 4-Folder Plan Package**: `docs/plans/<plan-name>/`
   - Used for both standard single-feature work and large multi-module initiatives so adding modules or phases never requires restructuring:
     - `specs/`:
       - `README.md` (thin 15–30 line overview: overall goal, non-goals, and module spec index—never duplicate module spec prose).
       - `<module-spec>.md` (detailed behavior, technical choices, design links, and observable `### AC-001` criteria).
     - `tasks/`:
       - `README.md` (thin batch/phase index table—never duplicate `- [ ]` checkboxes).
       - `<task-name>.md` (phased file-level blueprint, e.g., `01-core-api.md`; **Lumine Reader** aggregates checkbox progress across all task files automatically).
     - `design/` (optional): offline multi-board HTML prototypes (`*.html`) or [Open Artifacts](https://github.com/openartifactsai/open-artifacts) project folders (`design/open-artifacts/<name>/`).
     - `validation/` (optional): `README.md` layered acceptance record, optional extra `*.md` reports, screenshots (`.png/.jpg/.webp/.svg`), and logs/evidence (`.json/.txt/.log`).
2. **Lightweight Single-File Plan**: `docs/plans/<plan-name>.md`
   - Reserved for tiny, self-contained changes combining goal, choices, `- [ ]` tasks, and ACs in one file.

## 2. Relative Links & Cross-Document Navigation

Because specs and tasks live inside `specs/` and `tasks/`, link sibling folders using `../`:
- Design prototypes: `[Overview Prototype](../design/01-overview.html)` or `[Design Project](../design/open-artifacts/checkout)`
- Tasks & validation: `[Phase 1 Tasks](../tasks/01-core-api.md)`, `[Acceptance](../validation/README.md)`
- Source symbols: `[runVerify](source://src/core/verify-runner.ts#runVerify)`
- Source draft hygiene: shared in-repo reference drafts (e.g., `docs/references/`) stay untouched and may be linked with relative paths; **never write external machine-local absolute paths into shared plan files**—distill only the agreed rules and ACs.

**Lumine Reader** intercepts all of these links for seamless in-app navigation, Interactive Design Stage previews, Open Artifacts folder inspection, and `← Return` back to the exact tab and document.

## 3. Authoring Phased Blueprints in `tasks/<task-name>.md`

Keep each task blueprint concrete and implementation-ready:
1. **Goal & Redlines**: 1–3 crisp sentences defining phase scope and hard constraints.
2. **Pure Markdown 5-Color GFM Alerts**: Use `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]` for scope, prerequisites, and risks—never hand-author `<div style="...">`, and never stack or nest alerts.
3. **Phased File-Level Blueprints**: Group edits by phase with `[NEW]` / `[MODIFY]` / `[DELETE]` badges and `- [ ]` checkboxes (rendered as green/amber/red semantic pills in Lumine Reader).
4. **Verification Plan**: List exact automated test commands, live runtime/browser checks, impacted `docs/repowiki/` pages, and human sign-off items.

## 4. Layered Acceptance, Promote & Archive

- Separate Automated, Runtime, Knowledge, and Human acceptance; mark inapplicable layers `na`.
- **Never self-approve human acceptance**: active packages must keep `human: pending` until explicit human sign-off with confirmation note/date (`./.lumine/cli plan check` flags `HUMAN_ACCEPTANCE_PREMATURE`).
- **Promote before archiving**: after delivery sign-off, promote lasting product capabilities into `docs/repowiki/features/`, then run `./.lumine/cli plan archive <plan-name>`.
