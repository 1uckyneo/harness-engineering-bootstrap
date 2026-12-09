---
name: lumine-design
description: 为涉及界面、交互或视觉体验的变更制作离线可审阅的设计预览，原生支持多页 HTML 原型、Open Artifact 画布与原位前端页面三种形态，并在 Lumine 阅读器中直接预览与从 specs/ 一键跳转。
---

# lumine-design：多形态视觉与交互设计

## 三种一等公民设计形态

不要把设计硬编码成单个 `prototype.html`。根据任务复杂度和现有前端工程条件，自由选择或组合以下三种形态，**Lumine 阅读器**（`./.lumine/cli wiki reader start` -> `方案与计划` -> `设计预览`）均原生支持：

1. **多页 / 多态离线 HTML 原型（推荐用于独立交互方案）**
   - 放置在 `docs/plans/<方案名称>/design/` 下，可包含任意多个 `.html` 文件（例如 `01-总览.html`、`02-编辑抽屉.html`、`03-空态与异常态.html`）。
   - **严格离线自包含**：所有 CSS/JS 内联书写，**禁止引用任何外部 CDN**（确保在 Lumine 阅读器严格 CSP 沙箱及无网环境下稳定渲染）。
   - 阅读器自动扫描 `design/**/*.html`，提供画板切换条、桌面 `100%` / 平板 `768px` / 手机 `390px` 响应式视口切换与全屏预览。
2. **Open Artifact 多画板画布（推荐用于多屏对比与视觉探索）**
   - 遵循 `references/open-artifact.md`，支持 Open Artifact v3 目录（`project/canvas.json` + 多个 `*.dc.html` 画板），可存放在 `docs/plans/<方案名称>/design/` 或 `.lumine/project.json` 声明的 `design.openArtifactDir`（默认 `docs/plans`）。
   - 阅读器自动解析 `canvas.json` 中的全部 `.dc.html` 画板，可用 `./.lumine/cli check design <dir>` 做结构校验。
3. **原位前端页面（推荐用于已有成熟组件库与路由的业务前端）**
   - 直接在业务前端工程内编写/调整真实页面组件与路由，并在 `specs/<模块规格名>.md` 中用 `lumine-view` `design-showcase`（`kind: in-place`）登记 `label`、`routeUrl`、`componentPath`、`states`（如 `default` / `loading` / `empty` / `error`）。
   - 阅读器将其渲染为原位预览卡片，支持一键打开本地开发路由及一键跳转查看组件源码。

## 设计质量与回写规范

- 明确覆盖正常态、空态、加载态、异常态与窄屏适配，不留占位假文案（`TODO` / `placeholder` / `待开发`）。
- 视觉与交互方案经人类审阅确认后，**必须**用相对链接把最终原型或画布路径与交互决策回写到对应的 `docs/plans/<方案名称>/specs/<模块规格名>.md`（注意从 `specs/` 向上一层，例如 `[工作台概览](../design/01-总览.html)`），在 Lumine 阅读器读规格时可点击直达互动设计舞台并一键返回原规格文档。
