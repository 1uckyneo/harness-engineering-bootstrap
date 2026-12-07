# Stage Handoff and Confirmation Policy

Lumine Harness follows **clear stage gates with full autonomy inside each confirmed stage**—avoiding both over-asking and unreviewed leaps.

## When Human Confirmation Is Required

1. **New features, large requirements, or architectural changes (`docs/plans/` packages)**:
   - **Spec Review**: finish `docs/plans/<slug>/spec.md` (plus `specs/*.md` for multi-module work) and invite human confirmation in the 3-core workbench (`?view=plans`).
   - **Design Review (when UI/UX changes apply)**: produce multi-board HTML prototypes, Open Artifact canvases, or in-place frontend pages under `design/`; after confirmation, write decisions and relative prototype links back into `spec.md`.
   - **Tasks Confirmation**: complete `tasks.md` (or inline tasks for single-file plans) and obtain human approval before starting `lumine-run`.
   - **Autonomous Execution Inside the Stage**: once approved, implement code, tests, `./.lumine/cli verify`, and RepoWiki sync autonomously without asking about routine coding steps.
   - **Layered Acceptance & Promotion**: record Automated, Runtime, Knowledge, and Human status in `validation/README.md` (never self-filling Human approval); after human sign-off, promote lasting capabilities into `docs/repowiki/features/` and archive to `docs/plans/archive/`.
2. **Small scoped fixes, rule maintenance, Q&A, or read-only diagnosis**:
   - Do not force a `docs/plans/` package; complete directly within the granted scope.
   - Read-only diagnosis investigates and reports findings without modifying code.

## When to Pause Immediately

- Business ambiguity that cannot be resolved from code or docs.
- Unexpected destructive scope changes, schema migrations, or external side effects (remote pushes, user-level config, production deploys).
- Repeated verification failures requiring a design trade-off rather than a straightforward fix.
