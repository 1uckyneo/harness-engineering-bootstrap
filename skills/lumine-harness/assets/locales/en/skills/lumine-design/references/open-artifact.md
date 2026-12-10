# Open Artifacts Collaboration Boundaries

This reference defines only shared directory placement, Git hygiene, and plugin-free handoff rules. The canonical upstream repository is [https://github.com/openartifactsai/open-artifacts](https://github.com/openartifactsai/open-artifacts).

## 1. Shared Directory & Git Hygiene

- Store team-shared Open Artifacts projects under `docs/plans/<plan-name>/design/open-artifacts/<name>/` (existing `design/<dir>/` folders and `.lumine/project.json` `design.openArtifactDir` settings remain compatible).
- **Commit shared sources only—never machine-local state**: keep `**/.artifact.json`, `**/_agent/`, and local registration/sharing/server state ignored by Git.
- After design sign-off, record finalized interaction rules, states, and relative links in `docs/plans/<plan-name>/specs/<module-spec>.md`. Optionally export a standalone `.html` or `.png` into `design/` via Open Artifacts' own export panel when teammates without the plugin need direct visual preview in **Lumine Reader**.

## 2. Authority When Open Artifacts Is Installed

- Follow the locally installed Open Artifacts `SKILL.md` and live tool `instructions` as the sole authority for creating, adopting, editing, validating, and exporting artifacts.
- Lumine intentionally omits Open Artifacts protocol parameters and version-specific JSON/file schemas so newer Open Artifacts releases are never constrained by stale documentation.

## 3. Plugin-Free Handoff & Host Compatibility Lookup

- **Read-only implementation requires no plugin**: start from the confirmed contract in `specs/<module-spec>.md`, then list and read the actual readable text, markup, style, or exported files inside `design/open-artifacts/<name>/` without assuming legacy filenames or schema versions.
- **When live authoring/editing is requested without Open Artifacts installed**: preserve existing files, report what can be read directly, and check `https://github.com/openartifactsai/open-artifacts` latest docs for the current host's plugin or standalone Skill support. Never auto-install external plugins or record one teammate's local tool availability in shared config or RepoWiki.
