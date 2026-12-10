# 检查与证据

确定性检查通过 `.lumine/cli` 提供。它验证结构、引用、符号锚点、方案包契约和配置的客观验证命令，不能代替人对产品取舍、视觉质感或业务验收的语义判断。

## 核心客观验收命令

```bash
./.lumine/cli verify                     # 一键核检：健康 + RepoWiki + 方案包 + 脏 UI taste + verify.commands
./.lumine/cli check health               # 核对项目根、配置、AGENTS 规范入口链接与分发完整性
./.lumine/cli plan check                 # 核对 docs/plans/ 设计引用与防 AI 提前代填人工验收约束
./.lumine/cli wiki audit                 # 审计 9 大支柱、符号锚点、中文命名、构图清晰度与文字墙
./.lumine/cli wiki lens --range working  # 追踪当前工作区改动到变动符号与受影响 RepoWiki 页面
./.lumine/cli adapter check current      # 检查当前宿主配置与真实运行观察证据
./.lumine/cli adapter status selected    # 汇总已选宿主的静态就绪与被动运行证据
```

- 只做项目诊断可直接运行 `check health`、`wiki audit` 或 `wiki lens`，不改动工作区，也不把诊断失败自动转换成修复请求。
- 实施完成后运行 `./.lumine/cli verify`，它会签发绑定当前工作区指纹的 `.lumine/local/verify-receipt.json`，供宿主 Stop Gate 做无状态核对。

## 知识与宿主证据边界

- `check health` 核对根 `AGENTS.md`「规范入口 / Required standards」中声明的本地规范链接、锚点与自链；是否覆盖了全部适用规范仍需冷启动内容验收确认。
- `wiki check` / `wiki audit` 验证结构、链接、符号存在性与构图健康；语义真实性仍需回到源码核实。
- 宿主 Doctor 静态检查、真实 Hook 被动观察事件和自动续跑回执必须分开报告；`not_tested`、`not_observable`、`not_applicable` 绝不写成验证通过。

## 分层验收与交付报告口径

交付收尾按四层分开报告（并在存在 `docs/plans/<方案名称>/validation/README.md` 时同步记录）：
1. **自动化测试（Automated）**：`./.lumine/cli verify` 与真实测试命令回执。
2. **运行/实机（Runtime）**：**Lumine 阅读器**（`./.lumine/cli wiki reader start`）真实渲染、适用业务服务（如 `dev-servers`）启停、或真实浏览器/CLI 操作及截图证据；不适用标 `na`。
3. **知识同步（Knowledge）**：受 `wiki lens` 影响的 `docs/repowiki/` 页面是否已同步并刷新 `.lumine/wiki.lock.json`，以及新交付功能是否已升格进 `docs/repowiki/features/`。
4. **人工验收（Human）**：等待人类实机或视觉确认后签收；**AI 绝不代填人工验收通过**。
