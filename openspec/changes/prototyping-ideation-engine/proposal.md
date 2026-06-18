## Why

`spatial-wireframe-studio` turns the recursive split-tree into a single-screen wireframing surface: one canvas, one tree, drop text/primitives, export. That is the right *skeleton* but the wrong *ceiling*. What we actually want is a **spatial prototyping & ideation engine** — an infinite, ruled workspace holding *many* boards, where the split-grid is just the substrate you compose real layouts on top of: text, images, spacing, color, flows. Driven by one centralized control surface and exportable at high fidelity, the same tool serves UI-flow prototyping *and* graphic-poster design. The design language is now stable (theme tokens, accent, drafting/glossy), so the moment to lift the ceiling is before more single-board assumptions harden into the surface and state model.

## What Changes

- **BREAKING** The workspace model changes from "one tree" to "many boards on an infinite canvas." `AppState.tree` becomes a `boards` collection with an active board; consumers reading `state.tree` must read `activeBoard.tree`. The per-board split-tree algebra (`core`) is unchanged.
- Adds an **infinite, scrollable, zoomable canvas** with **rulers** (px ticks on top + left), draggable **guides**, pan/zoom, and a world-coordinate space that hosts boards.
- Adds **multiple boards/artboards** — create, name, position, duplicate, and delete several boards in one workspace; each owns its own split-tree and content; focus/switch between them.
- Adds a **spatial-snapping engine** driven by a **signed distance field (SDF)** built from panel edges, centers, and gridlines (and peer elements). Dragging/resizing an element snaps it to the nearest zero-distance feature with **live alignment guides** and distance readouts — magnetic positioning, not free clamp.
- Adds a **centralized hierarchical control surface** (inspector): select a board, panel, or element and edit *all* of its configuration in one place, with **parent → child cascade** (set on a parent, inherit/override on children). This is the single home for **remove/clear at every level** (element · panel · whole board).
- Adds a **design-language picker layer** surfaced in the control surface — color (accent + palette), spacing scale, typography (size/weight/family), radius/border — bindable to elements and panels and consistent across all boards.
- **MODIFIES** content: leaf panels gain **image** elements (upload / URL / paste) and element positioning becomes **SDF-snapping-aware** with per-element style bound to design tokens.
- **MODIFIES** export: from PNG + code + JSON to **high-fidelity multi-format** — PNG (raster), SVG (vector), PDF (poster/print), plus the existing code + JSON — at board *or* whole-workspace scope.

## Capabilities

### New Capabilities
- `workspace-canvas`: The infinite, pannable, zoomable canvas — world coordinate space, rulers (px ticks on two axes), draggable guides, zoom-to-fit / zoom-to-board, and how boards are placed and addressed within it.
- `multi-board`: The board/artboard collection — creating, naming, positioning, duplicating, reordering, and deleting boards; the active-board model; per-board independence of tree + content + size preset.
- `spatial-snapping`: The SDF-based magnetic snapping engine — constructing the signed distance field from panel edges/centers/gridlines and peer elements, snapping drag/resize to nearest features, alignment-guide rendering, distance readouts, and the free-form override modifier.
- `control-surface`: The centralized hierarchical inspector — selecting at board/panel/element scope, editing all configuration in one panel, parent→child cascade (inherit/override), and the unified remove/clear actions at each level.
- `design-tokens`: The design-language picker layer — color/spacing/typography/radius tokens, their pickers, binding tokens to panels and elements, and cross-board consistency + persistence.
- `view-stories`: Projects that group boards into ordered **views** — easy view switching, touch swipe-left/right along the story order, a view switcher with position indicator, drag/long-press reorder, and project create/rename/switch/delete. (Wires the previously-dead `reorderBoards`.)
- `display-modes`: Composable, independently-toggleable presentation modes — **lo-fi wireframe ↔ hi-fi** fidelity, **pixel ↔ fluid** coordinate resolution, and **device-display preview** — combinable in any combination (e.g. lo-fi + pixel + mobile-preview at once).

### Modified Capabilities
- `panel-content`: Adds the `image` element (upload/URL/paste, fit modes), makes element positioning SDF-snapping-aware (delegates to `spatial-snapping` instead of plain clamp), and binds per-element style to `design-tokens`.
- `export`: Extends to high-fidelity multi-format output — adds SVG (vector) and PDF (print/poster) alongside PNG/code/JSON, and adds workspace-scope (all boards) export in addition to single-board.

## Impact

- **Code**: `apps/web/src/state/` (boards collection + active board; actions for board CRUD, guides, zoom/pan, token bindings, snapping config), new `apps/web/src/workspace/` (canvas, rulers, guides, board chrome), new `apps/web/src/spatial/` (SDF builder + snap resolver + guide geometry), new `apps/web/src/inspector/` (control surface), new `apps/web/src/tokens/` (picker UI + token store); extends `content/PanelContentLayer.tsx` (image + snapping) and `export/` (svg/pdf emitters).
- **Core**: `packages/core` may gain SDF/feature-extraction helpers over `panelRects()` (pure, tested) so snapping math is reusable; `SplitNode` shape itself unchanged.
- **APIs**: `AppState.tree` → `AppState.boards` + `activeBoardId` (breaking for internal consumers; only `apps/web`). New element kind data for `image`.
- **Dependencies**: a vector/PDF export path (e.g. `svg` serialization + `jspdf` or `svg2pdf`) added to the existing `html-to-image` raster path; no new framework.
- **Sequencing**: builds on `spatial-wireframe-studio`. The `panel-content` and `export` deltas here assume that change's baseline specs (which must archive first to establish `openspec/specs/`). If we choose to land this engine before that archives, the two changes' deltas for those two capabilities must be reconciled — called out in design.md.
- **Docs**: README reframes from "wireframe studio" to "prototyping & ideation engine"; this change's specs become the source of truth for workspace/board/snapping/inspector/token behavior.
- **Risk**: large scope; mitigated by per-capability spec split and a phased `tasks.md` where each capability ships and is verified independently in the running app (`bun --hot apps/web`) on desktop + touch.
