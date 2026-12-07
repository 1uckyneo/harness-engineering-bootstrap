---
name: lumine-run
description: 按已确认方案或明确的小范围授权执行代码实施、修复、诊断与分层验收，使用客观验证命令 ./.lumine/cli verify 与变更透视 ./.lumine/cli wiki lens 确保结果可核实、知识不漂移。
---

# lumine-run：无状态实施、诊断与分层验收

## 核心原则

- **客观实证优先**：不再使用任何人工仪式状态行；Hook 门禁直接依据真实的工作区改动与 `./.lumine/cli verify` 验证回执判断是否可以结束。
- **范围边界**：在已确认的 `docs/plans/<slug>/` 方案与 `tasks.md` 或明确的小范围修复授权内推进；发现超范围风险或设计冲突时先向人类说明。
- **只读诊断绝不改代码**：当用户仅要求排查、分析、审计或问答时，保持工作区干净，直接给出基于源码与日志的结论。

## 标准实施步骤

1. **按需读现状**：先查相关 `docs/repowiki/` 文档或直接读源码，核实符号、接口与工程规范。
2. **自主实现与任务同步**：按已确认 `tasks.md` 的 `- [ ]` 复选框推进代码与自动化测试，完成后及时勾选 `- [x]`；前端界面改动注意执行真实运行检查并避免任何占位文案。
3. **运行一键客观验收**：
   ```bash
   ./.lumine/cli verify
   ```
   该命令自动执行项目健康检查、RepoWiki 链接与符号锚点校验、`docs/plans/` 方案包检查（含人工验收防越权检查）、脏 UI 文件 `check taste` 以及 `.lumine/project.json` 配置的 `verify.commands`，并生成绑定当前工作区指纹的验证回执（`.lumine/local/verify-receipt.json`）。
4. **变更透视与知识同步**：
   ```bash
   ./.lumine/cli wiki lens --range working
   ```
   查看本次改动命中的源码符号与受影响的 `docs/repowiki/` 页面，及时更新过时叙述后运行 `./.lumine/cli wiki sync --all` 刷新 `.lumine/wiki.lock.json`（单文件指纹基线），再重跑 `./.lumine/cli verify`。
5. **分层验收回写（如有 `docs/plans/<slug>/`）**：
   在 `docs/plans/<slug>/validation/README.md` 记录分层验收状态，实机截图（`.png/.webp`）或结构化证据（`.json/.txt/.log`）直接保存在 `docs/plans/<slug>/validation/` 下：
   - **自动化测试（Automated）**：以 `./.lumine/cli verify` 与测试输出为准。
   - **运行/实机（Runtime）**：真实页面、CLI 或终端运行与截图证据；不适用标 `na`。
   - **知识同步（Knowledge）**：受影响的 `docs/repowiki/` 页面是否已核实并同步。
   - **人工验收（Human）**：**严禁 AI 代填 `approved`**；必须保持 `pending` 等待人类确认签收。
6. **功能升格与整包归档（交付确认后）**：
   人类确认交付后，先将长期有效的产品功能与业务规则升格写入 `docs/repowiki/features/`，再执行 `./.lumine/cli plan archive <slug>` 将方案包整包归档至 `docs/plans/archive/`。
