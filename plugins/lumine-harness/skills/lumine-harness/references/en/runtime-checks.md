# Checks and evidence

`.lumine/cli` provides deterministic checks for project structure, references, symbol anchors, plan package contracts, and configured verification commands. These never replace human semantic judgment on product trade-offs, visual quality, or business sign-off.

## Core objective verification commands

```bash
./.lumine/cli verify                     # One-click check: health + RepoWiki + plans + dirty UI taste + verify.commands
./.lumine/cli check health               # Verify root, config, AGENTS standards links, and distribution integrity
./.lumine/cli plan check                 # Validate docs/plans/ design links and premature human-approval guard
./.lumine/cli wiki audit                 # Audit 9 pillars, symbol anchors, diagram clarity, and text walls
./.lumine/cli wiki lens --range working  # Trace current workspace edits to changed symbols and impacted RepoWiki pages
./.lumine/cli adapter check current      # Inspect current host setup and passive runtime observations
./.lumine/cli adapter status selected    # Summarize static readiness and runtime evidence for selected hosts
```

- Read-only diagnosis runs `check health`, `wiki audit`, or `wiki lens` directly without editing files or converting findings into repair authorization.
- After code changes, `./.lumine/cli verify` writes a workspace-bound `.lumine/local/verify-receipt.json` evaluated by stateless host stop gates.

## Knowledge and host evidence boundaries

- `check health` validates local links, anchors, and self-links inside root `AGENTS.md`'s standards section; cold-start content review is still required to ensure complete rule coverage.
- `wiki check` / `wiki audit` verify structure, links, symbols, and diagram clarity; semantic accuracy still requires reading source.
- Report static Doctor checks, passive Hook runtime observations, and continuation receipts separately; never report `not_tested`, `not_observable`, or `not_applicable` as passed.

## Layered acceptance reporting

Always report close-out results in four separate layers (and record them in `docs/plans/<plan-name>/validation/README.md` when applicable):
1. **Automated**: `./.lumine/cli verify` and test command output.
2. **Runtime**: live **Lumine Reader** (`./.lumine/cli wiki reader start`), applicable dev servers (`dev-servers`), or real browser/CLI screenshots and logs (`na` when inapplicable).
3. **Knowledge**: `docs/repowiki/` pages impacted per `wiki lens` synced with `.lumine/wiki.lock.json`, and lasting features promoted to `docs/repowiki/features/`.
4. **Human**: explicit human sign-off; **AI never self-approves human acceptance**.
