# Stage Handoff & Confirmation Principles

Lumine Harness separates **explicit human sign-off at stage boundaries** from **autonomous execution inside an approved stage**.

## When Human Confirmation Is Required

1. **New features, multi-module work, or architectural changes (`docs/plans/<plan-name>/`)**:
   - **Specs Review (`specs/`)**: Author `specs/README.md` and `specs/<module-spec>.md`, then invite human review in **Lumine Reader** (`./.lumine/cli wiki reader start` -> `?view=plans`) to confirm goals, business rules, key technical choices, and ACs.
   - **Design Review (UI/UX changes only)**: Create offline multi-board HTML prototypes, Open Artifact canvases, or in-place UI under `design/`, then write finalized `../design/...` links and interaction decisions back into `specs/<module-spec>.md`.
   - **Tasks Confirmation (`tasks/`)**: Complete `tasks/README.md` and phased `tasks/<task-name>.md` file-level blueprints (or single-file `docs/plans/<plan-name>.md` for tiny work) and obtain explicit human confirmation before starting `lumine-run`.
   - **Autonomous Execution Inside Stage**: Once confirmed, implement code, tests, `./.lumine/cli verify`, and RepoWiki sync autonomously without asking about routine edits.
   - **Layered Acceptance, Promote & Archive**: Record Automated, Runtime, Knowledge, and Human layers separately in `validation/README.md` (AI never self-approves human acceptance). After human sign-off, promote lasting product capabilities into `docs/repowiki/features/` and run `./.lumine/cli plan archive <plan-name>`.
2. **Scoped fixes, rule maintenance, Q&A, or read-only diagnosis**:
   - Execute directly within authorization without forcing a `docs/plans/` package.
   - Read-only diagnosis never edits code.

## When to Pause and Escalate Immediately

- Unresolvable product or business ambiguity that cannot be derived from code or docs.
- Unexpected destructive changes, schema migrations, or external side effects outside the approved scope.
- Repeated verification failures pointing to a design trade-off rather than a clear implementation bug.
