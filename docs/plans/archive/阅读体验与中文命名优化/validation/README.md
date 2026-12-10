# 阅读体验与中文命名优化 — 分层验收记录

> [!IMPORTANT]
> **人工验收状态：`pending`**
> 用户已授权无需等待确认即可发布 v3.6.0，但 AI 绝不代填 `approved`，所有 AC 的人工验收列均如实保持 `pending`。

## 分层验收矩阵

| 编号 | 验收项 | 自动化 | 运行/实机 | 知识同步 | 人工验收 | 证据与说明 |
| --- | --- | --- | --- | --- | --- | --- |
| AC-1 | 图解引擎改为 Mermaid dagre 圆滑曲线与暖纸主题，零 ELK 残留 | passed | passed | passed | pending | `pnpm runtime:build` / `runtime:check` / `reader-diagram-recovery.test.ts` (3/3) 通过，源码与包清单 grep 0 ELK 残留；1440×900 实机截图见 [reader-v36-dagre-1440.png](reader-v36-dagre-1440.png) |
| AC-2 | 不透明顶栏不遮挡本页导航与锚点标题；图步联动改为上图下步吸顶 + 滚动高亮 | passed | passed | passed | pending | 1440×900 点击 TOC 锚点落点 `top=194.95px`（≥ 58px），`.doc-aside` `top=78px`，0 控制台报错 |
| AC-3 | 删除 `lumine-html` 与设计预览两处视口切换按钮，默认铺满宽度 | passed | passed | passed | pending | `?doc=lumine-task-check` 与归档方案 `lumine-workbench-v3` 设计预览均 0 视口按钮、iframe 铺满宽度（保留查看源码/新标签页/全屏） |
| AC-4 | `remark-cjk-friendly` CJK 粗体与行内 Markdown、中文本地化、零可见 ` · ` | passed | passed | passed | pending | `check-skill-package.sh` 通过，实机验证支柱标签/变更透视/方案页全中文、CJK 粗体正确渲染、0 可见 ` · ` |
| AC-5 | 侧栏常驻「项目总览」、折叠一致、单方案包铺满、`<1440px` 隐藏方案目录、放大图解默认适合窗口、变更透视与表格优化 | passed | passed | passed | pending | 1440×900 与 1280×800 全视图核验通过：0 水平溢出、单方案包 `.specs-layout--single` 铺满、1280 下 `.plan-toc` 隐藏、放大图解初始 90% 适配窗口 |
| AC-6 | 中文命名规范与 `wiki audit` 非阻塞 `DOC_NAME_AWKWARD` 提醒生效，本仓零命中 | passed | na | passed | pending | `pnpm runtime:test` (187/187) 与 `runtime:test:source` (187/187) 通过；本仓 7 篇超长文档改名后 `wiki audit` 0 错误 / 0 提醒 / 0 `DOC_NAME_AWKWARD` |

## 实机视觉证据

![Lumine Reader v3.6.0 dagre 架构图与侧栏总览实机截图](reader-v36-dagre-1440.png)

## 汇总结论

- **自动化**：`pnpm runtime:typecheck`、`pnpm runtime:build`、`pnpm runtime:check`、`pnpm runtime:test`（187/187）、`pnpm runtime:test:source`（187/187）、`scripts/reader-diagram-recovery.test.ts`（3/3）、`check-skill-package.sh`、`check-repo-sync.sh`、`./.lumine/cli plan check`、`./.lumine/cli verify` 全部通过。
- **运行/实机**：`http://127.0.0.1:4318` 在 `1440×900` 与 `1280×800` 完整核验 5 类视图，0 控制台报错；`scripts/reader-visual.spec.ts` 未单独运行（依赖外部 Playwright 浏览器路径）。
- **知识同步**：已升格至 `docs/repowiki/features/阅读器与规划闭环.md`，修订 `docs/repowiki/guides/架构演进与反膨胀宪章.md`，`./.lumine/cli wiki sync --all` 同步 11 篇文档，`./.lumine/cli wiki audit` 0 错误 / 0 提醒。
- **人工验收**：`pending`（用户授权无需等待确认即发布 v3.6.0）。
