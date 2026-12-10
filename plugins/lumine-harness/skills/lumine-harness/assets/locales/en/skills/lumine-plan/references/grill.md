# Bundled grilling and writeback

<!-- LH-GRILL-01 -->
Whether the user starts with rough chat rules, a one-line full-proposal request, or existing internal/external draft files, read this Skill's [complete grilling module](../vendor/grilling/INSTRUCTIONS.md) whenever the user requests stress-testing or when consequential ambiguity, conflict, or trade-offs affect product direction, acceptance, entity boundaries, or implementation choices. When changing terminology, entity relationships, context boundaries, or enduring decisions, read [complete domain-modeling](../vendor/domain-modeling/INSTRUCTIONS.md) and the relevant format. Merely consuming existing vocabulary means reading its authoritative material, not starting a modeling interview. Do not run unnecessary interviews when requirements are already clear.

These complete adapted modules are bundled in the distribution. Do not invoke a global same-name Skill, require another installation, or fetch upstream during use. [Source, license and adaptation notes](../vendor/SOURCE.md) supports maintenance and upstream provenance; it is not mandatory reading for each task.

<!-- LH-GRILL-02 -->
Map the complete design tree. Ask the entire current frontier whose prerequisites are settled, with numbered questions and recommendations; leave questions dependent on unresolved answers or facts for later rounds. The Agent investigates facts, using delegation where available; pending facts block only downstream branches. Retain unanswered, partial, and rejected recommendations. Silence is not agreement, and finishing sooner does not justify silently narrowing scope. Follow any user preference about question pacing.

After each reply round, write the settled direction and material outstanding questions back into the active plan package's `specs/` (or `tasks/`) before the next round (if the user explicitly asks to brainstorm without creating files yet, or in a read-only session, present proposed conclusions without writing files). On resumption, read existing plan files and confirmation evidence, reconstruct unresolved questions and dependencies, and avoid asking settled questions again. Do not create an interview database.

<!-- LH-GRILL-03 -->
| Settled content | Authoritative home |
|---|---|
| Product goals, behavior, scope, business rules, acceptance and ordinary product choices | Active plan package `specs/<module-spec>.md` |
| This implementation's phased approach, file edits, technical choices, and verification order | Active plan package `tasks/<task-name>.md` (or single-file `docs/plans/<plan-name>.md`) |
| Resolved shared terms, Avoid synonyms, entity boundaries and multi-context relationships | `docs/repowiki/` domain-language topic/stable section, or existing equivalent authoritative material |
| Important enduring decisions satisfying all three gates: hard to reverse, surprising without context, and genuine alternatives | `docs/repowiki/decisions/` topic/stable section, or an existing equivalent decision record |
| Verified implementation and actual validation results | Relevant `docs/repowiki/` implementation topic and `validation/README.md`; a product decision is not proof of implementation |

Ordinary replies do not need to meet the enduring-decision gate to be recorded. Keep product-relevant technical constraints in `specs/` during the product stage without prematurely expanding `tasks/`. Reuse equivalent existing material, create RepoWiki topics/sections only when useful, and do not default to empty records, root glossaries, `docs/domain/`, `docs/decisions/`, or `docs/adr/`. Link terms and enduring decisions from `specs/` and `tasks/`; preserve formation evidence, identity and replacement relationships in durable records. The bundled domain-modeling module provides the formats.

<!-- LH-GRILL-04 -->
Follow RepoWiki's pure-Markdown, symbol-anchoring, and `proposed/current/historical` status contract. Confirmed language and decisions may be current valid records; this does not mean the corresponding feature is implemented. When a domain/decision change affects product behavior or acceptance meaning, update the affected `specs/` and AC text and reassess that confirmation scope. Editing only a linked RepoWiki page does not update the acceptance baseline.

When every relevant branch is settled and no factual prerequisite is pending, present the shared understanding and move into the relevant stage confirmation. Combine this with the flexible handoff in [Stage handoff](stage-handoff.md), without another approval gate. Answers, accepted recommendations and writeback do not authorize stage transitions; do not repeat a still-valid confirmation for the same scope. Explicitly read-only or “just talk for now” sessions present proposed writebacks without mutating files.
