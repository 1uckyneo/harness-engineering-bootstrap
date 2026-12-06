# Stage Handoff and Review Guidance

## Core Principle

Pre-coding gates exist to keep humans in control of product direction, architecture, and UX—not to slow delivery with bureaucratic forms.

1. **Features & Architectural Changes (`docs/specs/`)**:
   - **Spec Review**: Draft `docs/specs/<slug>/spec.md` (including key technical choices and traceable AC items) and invite human review in the workbench (`?view=specs`).
   - **Design Review (when UI/UX changes)**: Create multi-HTML prototypes, Open Artifact boards, or in-place frontend UI under `design/` and fold confirmed decisions back into `spec.md`.
   - **Plan Confirmation**: Add `plan.md` for multi-step work (or keep inline for small specs) and wait for explicit human confirmation before starting `lumine-run`.
   - **Autonomous Execution Within Confirmed Stage**: Implement, run `./.lumine/cli verify`, and sync impacted Wiki pages without repeated interruptions inside the approved scope.
   - **4D Acceptance Delivery**: Report Automated / Runtime / Knowledge / Human dimensions separately in `validation.md` and archive once approved.

2. **Scoped Bugfixes, Maintenance, Pure Q&A & Read-Only Diagnosis**:
   - No `docs/specs/` package required; proceed directly within the granted scope.
   - Diagnosis-only requests never modify code automatically.
