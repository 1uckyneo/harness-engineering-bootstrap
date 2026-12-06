# Project Collaboration Rules

## Scope and Safety Boundaries

{{implementation_surface}}

Run code edits, verification, and Git commands inside the actual implementation repository. Harness root is identified by `.lumine/root.json`, never guessed from the nearest Git root. Preserve writable/read-only boundaries, existing uncommitted work, and recovery files; never auto-commit, push, deploy, switch branches, or rewrite Git history. Never place secrets, private paths, or customer data in public docs, logs, or screenshots. Treat `.lumine/local/` as protected local state, not disposable cache.

## Standards Entry

{{standards_entry}}

Before editing code, tests, or engineering rules, read the declared standards entry and applicable project conventions directly; search snippets do not replace reading the rule. Keep each rule in one canonical place.

## Workflow and Knowledge Entrances

- [README](README.md): project setup and usage.
- [Project Wiki](<{{wiki_entry}}>): long-lived source-anchored truth for architecture, domain flows, stack, and conventions.
- [Project Docs Index](docs/index.md): `docs/repo-wiki/` holds living project truth; `docs/specs/` holds pre-coding specs, multi-board designs, execution plans, and 4D acceptance records.
- 3-Core Visual Workbench: run `./.lumine/cli wiki serve` to open `Repo Wiki | Specs & Designs | Change Lens` (or `./.lumine/cli wiki export` for a standalone static site).

Read the matching Skill file directly when entering a workflow stage:

- Planning, Grill interviews, Domain Modeling, Specs & Plans: [lumine-plan](.agents/skills/lumine-plan/SKILL.md).
- Visual & interaction design (multi-HTML prototypes / Open Artifact boards / in-place frontend UI): [lumine-design](.agents/skills/lumine-design/SKILL.md).
- Implementation, scoped repairs, diagnosis & 4D verification: [lumine-run](.agents/skills/lumine-run/SKILL.md).
- Repo Wiki authoring, rich interactive HTML blocks, Change Lens & reader: [lumine-knowledge](.agents/skills/lumine-knowledge/SKILL.md).

## Stage Review and Objective Verification

Confirm pre-coding specs, optional design previews, and plans under `docs/specs/` with a human reviewer before major implementation (see [Stage Handoff](.agents/skills/lumine-plan/references/stage-handoff.md)). Work autonomously within a confirmed stage. Handle small scoped fixes, pure Q&A, and read-only diagnosis directly without extra ceremony.

After modifying code, run `./.lumine/cli verify` (project health, Wiki integrity, UI taste, and configured verification commands) and check `./.lumine/cli wiki lens` to see which Wiki pages are affected. Report automated checks, runtime checks, knowledge sync, and human acceptance separately.
