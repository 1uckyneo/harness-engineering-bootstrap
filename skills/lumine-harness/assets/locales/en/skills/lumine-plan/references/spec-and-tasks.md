# Plan Packages (`docs/plans/`) & Phased Task Blueprints

## 1. Unified 4-Folder Plan Package (Consistent Growth Without Folder Churn)

Every planned change that warrants human review, progress tracking, or layered acceptance uses the unified `docs/plans/<plan-name>/` directory structure—whether single-feature or multi-module (small scoped fixes, pure Q&A, and read-only diagnosis skip `docs/plans/` altogether):
- `specs/`:
  - `README.md` (thin 15–30 line overview: maintain package stage via Frontmatter `status:`; keep only overall goal, non-goals, and module spec index with an optional "Promotes to" column—never duplicate module spec prose).
  - `<module-spec>.md` (detailed behavior, technical choices, design links, and observable `### AC-001` criteria; do not rely on numeric prefixes for ordering—Lumine Reader orders tabs by link order in `specs/README.md`).
- `tasks/`:
  - `README.md` (thin batch/phase index table—never duplicate `- [ ]` checkboxes).
  - `<task-name>.md` (phased file-level blueprint, e.g., `01-core-api.md`; **Lumine Reader** aggregates checkbox progress across all task files automatically).
- `design/` (optional): offline multi-board HTML prototypes (`*.html`) or [Open Artifacts](https://github.com/openartifactsai/open-artifacts) project folders (`design/open-artifacts/<name>/`).
- `validation/` (optional): `README.md` layered acceptance record, optional extra `*.md` reports, screenshots (`.png/.jpg/.webp/.svg`), and logs/evidence (`.json/.txt/.log`).

## 2. Document Naming, Stage Status & Relative Links

- **Naming & tab consistency**:
  - `specs/`: keep the filename stem, document H1, and `specs/README.md` link text aligned; rely on `specs/README.md` link order rather than numeric filename prefixes.
  - `tasks/`: use numeric phase prefixes `NN-<core-name>.md` and an H1 containing that core name (e.g. `Milestone 0: <core-name>`).
  - Avoid volatile version strings (such as `v3.6.1`) in document titles; record versions in body prose. Mismatches between H1, filename stem, and overview link text trigger a non-blocking `PLAN_DOC_TITLE_MISMATCH` warning in `./.lumine/cli plan check`.
- **Plan stage status (use only these 7, declared in `specs/README.md` Frontmatter `status:`)**: update as the plan advances instead of leaving it on `draft`; the reader shows meanings on hover, and the project's collaboration guide should carry this table alongside the acceptance table.

  | Status | Meaning |
  |---|---|
  | `draft` | Newly created or still being drafted before spec review (default when omitted) |
  | `spec-review` | `specs/` is ready for human review |
  | `design-review` | `design/` previews are ready for human review |
  | `tasks-ready` | `tasks/` blueprint is ready and awaiting go-ahead |
  | `in-progress` | Implementation is underway and not yet fully verified |
  | `verified` | Automated, runtime, and knowledge checks passed; awaiting human sign-off |
  | `archived` | Promoted into RepoWiki and archived under `docs/plans/archive/` |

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
- **Status vocabulary (use only these 6)**: the Lumine Reader renders these inline-code tokens as localized status chips with their meaning on hover; the project's own collaboration guide should carry this table too.

  | Status | Meaning |
  |---|---|
  | `passed` | Executed with reproducible evidence (command output, screenshot or log) |
  | `failed` | Executed but did not meet expectations; re-verify after fixing |
  | `pending` | Not yet executed or confirmed; for human acceptance it awaits sign-off |
  | `unverified` | No evidence obtainable in this environment (e.g. needs cross-session observation in the host product); not a pass |
  | `approved` | Human acceptance only: a human confirmed with a date or note; never filled in by AI |
  | `na` | This change does not involve the dimension; state the reason |
- **Never self-approve human acceptance**: active packages must keep `human: pending` until explicit human sign-off with confirmation note/date (`./.lumine/cli plan check` flags `HUMAN_ACCEPTANCE_PREMATURE`).
- **Promote by content type & run structure review before archiving**: after human sign-off, promote lasting docs into the matching `docs/repowiki/` folder (`features/` for product capabilities/rules; `architecture/` for living system/engineering architecture and local trade-offs; `decisions/` for cross-module/selection ADRs & known limits, or inline in `architecture/` for small repos; `guides/` for standards/runbooks), run a RepoWiki structure review (new modules, splits, merges, renames, folder moves, `.lumine/wiki-navigation.json`—always preserving stable `id`s via `git mv`, recording the outcome in `validation/`), then run `./.lumine/cli plan archive <plan-name>`.
