---
title: Lumine Harness v3 实施计划
status: archived
---

# 实施计划

1. **Phase 1**: 升级 Wiki 内核（单一 `.lumine/wiki.lock.json`、无尾注迁移、`tabs`/`metrics`/`design-showcase`/`lumine-html`），删除 7 个旧版 CAS/合并模块。
2. **Phase 2**: 新增 `specs-manager.ts` 与 `change-lens.ts`，接入 `wiki migrate` 与 `wiki lens`。
3. **Phase 3**: 升级三核 HTML 工作台前后端（`/api/specs`、`/api/spec-preview`、`/api/lens`、`SpecsView`、`LensView`、`InlineHtmlCanvas`、宽屏左图右步分栏与 Hero 驾驶舱）。
4. **Phase 4**: 新增无状态客观门禁（`workspace-gate.ts` + `verify-runner.ts` + `workflow-cli.ts`），外置 `wiki-reader` 共享并更新 4 个双语 Skill。
5. **Phase 5–7**: 本仓自用演练、全量测试与 66 页独立沙盒基准测试，保护性提交并双推 GitHub / Gitee。
