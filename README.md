# Lumine Harness

English | [简体中文](README.zh-CN.md) | **v3.3.0** | [![skills.sh](https://skills.sh/b/1uckyneo/lumine-harness)](https://skills.sh/1uckyneo/lumine-harness)

Lumine Harness is a **project-level engineering framework for humans and coding agents**, eliminating black-box edits, scattered specs, and lost context across sessions. Whether you run Codex, Antigravity, Trae, Qoder, OpenCode, or DeepSeek Harness, Lumine keeps 100% pure-Markdown project truth, pre-coding specs & prototypes, phased task blueprints, and verification evidence directly in your repository—paired with the zero-dependency offline **Lumine Reader**.

**Specs (define behavior) → Optional Design (prototype & write back into Specs) → Tasks (phased file-level blueprints) → Run & Verify (build, verify & promote into RepoWiki)**

[Where files live](#where-files-live--the-4-everyday-skills) | [How a feature moves forward](#how-a-feature-moves-forward) | [Lumine Reader](#lumine-reader) | [Getting started](#getting-started) | [Explore Lumine’s RepoWiki (in Chinese)](docs/repowiki/README.md)

## Where files live & the 4 everyday Skills

All collaboration artifacts live in just two focused directories:

```text
docs/
├── repowiki/                              # 100% pure-Markdown living truth (always synced with code)
│   ├── README.md                          # System overview, context diagram & reading map
│   ├── features/                          # Delivered product features promoted from completed plans
│   ├── architecture/                      # Architecture layers, modules & data flows
│   ├── decisions/                         # Key technical decisions (ADRs)
│   └── guides/                            # Development, build, operations & collaboration guides
└── plans/                                 # Pre-coding plan packages (managed by lumine-plan)
    ├── <plan-name>/                       # Unified 4-folder package (single-feature or multi-module)
    │   ├── specs/                         # Thin README.md overview + <module-spec>.md & ACs
    │   ├── design/                        # [Optional for UI] offline HTML prototypes or design/open-artifacts/<name>/
    │   ├── tasks/                         # Thin README.md batch index + phased <task-name>.md blueprints
    │   └── validation/                    # [Optional] README.md layered acceptance + screenshots/logs
    ├── <plan-name>.md                     # [Optional for tiny work] lightweight single-file plan
    └── archive/                           # Archived packages after promoting features to repowiki/features/
```

| Stage | Skill | Responsibility & Output |
| --- | --- | --- |
| Planning | `lumine-plan` | Grill interviews, Domain Modeling, `specs/`, phased `tasks/<task-name>.md` blueprints & ACs |
| UI & UX Design | `lumine-design` | Offline multi-HTML prototypes, [Open Artifacts](https://github.com/openartifactsai/open-artifacts) folders, or in-place UI in `design/`, written back to `specs/` |
| Implementation | `lumine-run` | Execute `tasks/`, run `./.lumine/cli verify`, record layered acceptance in `validation/` |
| Knowledge & Reader | `lumine-knowledge` | Maintain `docs/repowiki/`, promote delivered features to `features/`, run Change Lens & **Lumine Reader** |
| Local Services (opt-in) | `dev-servers` | Tailored per-project dev-server lifecycle Skill offered during adoption when local services are detected |

## How a feature moves forward

1. **Specs.** Ask: “I want to build [feature]. Check how the project handles this today and create a plan package under `docs/plans/` with `specs/` covering open decisions, key technical choices, and observable acceptance criteria.” Both single-feature and multi-module work share the same `specs/README.md` + `specs/<module-spec>.md` layout so growing scope never forces folder restructuring.
2. **Optional Design (written back to Specs).** When UI or interaction trade-offs matter, `lumine-design` creates offline multi-board HTML prototypes, [Open Artifacts](https://github.com/openartifactsai/open-artifacts) folders (`design/open-artifacts/<name>/`, zero hard dependency—teammates without the plugin read `specs/` and folder files directly), or in-place frontend screens under `design/`. Once approved, relative `../design/...` links and UX decisions go back into `specs/` so reviewers can jump straight into design previews or source files inside **Lumine Reader** and return to the exact doc.
3. **Tasks.** Confirm `tasks/README.md` and phased `tasks/<task-name>.md` blueprints (pure Markdown 5-color GFM Alerts, `[NEW]` / `[MODIFY]` / `[DELETE]` file-level edits, `- [ ]` checklists, and verification plans). Inside an approved stage, the agent executes autonomously without asking about routine edits.
4. **Run & Verify (promote & archive).** After coding, run `./.lumine/cli verify` for project health, RepoWiki checks, plan checks, UI taste, and configured test commands, storing screenshots and logs in `validation/`. **AI never self-approves human acceptance.** After human sign-off, promote lasting product capabilities into `docs/repowiki/features/`, then archive the package with `./.lumine/cli plan archive <plan-name>`.

Small scoped fixes, pure Q&A, and read-only diagnosis start directly without creating a `docs/plans/` package. [Stage handoff guide](skills/lumine-harness/assets/skills/lumine-plan/references/stage-handoff.md)

See a live example in this repository: [Lumine v3 archived plan overview](docs/plans/archive/lumine-workbench-v3/specs/README.md), [multi-board HTML prototypes](docs/plans/archive/lumine-workbench-v3/design/01-workbench-overview.html), [task blueprint](docs/plans/archive/lumine-workbench-v3/tasks/01-阅读器与减重任务.md), [layered acceptance & live screenshot](docs/plans/archive/lumine-workbench-v3/validation/README.md), and the promoted feature doc in [RepoWiki features](docs/repowiki/features/Lumine阅读器与规划闭环.md) (in Chinese).

## Lumine Reader

Run `./.lumine/cli wiki reader start` to launch **Lumine Reader** cleanly in the background (`status | restart | stop`, foreground `./.lumine/cli wiki serve`, or static `./.lumine/cli wiki export --out dist`):

- **RepoWiki**: 100% pure-Markdown pages + inline `source://path#symbol` code drawer + single `.lumine/wiki.lock.json` symbol-level lockfile (optional navigation externalized to `.lumine/wiki-navigation.json`), permanently bundled with an offline **ELK orthogonal bus diagram engine**, open-by-default `lumine-html` interactive canvases (with built-in offline `LUMINE_CANVAS_UI_CSS` tokens), wide split-pane diagrams + steps, swimlane `codemap`, ADR `decision` cards, and quality audits (`wiki audit`).
- **Plans & Tasks**: multi-document switchers for `specs/`, `tasks/` (with per-file progress badges and aggregated progress bar), and `validation/`, native 5-color GFM Alerts and `[NEW]/[MODIFY]/[DELETE]` badges; clicking `../design/...` links opens the Interactive Design Stage (`100% / 768px / 390px` viewports, fullscreen, and `← Return`); the Acceptance tab surfaces the live `cli verify` receipt, pending human sign-off banner, screenshot gallery, and `.json/.log` evidence viewer.
- **Change Lens**: run `./.lumine/cli wiki lens` or switch tabs to inspect uncommitted edits, the last `git pull` (`ORIG_HEAD..HEAD`), or the last 1 / 5 Git commits—plus global `.lumine/wiki.lock.json` baseline drift so manual non-agent pushes never hide. Reader assets are shared externally from the installed Skill package by default to keep target repositories lean.

## Getting started

Lumine requires a stable release of **Node.js 22.18.0 or later**. Your application can keep its own Node version by setting `LUMINE_NODE` to a supported Node executable path. [Runtime & host compatibility](docs/adapter-compatibility.md#runtime-environment)

### 1. Install the setup skill

Choose either source in your terminal to install the same `lumine-harness` skill (this does not touch your project):

**GitHub / skills.sh**

```bash
npx skills add 1uckyneo/lumine-harness -g
```

**Gitee / skills.sh**

```bash
npx skills add https://gitee.com/thrulife2gether/lumine-harness.git -g
```

<details>
<summary>Set up from a manual clone</summary>

Choose one command, then ask your agent to read `skills/lumine-harness/SKILL.md` in the clone.

**GitHub**

```bash
git clone https://github.com/1uckyneo/lumine-harness.git
```

**Gitee**

```bash
git clone https://gitee.com/thrulife2gether/lumine-harness.git
```

</details>

### 2. Inspect and adopt in your project

Open your coding agent at the repository root (or the common parent directory covering multiple related repositories; the parent need not be a Git repo) and ask:

> Use lumine-harness to inspect this project, with English as the primary language. Show me which files you would create, change, or preserve and how I could recover them.

Review the generated Migration Proposal (boundaries, language, host adapters, backups, plus opt-in suggestions for `verify.commands` and a project-tailored `dev-servers` Skill when local dev services are detected), then approve it to apply. Once adopted, run `./.lumine/cli wiki reader start` and `./.lumine/cli verify`. [Adoption & recovery guide (in Chinese)](docs/repowiki/architecture/首次采用、升级与迁移恢复.md)

## Everyday prompts, hosts & upgrades

- **Plan**: “Create a plan package under `docs/plans/` for [feature] and draft `specs/` with open rules and acceptance criteria.”
- **Design**: “Build two offline HTML prototypes under `design/` to compare layouts, then write the chosen `../design/...` links back into `specs/`.”
- **Build & Verify**: “Implement the approved `tasks/` blueprints, pass `./.lumine/cli verify`, and update `validation/README.md`.”
- **Reader lifecycle**: “Start / restart / stop **Lumine Reader**.” (Explicitly brand-namespaced so generic domain terms like “knowledge base” in education or learning apps are never hijacked.)

**Hosts & Upgrades**: Codex, Antigravity, Trae, Qoder, OpenCode, and DeepSeek Harness share the same project rules and 4 daily Skills; real host Hooks passively record runtime observations with no manual probe step, reporting configuration presence, static checks, and actual host operation separately. [Host compatibility & limits](docs/adapter-compatibility.md)

To upgrade an adopted project, update the global skill and ask your agent for an upgrade proposal (preserving existing knowledge, manual edits, and recovery files):

```bash
npx skills update lumine-harness -g -y
```

[Maintainer guide (in Chinese)](AGENTS.md) | [Project docs index (in Chinese)](docs/index.md) | [Anti-bloat design charter (in Chinese)](docs/repowiki/guides/架构演进教训与反膨胀设计宪章.md) | [MIT license](LICENSE)
