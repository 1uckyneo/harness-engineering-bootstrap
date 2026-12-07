# Project Collaboration Rules

## Scope and Safety Boundaries

{{implementation_surface}}

Run code edits, verification, and Git commands inside the actual implementation repository. Harness root is identified by `.lumine/root.json`, never guessed from the nearest Git root. Preserve writable/read-only boundaries, existing uncommitted work, and recovery files; never auto-commit, push, deploy, switch branches, or rewrite Git history. Never place secrets, private paths, or customer data in public docs, logs, or screenshots. Treat `.lumine/local/` as protected local state, not disposable cache.

## Standards Entry

{{standards_entry}}

Before editing code, tests, or engineering rules, read the declared standards entry and applicable project conventions directly; search snippets do not replace reading the rule. Keep each rule in one canonical place.

## Workflow and Knowledge Entrances

- [README](README.md): project setup and usage.
- [Project RepoWiki](<{{wiki_entry}}>): long-lived source-anchored truth for delivered features (`features/`), architecture, decisions, stack, and conventions.
- [Project Docs Index](docs/index.md): `docs/repowiki/` holds living project truth; `docs/plans/` holds pre-coding specs (`spec.md` / `specs/*.md`), multi-board designs, task checklists (`tasks.md`), and layered acceptance evidence (`validation/`).
- 3-Core Visual Workbench: run `./.lumine/cli wiki serve` to open `RepoWiki | Plans & Designs | Change Lens` (or `./.lumine/cli wiki export` for a standalone static site).

Read the matching Skill file directly when entering a workflow stage:

- Planning, Grill interviews, Domain Modeling, Specs & Tasks: [lumine-plan](.agents/skills/lumine-plan/SKILL.md).
- Visual & interaction design (multi-HTML prototypes / Open Artifact boards / in-place frontend UI): [lumine-design](.agents/skills/lumine-design/SKILL.md).
- Implementation, scoped repairs, diagnosis & layered acceptance: [lumine-run](.agents/skills/lumine-run/SKILL.md).
- RepoWiki authoring, feature promotion, Change Lens & reader: [lumine-knowledge](.agents/skills/lumine-knowledge/SKILL.md).

## Stage Review and Objective Verification

Confirm pre-coding `spec.md`, optional design previews, and `tasks.md` under `docs/plans/` with a human reviewer before major implementation (see [Stage Handoff](.agents/skills/lumine-plan/references/stage-handoff.md)). Work autonomously within a confirmed stage. Handle small scoped fixes, pure Q&A, and read-only diagnosis directly without extra ceremony.

After modifying code, run `./.lumine/cli verify` (project health, RepoWiki integrity, plan checks, UI taste, and configured verification commands) and check `./.lumine/cli wiki lens` for affected RepoWiki pages. Report automated checks, runtime checks, knowledge sync, and human acceptance separately; AI never self-approves human acceptance. After delivery sign-off, promote lasting product capabilities into `docs/repowiki/features/` and run `./.lumine/cli plan archive <slug>`.
