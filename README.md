# Lumine Harness

English · [简体中文](README.zh-CN.md) · [![skills.sh](https://skills.sh/b/1uckyneo/lumine-harness)](https://skills.sh/1uckyneo/lumine-harness)

Lumine Harness is a **project-level engineering framework for people working with coding agents**. Coding tools such as Codex, Antigravity, and Trae run the agent. Lumine gives it the project’s rules and keeps your decisions, work in progress, and verification results in the repository. When a feature spans several repositories or outlasts a chat, the next person or agent can pick up where you left off.

**Product Spec → Design if needed, with decisions written back to the same Spec → Exec Plan → Run**

[Follow a feature through development](#how-a-feature-moves-forward) · [Set up Lumine in my project](#getting-started) · [Explore Lumine’s Repo Wiki (in Chinese)](docs/repo-wiki/README.md)

## How a feature moves forward

1. **Product Spec.** Agree on who the feature is for, how it should behave, and what would count as success. The agent checks what the project already does and asks you to settle open product decisions.
2. **Design, when needed.** If a choice is hard to make on paper, try a prototype or explore it in the app. Review the design, then confirm the behavior and acceptance criteria written back to the same Spec. If the interaction is already settled, go straight from the approved Spec to the Exec Plan.
3. **Exec Plan.** Review the implementation approach, the parts of the project that will change, and how the agent will check the result. Approving this plan gives the agent a defined scope to implement.
4. **Run.** The agent implements the plan, records progress, and verifies the result against the agreed criteria. In a later chat, it can resume the same task from the plan and the evidence already there.

You confirm each handoff. The agent works independently within the approved stage. Verification during or after Run needs no separate sign-off. Questions and standalone diagnoses can start directly. So can a local fix that preserves the agreed behavior and needs no new product decision or coordination with other tasks. [Stage handoff guide](skills/lumine-harness/assets/locales/en/skills/lumine-plan/references/stage-handoff.md)

For a real example, inspect the archived [Lumine Workbench v3 spec package](docs/specs/archive/lumine-workbench-v3/spec.md), its [multi-board HTML interactive prototypes](docs/specs/archive/lumine-workbench-v3/design/01-workbench-overview.html), and its [4D acceptance matrix](docs/specs/archive/lumine-workbench-v3/validation.md) (in Chinese).

## Getting started

To run Lumine, use a stable release of **Node.js 22.18.0 or later**. Your application can keep its own Node version. [Using a separate Node for Lumine](docs/adapter-compatibility.md#runtime-environment)

### 1. Install the setup skill

In a terminal, choose either source for the same `lumine-harness` skill. Installing this entry point does not modify the target project.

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

### 2. Make your first request in the project

Open your coding agent at the repository root. For related repositories, such as a frontend and an API, start from their common parent directory. The parent can be outside Git. Ask your agent:

> Use lumine-harness to inspect this project, with English as the primary language. Show me which files you would create, change, or preserve and how I could recover them.

The agent will show a Migration Proposal covering the project boundaries, language, host support, existing files, and backups. Review it, then say “Apply this proposal.” The agent applies the changes you approved and preserves business rules and uncommitted work. When building the first Wiki it researches the project’s main capabilities. You can choose one area to cover first or defer the Wiki for now.

If your team uses Open Artifact for interface design, you can specify a directory during setup or upgrade. For example, ask “Keep our Open Artifact designs under `docs/design-docs/canvases/`.” The default is `docs/design-docs/artifacts/`, with a separate folder for each design. Teammates can pick up the same files from Git. [Creating and handing off a design canvas](skills/lumine-harness/assets/locales/en/skills/lumine-design/references/open-artifact.md)

### 3. Try Lumine on your own project

- **Start a feature.** “Help me write a Product Spec for [feature]. Check how the project handles it today, then show me the open decisions and acceptance criteria.” You can revise that Spec together before choosing the next step.
- **Get to know the codebase.** Once the first Wiki articles are ready, ask, “Open the Wiki and show me where to find the project’s main capabilities and the code behind them.” Follow a topic and open its sources to check the explanation.

The default Wiki directory is `docs/repo-wiki/`, and pre-coding spec & design packages live under `docs/specs/`. Run `./.lumine/cli wiki serve` to open the **3-Core HTML Visual Workbench** (`Repo Wiki | Specs & Designs | Change Lens`), or `./.lumine/cli wiki export --out <dir>` to export a zero-server offline static site:
- **Repo Wiki**: clean Frontmatter + inline `source://path#symbol` anchors + a single symbol-level lockfile (`.lumine/wiki.lock.json`, immune to unrelated edits in the same file), grounded in **9 adaptive knowledge pillars** (`wiki blueprint`), open-by-default `lumine-html` interactive canvases, wide split-pane diagrams + steps, swimlane `codemap`, ADR `decision`, `tabs`, `metrics`, `design-showcase`, and dual-level quality audits (`wiki audit`).
- **Specs & Designs**: review `docs/specs/` packages visually before coding with native support for **multi-HTML prototypes**, **Open Artifact multi-artboard canvases**, **in-place frontend UI cards**, and a **4D acceptance matrix** (Automated / Runtime / Knowledge / Human).
- **Change Lens & Stateless Verification**: inspect symbol-level diffs and impacted Wiki pages via `./.lumine/cli wiki lens`, and run `./.lumine/cli verify` for objective verification without `.lumine/tasks/*.json` form-filling or mandatory `WORK_STATUS` lines. Reader assets are shared externally from the installed Skill package by default to keep target business repositories lean. See the [adoption and recovery guide (in Chinese)](docs/repo-wiki/首次采用、升级与迁移恢复.md).

## Everyday development

Tell your agent the outcome you want. Each of these requests works on its own.

- **Shape a requirement.** “Write up the use cases and acceptance criteria. Show me which decisions you still need from me.”

  `lumine-plan` develops product proposals and technical plans. When an important rule is ambiguous, the agent asks about it and carries your answer into the same document.

- **Make a design choice.** “Compare two layouts using our actual content so I can try finding the same item in each.”

  `lumine-design` can build a screen in the app with its real components and mock data that you can keep developing. You can also use standalone HTML, images, or an existing design. For an Open Artifact canvas, teammates with the plugin can keep editing the original. Others can implement from the Spec and the native artboards in Git. Decisions that change product behavior go back into the same Spec.

- **Build or resume a feature.** “Continue with the approved plan. Check where we left off and show me how you verified the result.”

  `lumine-run` recovers progress, implements the work, and verifies the outcome. You can also ask for diagnosis or verification alone.

- **Understand an existing project.** “Where does a request enter, and where are permissions checked? Walk me through the code.”

  `lumine-knowledge` can trace an implementation, verify a source, or update the Wiki with what you learned.

## Find the project’s knowledge, progress, and evidence

- **To start a development task**, read the root `AGENTS.md`. It sets the project’s ground rules, including scope and which rules take precedence. It also points you and the agent to the full standards and skills for the task, such as the security guide when changing permissions.
- **To understand how the project works today**, open the relevant topic in the Repo Wiki and follow its sources to the implementation.
- **To check a goal or resume work**, read the agreed rules and acceptance criteria in the Product Spec, then the implementation decisions, progress, and next steps in the Exec Plan. The same task can carry a requirement through later revisions.
- **To see what was verified**, consult Validation for the actions taken, observed results, and limits. These records distinguish automated tests, observed behavior, and user acceptance. [Project records guide (in Chinese)](docs/index.md)

To see what a source-backed article looks like, read [Which pages need a second look when code changes? (in Chinese)](docs/repo-wiki/变化如何定位知识影响.md). In the repository you can follow the example from a changed file to the affected pages. In the local reader you can also change the links between example pages and see which ones need review.

When code changes, the agent uses source references and related topics to find affected explanations. It then checks which articles, diagrams, or navigation entries need editing. “Pull the changes and tell me which Wiki pages need attention” asks for findings. “Pull and update the affected Wiki pages” also authorizes editing. A plain pull only synchronizes code. [Knowledge maintenance and recovery](skills/lumine-harness/assets/locales/en/skills/lumine-knowledge/references/maintenance.md)

## Hosts, upgrades, and maintenance

**Choose your coding agent.** Hosts such as Codex, Antigravity, and Trae share the project rules and the four everyday skills. They differ in how they discover skills, load hooks, and continue work. Lumine reports configuration presence, static checks, and actual host operation separately. Codex users may also use the Plugin in this repository as an alternative to installing the skill directly. For setup steps, checks, and verification limits, see [Host integrations](docs/adapter-compatibility.md).

If your project uses an older Node, set `LUMINE_NODE` to the absolute path of a supported executable in the environment that launches the CLI or desktop host. Each uses the Node on its own `PATH` by default. Building Lumine from source also requires a Node version that satisfies the pinned pnpm and development dependencies.

**Upgrade an existing project.** If you installed through skills.sh, update the global entry in a terminal:

```bash
npx skills update lumine-harness -g -y
```

For a manual clone, fast-forward from its configured remote. Then return to your project and ask, “Use the updated Lumine to inspect this project and show me the upgrade proposal.” The project upgrades when you approve the proposal. Existing knowledge, manual edits, and recovery records are preserved. Git commits, pushes, and releases require their own authorization. [Migration and recovery (in Chinese)](docs/repo-wiki/首次采用、升级与迁移恢复.md)

[Maintainer guide (in Chinese)](AGENTS.md) · [MIT license](LICENSE)
