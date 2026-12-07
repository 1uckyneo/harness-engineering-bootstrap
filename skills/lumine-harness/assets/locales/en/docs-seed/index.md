# Project Documentation Index

This project keeps two focused documentation directories backed by the 3-core HTML visual workbench (`./.lumine/cli wiki serve`):

- **[Project RepoWiki](<{{wiki_docs_entry}}>)** (`docs/repowiki/`): long-lived source-anchored truth covering system overview, delivered features (`features/`), architecture, domain workflows, technical decisions, and development/operations guides—complete with inline `source://path#symbol` jumps and open-by-default `lumine-html` interactive canvases.
- **Plans & Designs (`docs/plans/`)**: pre-coding human review and execution tracking space.
  - `docs/plans/<slug>/`: standard or multi-module plan package (`spec.md`, optional `specs/*.md`, optional `design/` multi-board HTML prototypes or Open Artifact canvases, `tasks.md`, and `validation/` layered acceptance records plus screenshots/evidence).
  - `docs/plans/<slug>.md`: lightweight single-file plan for smaller changes.
  - `docs/plans/archive/`: completed packages archived after promoting lasting product capabilities into `docs/repowiki/features/`.

## Essential Workbench Commands

```bash
./.lumine/cli wiki serve       # Open the 3-core HTML workbench (RepoWiki | Plans & Designs | Change Lens)
./.lumine/cli wiki lens        # Inspect which symbols and RepoWiki pages are impacted by recent edits
./.lumine/cli plan list        # List active plan packages
./.lumine/cli verify           # Run project health, RepoWiki integrity, plan checks, UI taste, and configured verification commands
```
