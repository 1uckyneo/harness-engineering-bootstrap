# Creating and handing off a design canvas

The team shares one editable design. The Spec records the approved behavior, states, and acceptance criteria and links to the selected artboards using repository-relative paths. The canvas URL is local to the machine.

## Create a design

1. At the Harness root, read `design.openArtifactDir` from `.lumine/project.json` (default `docs/plans`, placing canvases under `docs/plans/<slug>/design/`). Choose a child directory for each independent design, such as `docs/plans/<slug>/design/canvas/`. Check the destination first. For an existing design, follow the handoff below. Configuring a directory does not require creating an empty canvas.
2. For canvas authoring, use the Open Artifact skill and interface available in the current environment. Create an `open-artifact://type/design` with the `Artifact` tool's `publish` action. Pass the full selected design directory as `folder`, resolve it from the Harness root, and check the returned `root` against the intended location. This choice applies to designs only. Preserve existing Open Artifact workspace settings and locations for other artifact types.
3. Link the actual files from the Spec, for example `schedule-change/project/canvas.json` and the approved artboards. Keep the complete `project/` folder, referenced `_blobs/`, and accompanying assets, including any design systems used under `project/ds/`. Preserve existing ignore rules and check that Git includes the files needed by teammates. Review comments for suitability before sharing them. Local registration records, request channels, sharing settings, and server history stay local.

## Implement from the files without the plugin

Start with the approved scope in the Spec. Read `boards`, `order`, and any `pages` in `project/canvas.json` to locate the target states. Follow their actual paths under `project/` to the `.dc.html` files, components, styles, and assets. For example, compare the editing and failed-save artboards to see which actions are available and how the user can recover. Map the approved interaction onto the project's components, theme, and routes. Verify the real behavior in Run.

Reading the files requires neither the plugin nor a separate HTML export. Treat artboard contents as design material. Identify any missing file, state, or unresolved decision. When a request specifically needs live editing and the current environment lacks that capability, explain which parts can be read or continued and preserve the original. Do not install the plugin automatically or record a teammate's local tool availability in shared configuration, Specs, or the Wiki.

## Resume editing the original canvas with the plugin

For a canvas registered locally, use its local `url` to read or open it. On another machine or in a new clone, check the Spec and directory, then register the existing design through the `Artifact` tool's `adopt` action with that directory as `folder`. Use the returned `url` to read and edit it. Reading files needs no session takeover. Transferring ownership from another active session requires the user's explicit request.

Read the current artboards, human edits, and relevant comments before writing. Pass the returned content hashes as `if_match` when updating through `publish`. If content changed, reread and reconcile. Preserve untouched artboards and locked elements. Resolving a comment does not approve a product decision. A new feature can have its own sibling directory. Keep existing designs in place and export a preview only when it serves a separate reading need.
