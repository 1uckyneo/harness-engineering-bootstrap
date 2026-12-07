# RepoWiki 维护、同步与阅读约定

## 唯一真源与指纹机制

- **纯净正文**：每篇 `docs/repowiki/**/*.md` 只包含极简 Frontmatter 与人类可读的 Markdown，支持行内 `[标签](source://path#symbol)` 符号锚点、`mermaid` 图解、`lumine-view` 结构化卡片与默认展开的 `lumine-html` 交互画布。
- **单一锁文件**：所有文件与符号级指纹统一保存在 `.lumine/wiki.lock.json`；当代码文件仅改动无关区域而锚定符号未变时，不会产生误报过时。
- **导航配置**：`docs/repowiki/_navigation.json` 定义首页 `overview`、三大阅读分区（`understand` / `operate` / `reference`）以及 AGENTS 授权的规范条目 `norms`。未显式列出的当前页面会自动按支柱归入合适分区。
- **安全与边界**：遵守 `.gitignore` 与排除规则，绝不将密钥、凭据、私有路径或 `.lumine/local/` 中的本机私有态写入共享 RepoWiki。

## 常用维护命令

```bash
./.lumine/cli wiki blueprint --json        # 扫描拓扑、技术栈与 9 大支柱覆盖缺口
./.lumine/cli wiki query "目标问题"         # 按问题检索 RepoWiki 卡片与章节
./.lumine/cli wiki show <id>               # 查看单篇知识详情与来源状态
./.lumine/cli wiki related <id>            # 查看双向关联文档
./.lumine/cli wiki lens --range working    # 变更透视：追踪代码变动对符号与 RepoWiki 的影响
./.lumine/cli wiki sync [doc-id...] --all  # 校验富文本块与符号锚点并更新 .lumine/wiki.lock.json
./.lumine/cli wiki check                   # 检查链接、符号锚点、导航与锁文件一致性
./.lumine/cli wiki audit                   # 深度审计结构、图解、ADR 与视觉质量
./.lumine/cli wiki migrate                 # 将旧版尾注格式无损迁移为极简 Markdown + wiki.lock.json
./.lumine/cli wiki serve                   # 启动三核可视化工作台（项目知识 | 方案与计划 | 变更透视）
./.lumine/cli wiki export --out <dir>      # 导出零服务端离线静态 HTML 站点
```

## 维护阅读路径

从本次代码交付、查询缺口或明确整理请求出发，按影响范围维护，不必每轮重建全库：

1. **明确读者问题**：说清读者要弄懂什么机制、边界或操作；新交付的产品功能应及时升格进 `docs/repowiki/features/`。
2. **用 `wiki lens` 精准定位变化**：运行 `./.lumine/cli wiki lens` 查看本次改动影响的源码符号和 RepoWiki 页面；若仅格式化或注释变动且语义不变，核实后执行 `./.lumine/cli wiki sync --all` 刷新基线；若角色、条件、状态、接口或行为变化，必须同步修正正文、图解、摘要与符号锚点。
3. **保持规范与现状分离**：AGENTS 授权的工程规范必须按任务完整读取，普通知识同步不改变工程规范效力；已确认的长期决定标明形成依据与替代关系。
4. **冷启动核验**：改动后运行 `./.lumine/cli verify` 与 `./.lumine/cli wiki audit`，并在必要时通过 `./.lumine/cli wiki serve` 验证真实阅读与源码跳转体验。

写作范式与富表现力组件细则见[写作与编排](写作与编排.md)与[阅读表达](阅读表达.md)。
