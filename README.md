# Lumine Harness

English · [简体中文](README.zh-CN.md) · [![skills.sh](https://skills.sh/b/1uckyneo/lumine-harness)](https://skills.sh/1uckyneo/lumine-harness)

Lumine Harness helps you and a coding agent work from the same project records. Explore an unfamiliar codebase through a Wiki that links explanations to source, or hand a feature to an agent. When you open a new chat, you can both see what you agreed to build, where work stopped, and what has been verified.

**[Explore Lumine’s own Repo Wiki (in Chinese)](docs/repo-wiki/README.md)** · **[Set up Lumine in my project](#getting-started)**

For a sample, read [Which pages need a second look when code changes? (in Chinese)](docs/repo-wiki/变化如何定位知识影响.md). It follows one changed file to the explanations that might need updating. You can read the article in the repository. In the local reader, change which example pages link to one another and see how the result changes.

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

### 3. Explore the result

Once the first articles are ready, try “Open this project’s Wiki and show me where to find its main capabilities and the code behind them.” Follow a topic from the home page and open its sources to check the explanation. You can return to the same article in a later session.

The default Wiki directory is `docs/repo-wiki/`. You can read existing articles directly in the repository. The local reader also offers search, linked diagrams and steps, inline source, and a wide view for code. It uses local Node and bundled assets, so reading requires no separate frontend install or model connection. See the [adoption and recovery guide (in Chinese)](docs/repo-wiki/首次采用、升级与迁移恢复.md).

## Everyday development

Tell your agent the outcome you want. Each of these requests works on its own.

- **Understand an existing project.** “Where does a request enter, and where are permissions checked? Walk me through the code.”

  `lumine-knowledge` can trace an implementation, verify a source, or update the Wiki with what you learned.

- **Shape a requirement.** “Write up the use cases and acceptance criteria. Show me which decisions you still need from me.”

  `lumine-plan` develops product proposals and technical plans. When an important rule is ambiguous, the agent asks about it and carries your answer into the same document.

- **Make a design choice.** “Compare two layouts using our actual content so I can try finding the same item in each.”

  `lumine-design` can explore a design in the app, in a separate prototype, or with a visual study. Decisions that change product behavior go back into the proposal.

- **Build or resume a feature.** “Continue with the approved plan. Check where we left off and show me how you verified the result.”

  `lumine-run` recovers progress, implements the work, and verifies the outcome. You can also ask for diagnosis or verification alone.

For a full feature, review the product proposal (Product Spec), explore a design if needed and confirm the updated proposal, then approve the technical plan (Exec Plan) for implementation and verification (Run). Each handoff approves a concrete result. Work within an already confirmed scope can continue. Questions, standalone diagnoses, and clearly scoped repairs can be handled directly. [Stage handoff guide](skills/lumine-harness/assets/locales/en/skills/lumine-plan/references/stage-handoff.md)

## Find the project’s knowledge, progress, and evidence

- **To understand a feature or find a standard**, start at the Repo Wiki home page. The project’s `AGENTS.md` identifies the applicable standards and their priority so the agent can read the relevant rules in full.
- **To check a goal or resume work**, read the agreed rules and acceptance criteria in the Product Spec, then the implementation decisions, progress, and next steps in the Exec Plan. The same task can carry a requirement through later revisions.
- **To see what was verified**, consult Validation for the actions taken, observed results, and limits. These records distinguish automated tests, observed behavior, and user acceptance. [Project records guide (in Chinese)](docs/index.md)

When code changes, the agent uses source references and related topics to find affected explanations. It then checks which articles, diagrams, or navigation entries need editing. “Pull the changes and tell me which Wiki pages need attention” asks for findings. “Pull and update the affected Wiki pages” also authorizes editing. A plain pull only synchronizes code. [Knowledge maintenance and recovery](skills/lumine-harness/assets/locales/en/skills/lumine-knowledge/references/maintenance.md)

## Hosts, upgrades, and maintenance

**Choose your coding agent.** Hosts such as Codex and Trae share the project rules and the four everyday skills. They differ in how they discover skills, load hooks, and continue work. Lumine reports configuration presence, static checks, and actual host operation separately. Codex users may also use the Plugin in this repository as an alternative to installing the skill directly. For setup steps, checks, and verification limits, see [Host integrations](docs/adapter-compatibility.md).

If your project uses an older Node, set `LUMINE_NODE` to the absolute path of a supported executable in the environment that launches the CLI or desktop host. Each uses the Node on its own `PATH` by default. Building Lumine from source also requires a Node version that satisfies the pinned pnpm and development dependencies.

**Upgrade an existing project.** If you installed through skills.sh, update the global entry in a terminal:

```bash
npx skills update lumine-harness -g -y
```

For a manual clone, fast-forward from its configured remote. Then return to your project and ask, “Use the updated Lumine to inspect this project and show me the upgrade proposal.” The project upgrades when you approve the proposal. Existing knowledge, manual edits, and recovery records are preserved. Git commits, pushes, and releases require their own authorization. [Migration and recovery (in Chinese)](docs/repo-wiki/首次采用、升级与迁移恢复.md)

[Maintainer guide (in Chinese)](AGENTS.md) · [MIT license](LICENSE)
