---
name: lumine-harness
description: Adopt, migrate, or upgrade Lumine Harness in a single- or multi-repository project; initialize project workflow, language, shared Skills, knowledge, and host adapters. 用于项目首次采用、迁移与升级，不代替日常规划或实施。
---

# Lumine Harness

Lumine Harness helps people and Agents understand a project, preserve boundaries, resume work, and verify delivery. Lumine 中文写作“[卢米安](https://www.zhihu.com/people/thrulife2gether)”。

## Choose the project language / 选择项目语言

Use explicit user choice first, then existing project locale. For a new conversational setup, offer `zh-CN` or `en` if no choice is established; non-interactive setup defaults to `en` and states this in its proposal. Resolve language before selecting assets or calculating proposal hashes. Applying a proposal does not choose language again.

优先采用用户明确选择，其次已有项目语言。新项目未有选择时提供 `zh-CN`／`en`；非交互默认英文并在提案中说明。语言必须在选取资产与计算提案指纹前确定，应用时不重新选择。

- **English:** read [Adoption and upgrades](references/en/adoption.md).
- **简体中文：**读取[采用与升级](references/adoption.md)。

For a new project, adoption, or upgrade, carry the team's chosen Open Artifact design directory into the proposal. Keep the saved choice on later upgrades. A project can use the design skill with or without the plugin.

新建项目、接入或升级已有仓库时，将团队指定的 Open Artifact 设计目录写入提案，后续升级沿用已保存的选择。团队成员可以用同一份设计 Skill 接手，无需统一安装画布插件。

Read only the language-specific references needed for the task. Inspect the actual target; do not copy an unrelated project's workflow. For installation and maintenance, reuse authorization for the same concrete scope; it does not bypass the product-stage confirmations installed in the project. Preserve project edits and constraints. Creating a proposal is not authorization to change external systems or publish.

按当前语言读取所需参考，检查实际目标，不从其他业务工程复制规则。安装维护可沿用同一具体范围的授权，但不能据此跳过项目产品流程中的阶段确认；保留项目修改和约束。提案不产生外部系统操作或发布授权。

Everyday project work uses the installed `lumine-plan`, `lumine-run`, `lumine-knowledge`, and `lumine-design` Skills. Checks are Runtime tools. This entry owns initialization and maintenance, not another mandatory daily phase.

日常工作使用项目内四个 Skill：`lumine-plan`、`lumine-run`、`lumine-knowledge`、`lumine-design`。检查由 Runtime 提供，本入口只负责初始化与维护。

Install the [stage handoff guidance](assets/locales/en/skills/lumine-plan/references/stage-handoff.md): Spec (`docs/plans/<slug>/spec.md`), optional Design written back into the same Spec, Tasks (`tasks.md`), then Run & Verify (promoting lasting capabilities into `docs/repowiki/features/` before archiving). The Agent assesses readiness and selects Skills; the user confirms each stage handoff. Verification during or after Run needs no separate confirmation. Adoption and upgrades must reconcile conflicting active project guidance while preserving valid project constraints and historical evidence.

安装[阶段交接指导](assets/skills/lumine-plan/references/stage-handoff.md)：先规格 `spec.md`，按需设计并回写同一份 `spec.md`，再任务清单 `tasks.md`，随后进入 Run 与分层验收（交付后将长期产品功能升格进 `docs/repowiki/features/` 再归档）。Agent 判断就绪程度并选择 Skill，各阶段交接由人确认；Run 中或之后的验证不另设确认。采用或升级时对齐项目活跃指引中的冲突规则，保留有效项目约束和历史证据。

After first adoption, continue with `lumine-knowledge` for project-specific collaboration guides and major-module RepoWiki pages under `docs/repowiki/` (zero trailing JSON, single `.lumine/wiki.lock.json`, inline `source://path#symbol` links, and open-by-default `lumine-html` interactive canvases). Reader assets are shared externally from this Skill package by default (`--bundle-reader` opts into copying them). Report installation, automated checks (`./.lumine/cli verify`), runtime verification, and human acceptance separately.

首次采用后接续 `lumine-knowledge`，在 `docs/repowiki/` 下交付零尾注、符号锚定的核心模块 RepoWiki（单一 `.lumine/wiki.lock.json` 与默认展开 `lumine-html` 画布）。阅读器静态资源默认从本 Skill 包外置共享（需独立携带时可传 `--bundle-reader`），不向业务仓复制冗余模板。收尾按安装、自动化核检（`./.lumine/cli verify`）、运行验证与人工验收分层报告。

Guide readers from a project overview to its actual features or capabilities. Initial adoption sets the editorial direction; everyday Knowledge maintains explanations, diagrams, navigation, and evidence as the project changes. Activate editorial navigation through the explicit versioned migration before applying editorial updates.

首次采用按真实功能或核心能力建立读者路径。接入之后由 Knowledge 持续维护正文、图示、导航和证据。先通过显式迁移启用编排版本，再应用编排变更。

First-time knowledge planning uses project responsibilities, implicit constraints and real collaboration paths rather than copying directory trees or a user-provided menu list. Provide representative explanations and maintainable source relationships; subsequent `lumine-knowledge` work uses the same context and impact tools without restarting adoption.

首次规划依据项目职责、隐含约束与真实协作路径，不直接复制目录树或用户举例的菜单。先做好代表性解释与可维护的来源关系；日常 `lumine-knowledge` 复用上下文和影响工具，不重跑接入。
