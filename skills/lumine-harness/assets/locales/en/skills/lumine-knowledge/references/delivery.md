# Adoption Delivery & Layered Acceptance

Use this guide when adopting or upgrading Lumine Harness in a project; installer completion alone does not equal project content delivery.

## Default Adoption Deliverables

- **Project Collaboration Guide**: how to propose goals, use the 4 daily Skills, review `docs/plans/` specs and prototypes in the workbench, confirm stages, and interpret verification evidence.
- **Operations & Services Guide**: real build, test, run, and workbench commands for this repository (reusing or extending `services.md`; omit inapplicable services).
- **Clear Document Roles**: keep root `AGENTS.md` lean with scope constraints, standards entry, and task routes; `docs/repowiki/` holds living truth and delivered features (`features/`); `docs/plans/` holds pre-coding plan packages (`spec.md`, `specs/*.md`, `design/`, `tasks.md`, `validation/`).
- **Rule Reconciliation**: audit existing project rules during upgrade/migration, preserve unique policies and fix active links before retiring legacy files.
- **Core Capability Coverage**: author pillar pages around real mechanisms, edge cases, and source anchors (`source://path#symbol`), not page counts.

## Layered Acceptance

1. **Installation & Health**: distribution, root resolution, config, recovery records, and selected adapter setup pass `./.lumine/cli verify`.
2. **Content & Navigation**: pages are navigable in the 3-core workbench (`RepoWiki | Plans & Designs | Change Lens`) with consistent roles and source anchors.
3. **Live Usage & Host Evidence**: cold-start Agents route correctly from root `AGENTS.md`, reader search/navigation/diagrams/source drawers work, and host Hook evidence reflects passive real observations (clearly marking anything unverified).
4. **Human Acceptance**: human reviewer inspects and signs off; AI never self-approves human acceptance.
