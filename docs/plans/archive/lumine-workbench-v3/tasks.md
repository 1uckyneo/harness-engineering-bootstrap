---
id: lumine-workbench-v3-tasks
title: Lumine Harness v3 实施任务清单
status: archived
---

# 实施任务清单

## 任务完成情况

- [x] Phase 1：升级 RepoWiki 内核（单一 `.lumine/wiki.lock.json`、无尾注迁移、`tabs`/`metrics`/`design-showcase`/`lumine-html`），删除 7 个旧版 CAS/合并模块。
- [x] Phase 2：实现 `plans-manager.ts` 与 `change-lens.ts`，接入 `wiki migrate`、`wiki lens` 与 `plan` CLI。
- [x] Phase 3：升级三核 HTML 工作台前后端（`/api/plans`、`/api/plan-preview`、`/api/plan-asset`、`/api/lens`、`PlansView`、`LensView`、`InlineHtmlCanvas`、宽屏左图右步分栏与 Hero 驾驶舱）。
- [x] Phase 4：落地无状态客观门禁（`workspace-gate.ts` + `verify-runner.ts` + `workflow-cli.ts`），外置 `wiki-reader` 共享并统一 4 个双语 Skill。
- [x] Phase 5：本仓自用演练、全量测试、66 页独立沙盒基准测试，将长期功能升格进 `docs/repowiki/features/` 并整包归档。
