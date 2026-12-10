# Optional Project Extension Recipe: Dynamic `dev-servers` Skill

When a target repository runs one or more local development services (frontend web apps, backend APIs, background workers, or multi-app monorepos), offer to generate a project-specific `.agents/skills/dev-servers/` Skill during `lumine-harness` adoption or upgrade—**only after explicit user confirmation**.

> **Why a generated project Skill instead of a generic Core daemon?**
> Tech stacks, package managers, working directories, ports, env variables, startup ordering, and readiness probes vary drastically per project. Generating a lean zero-dependency Skill tailored to the real repository keeps Lumine Core minimal while giving developers effortless single- or multi-service lifecycle control.

## 1. When to Offer

1. Run `node scripts/harness-manager.mjs inspect <target-root>`, review `candidateDevServices`, and verify real entry scripts (`package.json`, `apps/*/package.json`, `Makefile`, `pyproject.toml`, `go.mod`, etc.).
2. Skip for pure libraries, CLIs, or doc-only repositories with no long-running local dev servers.
3. Reuse existing working dev-server scripts/Skills when already present; add a route in root `AGENTS.md` instead of duplicating.
4. Once approved, create:
   - `.agents/skills/dev-servers/SKILL.md`
   - `.agents/skills/dev-servers/scripts/dev-servers.mjs` (zero external dependencies, Node ESM)
   And register a one-line route in root `AGENTS.md`.

## 2. Six Mandatory Safety Contracts

1. **Strict Target Disambiguation**: Manage only the repository's declared business dev services. Never touch **Lumine Reader** (`./.lumine/cli wiki reader`), infrastructure Docker containers (unless explicitly separated), or MCP servers.
2. **Single, Multi & Batch Actions**: Support `start`, `stop`, `restart`, `status`, and `logs` for individual service IDs, multiple IDs (`web api`), or `all` (dependency order on start, reverse order on stop).
3. **Verified Startup Facts**: Record repo-relative `cwd`, exact command/args, default port, env var names (never secrets or private absolute paths), readiness probe (HTTP or TCP), and startup timeout.
4. **Process Ownership Protection**: Persist runtime state in `.lumine/local/dev-servers/<service>.json` and serialize transitions with an atomic lock directory `.lumine/local/dev-servers/<service>.lock.d`. Verify PID liveness and process command/cwd ownership before sending `SIGTERM` (preferring process-group `-pid` on POSIX to avoid orphan child processes). Report unknown port conflicts clearly—never `pkill` or kill unknown PIDs by port.
5. **Idempotent Reuse, Anti-Orphan Hygiene & Actionable Failures**: If a service is already running and owned by this project, `start` reuses it and reports its URL and PID. When a tracked project-owned process is still alive but fails readiness/health checks, stop it cleanly (or surface an actionable error) rather than silently deleting its state file and shifting to a new port to stack another instance. On startup failure or timeout, make a best-effort attempt to stop the newly spawned process and surface the last 40 lines of `.lumine/local/dev-servers/<service>.log`. Always adapt startup, readiness probing, and shutdown mechanics to the target project's real stack and OS rather than forcing a rigid one-size-fits-all template.
6. **Honest Verification Scope**: A listening port or HTTP 200 readiness check proves only that the dev server booted; it does not establish auth, business logic, or UI acceptance.
