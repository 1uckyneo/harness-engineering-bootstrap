# Lumine Harness

English · [简体中文](README.zh-CN.md) · [![skills.sh](https://skills.sh/b/1uckyneo/lumine-harness)](https://skills.sh/1uckyneo/lumine-harness)

Lumine Harness is a **project-level engineering framework for humans and coding agents**, eliminating black-box edits, scattered specs, and lost context across sessions. Whether you run Codex, Antigravity, Trae, Qoder, OpenCode, or DeepSeek Harness, Lumine keeps living project knowledge, pre-coding specs & prototypes, task checklists, and verification evidence directly in your repository—paired with a zero-dependency local visual workbench.

**Spec (define behavior) → Optional Design (prototype & write back into Spec) → Tasks (break down implementation) → Run & Verify (build, verify & promote into RepoWiki)**

[Where files live](#where-files-live--the-4-everyday-skills) · [How a feature moves forward](#how-a-feature-moves-forward) · [3-Core Workbench](#3-core-visual-workbench) · [Getting started](#getting-started) · [Explore Lumine’s RepoWiki (in Chinese)](docs/repowiki/README.md)

## Where files live & the 4 everyday Skills

All collaboration artifacts live in just two focused directories:

```text
docs/
├── repowiki/                              # Living project truth (always synced with code)
│   ├── README.md                          # System overview & reading map
│   ├── features/                          # Delivered product features promoted from completed plans
│   ├── architecture/                      # Architecture layers, modules & data flows
│   ├── decisions/                         # Key technical decisions (ADRs)
│   └── guides/                            # Development, build, operations & collaboration guides
└── plans/                                 # Pre-coding plan packages (managed by lumine-plan)
    ├── <slug>/                            # Standard feature or large multi-module package
    │   ├── spec.md                        # Master spec (goals, rules, choices, prototype links, ACs)
    │   ├── specs/                         # [Optional for large work] per-module specs (*.md)
    │   ├── design/                        # [Optional for UI] multi-HTML prototypes or Open Artifact canvas
    │   ├── tasks.md                       # Implementation checklist (- [ ] / - [x])
    │   └── validation/                    # [Optional] README.md layered acceptance + screenshots/logs
    ├── <slug>.md                          # [Optional for small work] single-file plan
    └── archive/                           # Archived packages after promoting features to repowiki/features/
```

| Stage | Skill | Responsibility & Output |
| --- | --- | --- |
| Planning | `lumine-plan` | Grill interviews, Domain Modeling, `spec.md` / `specs/*.md`, `tasks.md` & ACs |
| UI & UX Design | `lumine-design` | Multi-HTML prototypes, Open Artifact canvases, or in-place UI in `design/`, written back to `spec.md` |
| Implementation | `lumine-run` | Execute `tasks.md`, run `./.lumine/cli verify`, record layered acceptance in `validation/` |
| Knowledge | `lumine-knowledge` | Maintain `docs/repowiki/`, promote delivered features to `features/`, run workbench & Change Lens |

## How a feature moves forward

1. **Spec.** Ask: “I want to build [feature]. Check how the project handles this today and draft `spec.md` under `docs/plans/` with open decisions, key technical choices, and observable acceptance criteria.” Large cross-module work automatically splits detailed specs under `specs/*.md` behind one master `spec.md`.
2. **Optional Design (written back to the same Spec).** When UI or interaction trade-offs matter, `lumine-design` creates multi-board HTML prototypes, Open Artifact canvases, or in-place frontend screens under `design/`. Once approved, relative prototype links and UX decisions go back into `spec.md` so reviewers can click straight into the Interactive Design Stage while reading `spec.md`.
3. **Tasks.** Confirm `tasks.md` (affected modules, `- [ ]` checklist, rollback notes, and verification commands). Inside an approved stage, the agent executes autonomously without asking about routine edits.
4. **Run & Verify (promote & archive).** After coding, run `./.lumine/cli verify` for project health, RepoWiki checks, plan checks, UI taste, and configured test commands, storing screenshots and logs in `validation/`. **AI never self-approves human acceptance.** After human sign-off, promote lasting product capabilities into `docs/repowiki/features/`, then archive the package with `./.lumine/cli plan archive <slug>`.

Small scoped fixes, pure Q&A, and read-only diagnosis start directly without creating a `docs/plans/` package. [Stage handoff guide](skills/lumine-harness/assets/locales/en/skills/lumine-plan/references/stage-handoff.md)

See a live example in this repository: [Lumine Workbench v3 archived plan](docs/plans/archive/lumine-workbench-v3/spec.md), [multi-board HTML prototypes](docs/plans/archive/lumine-workbench-v3/design/01-workbench-overview.html), [tasks checklist](docs/plans/archive/lumine-workbench-v3/tasks.md), [layered acceptance & live screenshot](docs/plans/archive/lumine-workbench-v3/validation/README.md), and the promoted feature doc in [RepoWiki features](docs/repowiki/features/三核可视化工作台与规划闭环.md) (in Chinese).

## 3-Core Visual Workbench

Run `./.lumine/cli wiki serve` to open the local workbench (or `./.lumine/cli wiki export --out dist` for a zero-server static HTML bundle):

- **RepoWiki**: clean Frontmatter + inline `source://path#symbol` code drawer + single `.lumine/wiki.lock.json` symbol-level lockfile (immune to unrelated edits in the same file), with 9-pillar blueprints (`wiki blueprint`), open-by-default `lumine-html` interactive canvases, wide split-pane diagrams + steps, swimlane `codemap`, ADR `decision` cards, and quality audits (`wiki audit`).
- **Plans & Designs**: full editorial Markdown reader (TOC, Mermaid, source drawer, sub-spec switcher) for `spec.md`, `specs/*.md`, and `tasks.md`; clicking prototype or Open Artifact canvas links inside `spec.md` jumps straight into the Interactive Design Stage (`100% / 768px / 390px` viewports, fullscreen, and a `← Return` button); the Acceptance tab surfaces the live `cli verify` receipt, pending human sign-off banner, screenshot gallery, and `.json/.log` evidence viewer.
- **Change Lens**: run `./.lumine/cli wiki lens` or switch tabs to see exactly which exported symbols and RepoWiki pages are affected by your changes. Reader assets are shared externally from the installed Skill package by default to keep target business repositories lean.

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

Review the generated Migration Proposal (boundaries, language, host adapters, backups), then approve it to apply. Once adopted, run `./.lumine/cli wiki serve` and `./.lumine/cli verify`. [Adoption & recovery guide (in Chinese)](docs/repowiki/首次采用、升级与迁移恢复.md)

## Everyday prompts, hosts & upgrades

- **Plan**: “Draft `spec.md` under `docs/plans/` for [feature] and list open rules and acceptance criteria.”
- **Design**: “Build two HTML prototypes under `design/` to compare layouts, then write the chosen links back into `spec.md`.”
- **Build & Verify**: “Implement the approved `tasks.md`, pass `./.lumine/cli verify`, and update `validation/README.md`.”
- **Understand**: “Where does a request enter and check permissions? Walk me through the code and verify RepoWiki.”

**Hosts & Upgrades**: Codex, Antigravity, Trae, Qoder, OpenCode, and DeepSeek Harness share the same project rules and 4 daily Skills; real host Hooks passively record runtime observations with no manual probe step, reporting configuration presence, static checks, and actual host operation separately. [Host compatibility & limits](docs/adapter-compatibility.md)

To upgrade an adopted project, update the global skill and ask your agent for an upgrade proposal (preserving existing knowledge, manual edits, and recovery files):

```bash
npx skills update lumine-harness -g -y
```

[Maintainer guide (in Chinese)](AGENTS.md) · [Project docs index (in Chinese)](docs/index.md) · [MIT license](LICENSE)
