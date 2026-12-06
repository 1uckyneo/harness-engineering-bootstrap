---
name: lumine-plan
description: 规划产品或技术方案，在开工前完成 Grill 澄清、领域建模、Spec 编写、技术选型与实施方案确认，输出对人类友好的 docs/specs/ 方案包与四维验收标准。
---

# lumine-plan：开工前方案与计划

## 定位与原则

`lumine-plan` 负责在动手写代码前把需求、边界、关键技术选型和验收标准讲清楚，让人类能在三核工作台（`./.lumine/cli wiki serve` -> `方案与设计`）直观审阅并拍板。

- **解除“Spec 禁止写技术选型”的教条**：当关键技术选型（协议、数据存储、核心库、状态模型）直接影响架构成本与长期维护时，可以直接写在 `spec.md` 的「关键技术选型（ADR）」或 `lumine-view` `decision` 卡片中，不必强行拆到另一份文件。
- **按规模选形态**：
  - 完整功能/架构变更：创建目录包 `docs/specs/<slug>/`（`spec.md`、`design/`、`plan.md`、`validation.md`）。可通过 `./.lumine/cli spec new <slug> --title "..."` 初始化。
  - 小改动/单点需求：单文件 `docs/specs/<slug>.md`（`./.lumine/cli spec new <slug> --single`），把目标、技术点与 AC 写在一起即可。
  - 明确的小范围局部修复或纯问答：直接执行，不强制走完整规划流程。

## 工作流程

1. **澄清与建模（按需）**：需求存在歧义或复杂领域概念时，参考 `references/grill.md` 与 `vendor/` 方法模块，通过聚焦提问对齐边界、核心实体、状态流转与不变量。
2. **编写对人友好的 Spec（`spec.md`）**：
   - 使用清晰的 YAML Frontmatter（`title`, `status: spec-review`, `summary`）。
   - 用 Mermaid 流程图/时序图、表格、`lumine-view`（`decision` / `comparison` / `callout`）呈现结构与取舍，而不是平铺大段文字。
   - 定义可追溯的验收标准（`### AC-01: ...`、`### AC-02: ...`），明确每条 AC 需要的四维验证（自动化测试、运行/实机、知识同步、人类验收）。
3. **衔接设计（按需）**：涉及页面布局、复杂交互或视觉改版时，转交 `lumine-design` 在 `docs/specs/<slug>/design/` 生成多板 HTML 原型、Open Artifact 画布或原位前端页面，并将确认结论回写同一 Spec。
4. **实施方案（`plan.md` 或内联在 `spec.md`）**：列出改动模块、实现顺序、风险回退与验证命令；小改动可直接写在 `spec.md` 内。
5. **阶段把关**：按 `references/stage-handoff.md`，开工前将具体方案包与工作台入口呈现给人类审阅确认；确认后再进入 `lumine-run`。

## 常用命令

```bash
./.lumine/cli spec list
./.lumine/cli spec new <slug> --title "方案标题"
./.lumine/cli spec check
./.lumine/cli wiki serve
```
