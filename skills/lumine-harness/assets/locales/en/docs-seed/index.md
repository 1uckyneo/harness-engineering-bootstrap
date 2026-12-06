# Project Documentation Index

This project keeps two focused documentation directories backed by the 3-core HTML visual workbench (`./.lumine/cli wiki serve`):

- **[Project Wiki](<{{wiki_docs_entry}}>)** (`docs/repo-wiki/`): long-lived source-anchored truth covering system overview, architecture, domain workflows, data models, technical decisions (ADR), and development/operations guides—complete with inline `source://path#symbol` jumps and open-by-default `lumine-html` interactive canvases.
- **Specs & Designs (`docs/specs/`)**: pre-coding human review space.
  - `docs/specs/<slug>/`: full spec package (`spec.md`, `design/` multi-board HTML prototypes or Open Artifact canvases, `plan.md`, and `validation.md` 4D acceptance matrix).
  - `docs/specs/<slug>.md`: lightweight single-file spec for smaller changes.
  - `docs/specs/archive/`: completed and archived specs.

## Essential Workbench Commands

```bash
./.lumine/cli wiki serve       # Open the 3-core HTML workbench (Repo Wiki | Specs & Designs | Change Lens)
./.lumine/cli wiki lens        # Inspect which symbols and Wiki pages are impacted by recent edits
./.lumine/cli spec list        # List active spec & design packages
./.lumine/cli verify           # Run project health, Wiki integrity, UI taste, and configured verification commands
```
