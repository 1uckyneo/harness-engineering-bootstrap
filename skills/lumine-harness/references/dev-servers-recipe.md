# 可选项目扩展配方：动态生成 `dev-servers` Skill

当目标工程包含一个或多个需要日常启停的本地开发服务（如前端 Web/Vite/Next、后端 API/NestJS/Go/Python、异步 Worker、多前端或多后端 Monorepo）时，在 `lumine-harness` 首次采用或升级阶段，**经用户确认后**按本配方为该项目动态生成专属 `.agents/skills/dev-servers/` Skill。

> **为什么是生成项目级 Skill，而不是写进 Lumine Core？**
> 每个业务仓的技术栈、包管理器、工作目录、端口、环境变量、启动顺序与健康探针截然不同。把服务管理硬塞进通用 Core 只会迅速膨胀成难以维护的伪编排器；生成贴合当前项目的极简零依赖项目 Skill，既能按自然语言精准启停单/多服务，又不给无服务项目增加任何负担。

## 一、何时向用户提议生成

1. 运行 `node scripts/harness-manager.mjs inspect <target-root>`，查看返回的 `candidateDevServices` 字段，并人工核实目标工程的实际启动脚本（`package.json`、`apps/*/package.json`、`Makefile`、`pyproject.toml`、`go.mod`、`docker-compose.yml` 等）。
2. 若项目**没有**需要常驻运行的本地开发服务（例如纯 CLI、纯工具库、纯文档仓），**不要生成** `dev-servers`。
3. 若项目**已存在**可用的本地服务管理 Skill 或脚本，优先复用并纳入根 `AGENTS.md` 路由，不重复造轮子。
4. 仅在用户确认需要后，在目标工程生成：
   - `.agents/skills/dev-servers/SKILL.md`（自然语言路由、服务清单、命令说明与防冲突规则）
   - `.agents/skills/dev-servers/scripts/dev-servers.mjs`（零外部依赖纯 Node.js ESM 管理脚本）
   并在目标工程根 `AGENTS.md` 的日常 Skill 入口中增加一行路由。

## 二、生成物的 6 条硬合同（缺一不可）

| 合同项 | 必须满足的要求 |
| --- | --- |
| **1. 对象边界与防误触发** | 仅负责本项目声明的业务开发服务；**严禁**接管或顺带启停 **Lumine 阅读器**（`./.lumine/cli wiki reader`）、Docker 基础设施容器（Postgres/Redis 等，除非用户显式要求且单独区分命令）或 MCP 服务。 |
| **2. 单服务与组合操作** | 支持精确按服务名执行 `start`、`stop`、`restart`、`status`、`logs`，并支持多服务组合（如 `api web`）与 `all`（按依赖顺序启动、逆序停止）。 |
| **3. 真实启动事实** | 每个服务条目明确记录：仓库相对 `cwd`、真实启动命令与参数、默认端口、环境变量名（如 `PORT` / `WEB_PORT`，**严禁写入真实密钥或私有绝对路径**）、就绪健康检查（HTTP 探活或 TCP 端口检查）及启动超时。 |
| **4. 严格进程归属保护** | 状态写入 `.lumine/local/dev-servers/<service>.json`（含 `pid`、`pgid`、`cwd`、`command`、`port`、`url`、`startedAt`、`logFile`），并发操作使用原子目录锁 `.lumine/local/dev-servers/<service>.lock.d`。停止/重启前必须复核 PID 存活且命令/cwd 属于本项目；若端口被无关进程占用，**立即报错并提示冲突与避让方案，绝不按端口或进程名 `pkill` / `kill -9`**。 |
| **5. 幂等复用、防孤儿与失败可见** | 服务已在运行且归属一致时，`start` 直接复用并报告地址与 PID；**若已知旧进程仍在运行但探活超时或异常，应按当前技术栈和平台支持的方式先停止旧进程或明确报错，避免仅删状态文件就直接换端口再拉一份造成孤儿堆积**；启动超时或进程提前退出时，尽力回收本次刚拉起的进程并读取最近 40 行日志返回具体根因，不静默卡死。 |
| **6. 验收口径分离** | 端口监听或健康检查返回 200 只证明开发服务已启动可达，不等于登录鉴权、接口逻辑或前端交互验收通过。 |

## 三、推荐生成的 `SKILL.md` 与脚本骨架

### `.agents/skills/dev-servers/SKILL.md` 结构要点

- Frontmatter `name: dev-servers`，`description` 明确列出本项目实际拥有的服务名称（如 `启动、停止、重启、查看本项目本地开发服务（web / api / worker）状态与日志；不负责 Lumine 阅读器。`）。
- 放一张**服务清单表**（服务 ID｜中文别名｜目录｜默认端口｜启动命令｜健康检查）。
- 给出清晰 CLI 用法：
  ```bash
  node .agents/skills/dev-servers/scripts/dev-servers.mjs status
  node .agents/skills/dev-servers/scripts/dev-servers.mjs start web api
  node .agents/skills/dev-servers/scripts/dev-servers.mjs restart api
  node .agents/skills/dev-servers/scripts/dev-servers.mjs stop all
  node .agents/skills/dev-servers/scripts/dev-servers.mjs logs api --lines 80
  ```
- 明确自然语言映射：当用户说“启动前端”“重启后端和 worker”“把本地开发服务都停了”时直接调用对应服务 ID；若目标模糊（如项目有两个前端而用户只说“启动前端”），先询问具体服务名再操作。

### `scripts/dev-servers.mjs` 实现要点

- 纯 Node.js 内置模块（`node:child_process`、`node:fs`、`node:net`、`node:path`、`node:url`），零第三方依赖。
- 服务定义表 `SERVICES` 直接按目标工程核实结果生成（支持 `dependsOn` 拓扑排序）。
- 子进程启动、健康探针、端口策略与进程回收方式**必须按目标工程的实际技术栈和操作系统动态适配**，不强套单一固定模板写法；在支持进程组的平台上优先向进程组发停止信号以减少孤儿子进程（如 `pnpm -> vite`），同时避免在探活超时时遗留刚拉起的进程或静默换端口重复拉起。
- 生成完成后，必须用真实命令实测至少一组 `status -> start -> status（幂等复用）-> restart -> stop` 并检查日志无异常；若当前环境缺少数据库/依赖导致无法完整就绪，如实报告受限原因与未验证范围。
