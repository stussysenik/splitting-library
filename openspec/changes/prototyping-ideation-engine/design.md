## Context

`spatial-wireframe-studio` (Phase 0 complete; Phases 1–8 pending) established the substrate: a typed `PanelElement`/`PanelContent` model in `packages/core`, pure tree helpers (`split`, `splitEqual`, `addElement`/`updateElement`/`removeElement`, `panelRects`, `nearestPanel`, `snapRatio`), an RxJS `BehaviorSubject` store bridged to React via `useSyncExternalStore`, a command registry, and a module-split `apps/web` (`surface/ content/ palette/ shortcuts/ theme/ export/`). The current state is single-board: `AppState.tree` is one `SplitNode`.

This change lifts that single-board studio into a multi-board, infinite-canvas **engine**. It is deliberately sequenced **after** `spatial-wireframe-studio` archives (decision: "layer on top, ship studio first"), so the studio's `panel-content` and `export` specs become the archived baseline this change deltas against. All work remains framework-free (Bun + Vite + React + RxJS), mobile-first, and bound to the established theme tokens and ≥7:1 contrast floor.

The north stars are unchanged: NASA-grade legibility/restraint for chrome, Linear/Vercel for interaction polish. The new ambition is that the same surface serves both UI-flow prototyping and graphic-poster composition.

```mermaid
flowchart TD
    subgraph STATE[State · RxJS BehaviorSubject]
        BOARDS[boards: Board collection<br/>+ activeBoardId]
        VIEW[viewport: pan/zoom + guides]
        TOK[tokens: design-language palette]
        SEL[selection: board|panel|element scope]
    end

    subgraph CORE[packages/core · pure + tested]
        TREE[SplitNode algebra<br/>EXISTS unchanged]
        FEAT[feature extraction<br/>edges/centers/gridlines from panelRects]
        SDF[SDF sampler + nearest-feature resolver]
        FEAT --> SDF
    end

    subgraph WEB[apps/web modules]
        WS[workspace/ · canvas, rulers, guides]
        BRD[board chrome · per-board tree render]
        CONT[content/ · elements incl image]
        SNAP[spatial/ · drag→SDF snap + guides]
        INSP[inspector/ · hierarchical control surface]
        TKUI[tokens/ · pickers]
        EXP[export/ · png|svg|pdf|code|json]
    end

    STATE --> WEB
    CORE --> SNAP
    CORE --> BRD
    WS --> BRD --> CONT
    CONT --> SNAP
    INSP --> STATE
    TKUI --> TOK
    BRD --> EXP
```

## Goals / Non-Goals

**Goals:**
- Replace the single-board model with a **boards collection on an infinite, pannable/zoomable world canvas** without disturbing `core`'s per-tree algebra.
- Provide **rulers + draggable guides** as a first-class coordinate reference for precise composition.
- Make element placement **magnetic** via a signed-distance-field engine derived from existing `panelRects()` geometry, with live alignment guides — replacing free clamp positioning.
- Centralize *all* configuration (and removal) into **one hierarchical inspector** addressing board → panel → element with parent→child cascade.
- Surface the now-stable design language as **bindable token pickers** (color, spacing, type, radius) shared across boards.
- Add **image** elements and **high-fidelity multi-format export** (PNG/SVG/PDF) at board or whole-workspace scope.

**Non-Goals:**
- Real-time multiplayer / collaboration, comments, or cloud persistence (local + JSON round-trip only this change).
- Animation/interaction prototyping (clickable flows between boards) — boards are static artboards here; inter-board linking is a future change.
- A component/asset library or design-system management beyond the token primitives.
- Re-opening `core`'s tree algebra; only additive pure helpers (feature extraction / SDF) may be added there.
- Replacing the studio's code/JSON export emitters — those are retained and extended, not rewritten.

## Decisions

