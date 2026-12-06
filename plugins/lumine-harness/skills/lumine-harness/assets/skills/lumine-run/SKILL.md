---
name: lumine-run
description: 按已确认方案或明确的小范围授权执行代码实施、修复、诊断与四维验收，使用客观验证命令 ./.lumine/cli verify 与变更透视 ./.lumine/cli wiki lens 确保结果可核实、知识不漂移。
---

# lumine-run：无状态实施、诊断与四维验收

## 原则：告别填表仪式，以客观证据收尾

- **零仪式感开销**：无需 `session begin`、无需创建 `.lumine/tasks/*.json` 填表、无需在回复末尾机械输出 `WORK_STATUS`。
- **仅诊断与只读分析**：明确要求排查、审阅或仅验证时，直接报告发现与证据，不擅自修改代码。
- **范围边界**：在已确认的 `docs/specs/<slug>/` 方案或明确的小范围修复授权内推进；发现超范围风险或设计冲突时先向人类说明。

## 标准执行与验收闭环

1. **按需读现状**：先查相关 `docs/repo-wiki/` 文档或直接读源码，核实符号、接口与工程规范。
2. **实施变更**：在真实目标仓内完成代码与测试修改；若涉及前端界面，同步保证视觉质量、交互状态完整与无占位文案。
3. **一键客观核检（必须执行）**：
   ```bash
   ./.lumine/cli verify
   ```
   该命令自动执行项目健康检查、Repo Wiki 链接与符号锚点校验、`docs/specs/` 校验、脏 UI 文件 `check taste` 以及 `.lumine/project.json` 配置的 `verify.commands`，并生成绑定当前工作区指纹的验证回执。
4. **变更透视与知识同步**：
   ```bash
   ./.lumine/cli wiki lens
   ```
   查看本次改动命中的变动符号（`added` / `modified` / `removed`）以及标记为 `needs-sync` 的 Repo Wiki 页面。如有架构、流程或接口变化，同步更新受影响 Wiki 页面并运行 `./.lumine/cli wiki sync`。
5. **四维验收矩阵回写（如有 `docs/specs/<slug>/`）**：
   更新 `docs/specs/<slug>/validation.md` 的四维验收表，明确区分四类证据，不混淆、不虚报：
   - **Automated（自动化测试）**：单测、类型检查、lint、build 与 `cli verify` 的真实命令结果。
   - **Runtime（运行/实机）**：实际启动服务、浏览器或宿主真实运行的观察证据（未实机验证则如实标 `pending` 或 `na`）。
   - **Knowledge（知识同步）**：受影响的 `docs/repo-wiki/` 页面是否已核实并同步。
   - **Human（人类验收）**：等待人类在工作台或真实环境中最终确认（AI 不得代人类勾为 `approved`）。
6. **归档（交付确认后）**：方案全部完成后，可执行 `./.lumine/cli spec archive <slug>` 归档至 `docs/specs/archive/`。
