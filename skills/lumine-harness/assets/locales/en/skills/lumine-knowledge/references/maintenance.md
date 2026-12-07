# RepoWiki Maintenance, Sync & Reading Rules

## Single Source of Truth & Fingerprints

- **Clean Markdown**: every `docs/repowiki/**/*.md` uses minimal Frontmatter plus clean Markdown with inline `[label](source://path#symbol)` anchors, `mermaid` diagrams, `lumine-view` cards, and open-by-default `lumine-html` interactive canvases.
- **Single Lockfile**: all file and symbol fingerprints live in `.lumine/wiki.lock.json`. Unrelated edits outside an anchored symbol never cause false staleness.
- **Navigation**: `docs/repowiki/_navigation.json` defines `overview`, reading groups (`understand` / `operate` / `reference`), and AGENTS-authorized `norms`. Unlisted current pages are auto-placed by pillar.
- **Security Boundaries**: respect `.gitignore` and exclusions; never copy secrets, credentials, private paths, or `.lumine/local/` private state into shared RepoWiki files.

## Essential Commands

```bash
./.lumine/cli wiki blueprint --json        # Scan topology, stack & 9-pillar coverage gaps
./.lumine/cli wiki query "target question" # Query RepoWiki cards and sections
./.lumine/cli wiki show <id>               # Show document details and source status
./.lumine/cli wiki related <id>            # Show bidirectional relationships
./.lumine/cli wiki lens --range working    # Change Lens: map edits to symbols & RepoWiki pages
./.lumine/cli wiki sync [doc-id...] --all  # Validate rich blocks & anchors and refresh .lumine/wiki.lock.json
./.lumine/cli wiki check                   # Check links, anchors, navigation & lockfile
./.lumine/cli wiki audit                   # Audit structure, diagrams, ADRs & readability
./.lumine/cli wiki migrate                 # Losslessly migrate legacy trailing-JSON docs
./.lumine/cli wiki serve                   # Launch 3-core workbench (RepoWiki | Plans & Designs | Change Lens)
./.lumine/cli wiki export --out <dir>      # Export standalone static HTML site
```

## Maintenance Loop

1. **Identify the reader's question** and promote lasting delivered features into `docs/repowiki/features/`.
2. **Use `wiki lens`** to pinpoint impacted symbols and RepoWiki pages; update prose/diagrams whenever behavior, rules, or interfaces change, then run `./.lumine/cli wiki sync --all`.
3. **Keep standards and reality distinct**: AGENTS-authorized standards are read in full; routine RepoWiki sync never alters normative policy.
4. **Verify**: run `./.lumine/cli verify` and `./.lumine/cli wiki audit`, and spot-check live rendering in `./.lumine/cli wiki serve`.