### D1 — Boards as a keyed collection, viewport separate from document
`AppState.tree` becomes `boards: Record<BoardId, Board>` + `boardOrder: BoardId[]` + `activeBoardId`, where `Board = { id, name, tree: SplitNode, canvasPreset, origin: {x,y}, tokensOverride? }`. The **viewport** (`pan`, `zoom`, `guides[]`) lives in a sibling `viewport` slice, *not* inside any board — pan/zoom is a view concern and must not dirty document state or export output. Alternative considered: keep `tree` and bolt boards on as an array of trees. Rejected — a keyed collection makes selection, cascade, and per-board addressing (`activeBoard.tree`) clean and O(1), and isolates the one breaking rename (`state.tree` → `selectActiveBoard(state).tree`).

### D2 — SDF lives in `core` as pure functions over `panelRects()`
Snapping math is pure geometry, so it belongs in `packages/core` next to `panelRects`/`nearestPanel` where it is unit-testable without a DOM. We extract **features** (panel edges as lines, centers as points, gridline coordinates, peer-element bounds) from the active board's `panelRects()`, then expose `nearestFeature(point, features, kind)` returning the signed distance + the feature, and `snapPoint(point, features, tolerancePx, zoom)` returning the snapped point + which guides to draw. The "SDF" is sampled lazily per drag frame against the feature set — we do **not** rasterize a full distance grid (overkill at these element counts and resolution-dependent). Alternative considered: a true rasterized distance field texture. Rejected — unnecessary cost and precision loss vs. analytic nearest-feature for axis-aligned rectangles.

### D3 — Snap tolerance is screen-space, scaled by zoom
Magnetism must feel constant to the hand regardless of zoom, so tolerance is defined in **screen px** and divided by `zoom` before comparing against world-space distances. The free-form override modifier (hold a key) bypasses snapping entirely and is required for poster work where off-grid placement is intentional.

### D4 — One inspector, scope-polymorphic, with explicit cascade
The control surface renders fields for whatever is selected (board | panel | element) behind a discriminated `Selection` union. Cascade is **explicit, not magic**: a parent field edit offers "apply to children" and children store either an inherited marker or a concrete override. We never silently mutate children. Alternative considered: per-object floating toolbars. Rejected — the user asked for *centralized* "controls of everything"; scattered toolbars fight that and the legibility goal. Removal lives here too: clear-element, delete-panel (reflow sibling), delete-board, each at the matching selection scope.

### D5 — Tokens are a small typed palette, bound by reference
`tokens = { colors: {...}, spacing: number[], type: {...}, radius: number[] }` held in state; elements/panels store a **token reference** (e.g. `color: 'accent'`) that resolves at render and export, with a concrete fallback for off-token values. This keeps boards visually consistent when a token changes and makes poster recoloring a single edit. Pickers write tokens; the inspector binds references. Alternative considered: inline concrete styles only. Rejected — loses cross-board consistency the user explicitly wants now that "the design language is set."

### D6 — Export pipeline forks by fidelity, shares the tree walk
A single tree-walk produces an intermediate **layout IR** (rects + elements + resolved tokens). Emitters consume the IR: PNG via existing `html-to-image`, **SVG** by serializing the IR to vector primitives (crisp at any size — the poster path), **PDF** by wrapping SVG (`svg2pdf`/`jspdf`), plus the retained code + JSON emitters. Scope is board (default) or workspace (all boards tiled). Alternative considered: screenshot-only at higher DPI for "high fidelity." Rejected — raster doesn't satisfy "highest fidelity" for print/poster; vector does.

### D7 — Rulers/guides render in screen space over the world
Rulers are fixed chrome (top + left gutters) that read the viewport transform to draw px ticks; guides are world-space lines dragged out from rulers and stored in `viewport.guides`. Guides participate in the SDF feature set (D2) so elements snap to user guides too.

### D8 — Adaptive presentation: docked on desktop, single-focus sheets on mobile
The control surface and viewport chrome adapt to pointer-vs-touch instead of shipping one layout for both. On desktop the inspector is a **persistently docked side panel** and rulers are always-on gutters. On mobile/touch the workspace enforces **exactly one primary focus at a time**: the canvas is the default focus, and editing happens in a **summoned bottom sheet** that owns interaction while open — the canvas beneath is non-editable (dimmed), and no second floating control surface competes for the same selection. Sheet inputs are **touch-first controls** — sliders, steppers, and segmented toggles at ≥44px targets — instead of desktop number fields, so ratio/gap/spacing/size are draggable by thumb (honoring the ≥7:1 contrast floor on labels and values). Viewport gestures are direct: **one-finger pan** on empty space, **two-finger pinch-zoom** about the pinch focus, and guides are pulled from a ruler with a large drag handle and flicked back to remove.

### D9 — React Aria for accessible primitives
We use **React Aria** (Adobe) for all interactive components (sliders, color pickers, dialogs, sheets, text inputs). This ensures the "accessible text inputs" and "super usable" sliders mandated by the user are compliant with screen readers, keyboard navigation, and touch-specific edge cases (scrolling vs dragging) without building custom accessible primitives from scratch. The visual skin remains the project's NASA-grade/Vercel aesthetic.

### D10 — Workspace-scope export and Image storage
- **Workspace Export**: PNG/SVG tile boards by `boardOrder` on a single infinite canvas; PDF emits one page per board for multi-page document utility.
- **Image Storage**: Inline base64 in JSON for portability. A 2MB warning is shown on upload; large assets are discouraged to keep the "ideation" engine lightweight.
- **Guides**: Stored per-workspace in world space. Since boards share the canvas, a guide pulled to X=500 is relevant to any board passing through that coordinate.
- **Panel Tokens**: Panels gain background and border tokens (identical to element bindings). This is required for "poster" layouts where the grid itself provides the visual structure.

## Risks / Trade-offs

- **[Breaking `state.tree` → boards touches every consumer]** → Land the state migration as the first task phase with a `selectActiveBoard()` accessor; mechanical, compile-checked, single-PR.
- **[SDF per-frame cost on large boards / low-end mobile]** → Features recomputed only on drag-start (geometry static during a drag) and memoized per board tree; nearest-feature is O(features) over a small set. Add a feature-count cap with graceful fallback to ratio-snap if exceeded, and `log` the cap.
- **[Multi-board + zoom + guides interaction complexity]** → Keep viewport state isolated (D1) so document logic never reasons about pan/zoom; test snapping in world space independent of viewport.
- **[Vector/PDF export fidelity drift vs on-screen raster]** → IR is the single source (D6); golden-test that SVG and code emitters agree on the same snapped values the studio export already verifies (50% / 33.33%).
- **[Scope is very large]** → Per-capability specs + phased `tasks.md`; each capability is independently runnable/verifiable in `bun --hot apps/web` on desktop + touch before the next.
- **[Sequencing on an unarchived dependency]** → If studio hasn't archived when implementation starts, the `panel-content`/`export` deltas here won't have a baseline; mitigation is the explicit "ship studio first" gate — do not begin this change's modified-capability tasks until studio archives.

## Migration Plan

1. **State**: introduce `boards`/`viewport`/`tokens`/`selection` slices; add `selectActiveBoard()`; migrate existing single tree into one default board; update all `state.tree` reads. Existing JSON configs import as a single-board workspace (back-compat shim).
2. **Core**: add pure feature-extraction + `snapPoint`/`nearestFeature` with unit tests; no changes to existing exports.
3. **Capabilities** build in dependency order: `workspace-canvas` → `multi-board` → `spatial-snapping` → `panel-content` (image + snap) → `control-surface` (mobile sheets) → `design-tokens` (accessible pickers) → `export` (svg/pdf/workspace).
4. **Rollback**: each capability is additive behind the new state slices; reverting a capability's UI module leaves `core` and state intact. The state migration is the only non-additive step and is isolated to phase 1.

## Addendum — projects/views, display modes, and implementation reality (2026-06-18)

### D11 — Projects own ordered views; swipe switches, drag reorders
Boards become user-facing **views**. A **project** groups an ordered list of views (the *story order*). State gains `projects: Record<ProjectId, {id, name, viewIds: BoardId[]}>` + `projectOrder: ProjectId[]` + `activeProjectId`; the global `boardOrder` is replaced by the active project's `viewIds`. Migration: existing `boardOrder` becomes one default project's `viewIds`. The dead `reorderBoards` action is repurposed/renamed to reorder a project's `viewIds`. **Navigation is the new surface**: on touch, a horizontal swipe on empty canvas switches the active view along the story order (no wrap unless the project opts in); a always-available **view switcher** (chips/thumbnails + "n / N" position indicator) jumps to any view; reorder is drag-in-switcher on desktop, long-press drag on mobile. Alternative considered: keep one flat board collection and treat "story" as just `boardOrder`. Rejected — the user explicitly wants *projects holding multiple views you switch between*, so the project grouping is first-class, but kept light (one default project covers the common case, multi-project is the same model not a new one).

### D12 — Display modes are orthogonal, composable view state
Three independent toggles, combinable in any combination, in one mode-control cluster:
- **Fidelity** `lofi | hifi` — *presentation only* (does not mutate document): lo-fi renders neutral placeholder blocks (grey/outline boxes, label stubs, crossed-box images), hi-fi renders full token-bound styling.
- **Coordinate** `pixel | fluid` — *affects resolved + exported values*: pixel resolves to integer px at the view's dimensions and snaps to whole pixels; fluid resolves to percentages that reflow on resize.
- **Device preview** `boolean` + the view's device preset — renders the view at the preset's real px dimensions inside a device frame.

Stored as `viewModes` keyed per view with a workspace default. Fidelity and device-preview are presentation concerns kept out of the document; coordinate mode is recorded because it changes emitted geometry (export must reflect it). This mirrors the project's atomic-constituents thesis: modes compose like functions over the same view rather than forking it. Alternative considered: a single enum of named modes (wireframe / mockup / device). Rejected — the user wants them *composable* ("like composable functions and views"), e.g. lo-fi + pixel + mobile-preview at once.

### D13 — Re-baselining against audited reality (the checkboxes were wrong)
An audit of the implementation against `tasks.md` found the prior checklist substantially **over-marked**: items claimed done are stubs, partials, or false. This change re-baselines `tasks.md` to the audited truth and re-opens the work. Confirmed-real bugs are added as explicit fix tasks:
- `content/PanelContentLayer.tsx` reads a non-existent `activeId` off state (should derive from `selection.ids[0]`), so element selection styling is silently dead.
- `packages/core` `extractFeatures()` is half-written (a "we need to multiply by board dimensions" comment marks an unfinished loop) — spatial snapping has no working feature set.
- `reorderBoards` is dead code (defined, never dispatched) — to be wired under D11's view reorder.
- The single static-vs-dynamic `core` import warning (`WorkspaceCanvas` dynamic + `reducer` static) — resolve to one import strategy.

Tasks falsely marked done and now re-opened: spatial-snapping integration (drag still plain clamp), mobile bottom-sheet inspector (hard-docked desktop only), pinch-zoom (wheel only), guide drag-from-ruler, React Aria inputs (not installed), token pickers + bind-by-reference at render/export, and SVG/PDF/workspace export (files do not exist). Build status: compiles clean; that is *not* evidence of feature completeness.

### Build order (full plan, executed top-to-bottom — no slicing)
Per the user's "spec everything, then build in order": (B) bug fixes + honest baseline → (1–3) finish canvas/snapping substrate for real → (4–6) content/inspector/tokens wired with React Aria + mobile sheets → (9) view-stories (projects, switcher, swipe, reorder) → (10) display-modes (composable) → (7) export (svg/pdf/workspace) → mobile polish pass → verify on desktop+touch → deploy.

