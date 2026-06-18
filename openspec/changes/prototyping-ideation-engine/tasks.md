# Implementation Tasks — prototyping-ideation-engine

> **Re-baselined 2026-06-18 against an implementation audit (see design.md D13).** The prior checklist was substantially over-marked. Below, `[x]` means *verified present and wired*; everything else is re-opened. "Builds clean" is NOT treated as evidence of feature completeness.

Phases are ordered by dependency and executed top-to-bottom (full plan, no slicing). **Gate**: do not begin Phase 4/7 (modified capabilities) until `spatial-wireframe-studio` archives to establish the `panel-content`/`export` baseline. Each capability phase is independently verifiable in the running app (`bun --hot apps/web` / `bun run dev`); mark a phase done only when its spec scenarios pass on **desktop and touch**.

## B. Bug fixes + honest baseline (do first — unblocks trust)

- [x] B.1 Fix dead `activeId` reads — derived selection from `selection.ids[0]`. Audit understated scope: `state.activeId` (absent from `AppState`) was read in **11 places** in `commands/registry.ts` (all splits + content adds + delete) plus `PanelContentLayer`, so every palette/inspector menu command silently dispatched with `undefined`. Fixed all; restored element/panel selection styling (now applies `a.ring`).
- [x] B.2 Finished `packages/core` snapping: `extractFeatures()` scales normalized `panelRects()` by board `size` + `origin` into world px, emits panel edges + centers (+ guides), dedupes shared lines; added `nearestFeature()`; rewrote `snapPoint()` (fixed buggy matched-filter, added zoom-scaled screen-space tolerance D3). Also fixed a runtime bug: `WorkspaceCanvas` called `import('core').snapRatio(...)` on a Promise.
- [x] B.3 `bun test` core — 10 new tests (39 total pass): `extractFeatures` at real dims + origin offset + shared-edge dedup + guide inclusion; `nearestFeature` distances/axis-independence/null; `snapPoint` tolerance + zoom scaling (50%/100%/200%).
- [x] B.4 Resolved static-vs-dynamic `core` import — `WorkspaceCanvas` now imports `snapRatio` statically; no dynamic `import('core')` remains (the leftover in `TemplatePicker` is a type-only inline import).
- [x] B.5 Verified live (Chrome DevTools): build clean, 39/39 core tests pass, studio renders, rulers + inspector render, **Split Cols menu-item now mutates the board** (was a silent no-op), console error-free. Also fixed three latent missing-import crashes surfaced in the running app: `useState`/`AnimatePresence` (SplittingPanel), `AnimatePresence` (PanelContentLayer), a dead `useRef`-as-`useState` destructure (LeafPanel, crashed the whole app), and `Target` icon (App.tsx, crashed under SDF mode).

## 0. Foundations — state migration + core geometry

- [x] 0.1 State: `boards` + `boardOrder` + `activeBoardId`; single tree migrated into one default board
- [x] 0.2 State: `selectActiveBoard(state)`; `state.tree` reads replaced; JSON import shim loads legacy single-tree config
- [x] 0.3 State: `viewport` (`pan`/`zoom`/`guides`), `tokens`, and `selection` slices with typed actions
- [ ] 0.4 Core: feature extraction over `panelRects()` — **re-opened, see B.2** (was stubbed)
- [ ] 0.5 Core: `nearestFeature` / `snapPoint` returning snapped point + matched guides — **depends on B.2**
- [ ] 0.6 `bun test` core geometry — **folded into B.3**
- [ ] 0.7 Verify migration leaves studio behavior unchanged

## 1. Workspace canvas (spec: workspace-canvas)

- [x] 1.1 World coordinate space + pan (pointer empty-space/modifier); view-only, no document mutation
- [ ] 1.2 Zoom about focus — **partial**: wheel zoom works; two-finger **pinch-zoom missing** (→ Phase 11)
- [x] 1.3 Top + left rulers with px ticks/labels re-rendering on pan/zoom
- [ ] 1.4 Draggable guides: pull from ruler → create, reposition, drag-to-ruler → remove — **stub** (guides render; no drag handlers)
- [ ] 1.5 `zoom-to-fit` / `zoom-to-board` commands in palette — **verify/wire**
- [ ] 1.6 Verify: pan/zoom don't affect export bounds; rulers read correct world coords at multiple zooms

## 2. Multi-board (spec: multi-board)

- [x] 2.1 Render boards at world `origin` with per-board chrome (name, size frame, active highlight)
- [x] 2.2 Create board (non-overlapping placement, becomes active); delete board (reassign active; last → empty default)
- [x] 2.3 Rename board inline; duplicate board (deep copy, new ids, placed adjacent)
- [x] 2.4 Switch active board via click/tap; panel/content commands scope to active board's tree
- [x] 2.5 Verify: two boards edit independently; duplicate independence; legacy config imports as single board

## 3. Spatial snapping (spec: spatial-snapping) — **re-opened (was plain clamp, not snapping)**

- [ ] 3.1 Build feature set per active board on drag-start (memoized per tree); include ruler guides
- [ ] 3.2 Magnetic snap on drag/resize: nearest feature within screen-space tolerance (÷ zoom); store concrete snapped coords (replace plain clamp in `PanelContentLayer`)
- [ ] 3.3 Live alignment guide lines + snap distance/relationship readout during gesture; clear on end
- [ ] 3.4 Free-form override modifier bypasses snapping; feature-count cap → reduced-set fallback with indicator
- [ ] 3.5 Verify: snap-to-center, edge-to-edge, guide snap; tolerance constant at 50% vs 200% zoom

## 4. Panel content extensions (spec: panel-content) — GATED on studio archive

- [x] 4.1 Image element: add via upload/URL/paste; store source + fit mode + concrete pos/size; render in panel
- [ ] 4.2 Route element drag/resize through `spatial-snapping` (replaces plain clamp); free-form modifier honored
- [ ] 4.3 Token-bound element styling (color/spacing/type/radius) by reference with concrete fallback
- [ ] 4.4 Verify: image round-trips through JSON; drag snaps; element follows token change; free-form places raw

## 5. Control surface (spec: control-surface)

- [x] 5.1 Single inspector panel bound to `selection`; scope-polymorphic fields (board | panel | element)
- [ ] 5.2 Adaptive layout: docked sidebar on desktop; **bottom sheet on mobile/touch** (dims canvas) — **stub** (hard-docked desktop only)
- [ ] 5.3 Accessible inputs via **React Aria** (install dep): text fields, touch sliders ≥44px, segmented toggles
- [x] 5.4 Editing fields dispatches immutable updates; canvas re-renders
- [ ] 5.5 Explicit parent→child cascade ("apply to children"; inherit-by-reference vs concrete override)
- [ ] 5.6 Unified removal: clear element, delete panel (reflow sibling), clear/delete board — each at matching scope
- [ ] 5.7 Verify: bottom sheet focus on mobile; sliders usable by thumb; cascade respects overrides; delete-panel reflows

## 6. Design tokens (spec: design-tokens)

- [x] 6.1 Typed token palette (colors incl. accent, spacing, radius) in `tokens` slice; persisted
- [ ] 6.2 Accessible pickers via React Aria: color (accent + outline/background), spacing sliders, **typography/font controls**; meet contrast floor
- [ ] 6.3 Bind-by-reference resolution at render + export; off-token concrete values supported — **not wired** (elements use hardcoded styles)
- [ ] 6.4 Cross-board consistency: workspace token edits span all boards; per-board override via cascade
- [ ] 6.5 Verify: accent/font change updates all bound consumers across boards; persistence across reload

## 7. Export — high-fidelity multi-format (spec: export) — GATED; **SVG/PDF re-opened (files do not exist)**

- Note: JSON + HTML/CSS code export already work (`export/json.ts`, `export/code.ts`, registered in palette).
- [ ] 7.1 Single tree-walk → layout IR (rects + elements + resolved tokens) shared by all emitters
- [ ] 7.2 SVG emitter from IR (vector, resolved tokens); PDF emitter wrapping SVG (svg2pdf/jspdf) — **deps not installed**
- [ ] 7.3 Workspace-scope export: PNG/SVG tile by story order; PDF one page per view
- [ ] 7.4 Register SVG, PDF, workspace exports as palette commands; retain PNG/code/JSON
- [ ] 7.5 Verify: SVG crisp on scale-up + matches on-screen; SVG/code agree on snapped 50%/33.33%; all views present

## 9. View stories (spec: view-stories) — NEW

- [ ] 9.1 State: `projects` / `projectOrder` / `activeProjectId` (view = board); migrate `boardOrder` → default project `viewIds`; `selectActiveProject` / `selectViews` accessors; JSON shim = single project
- [ ] 9.2 Repurpose dead `reorderBoards` → `reorderViews(projectId, order)`; wire it
- [ ] 9.3 View switcher UI: ordered chips/thumbnails + "n / N" position indicator; tap/click to switch; desktop + mobile
- [ ] 9.4 Swipe-to-switch on touch: horizontal swipe on empty canvas → prev/next view, directional transition, edge no-wrap indication
- [ ] 9.5 Reorder UX: drag-in-switcher (desktop), long-press drag (mobile); updates story order → navigation + export
- [ ] 9.6 Project management: create / rename / switch / delete; independent view sets; last-project safety
- [ ] 9.7 Verify: swipe cycles views in order; reorder reflected in nav + workspace-export sequence; legacy import = one project

## 10. Display modes (spec: display-modes) — NEW

- [ ] 10.1 State: `viewModes` per view (`fidelity` / `coords` / `devicePreview`) + workspace default; single mode-control cluster UI
- [ ] 10.2 Fidelity lo-fi render path: placeholder blocks (boxes / label stubs / crossed-box images); presentation-only, no content mutation
- [ ] 10.3 Coordinate pixel/fluid resolution: pixel = integer px at view dims + whole-pixel snap targets; fluid = % reflow on resize; export reflects mode
- [ ] 10.4 Device preview: render at preset px dims inside device frame; preset change reflows fluid layout
- [ ] 10.5 Composability: all three combinable; cluster reflects active combination
- [ ] 10.6 Verify: lo-fi + pixel + mobile-preview together; pixel snaps whole px; fluid reflows on preset change

## 11. Mobile polish pass

- [ ] 11.1 Two-finger pinch-zoom about pinch focus (touch)
- [ ] 11.2 One-finger pan on empty space; gesture disambiguation (pan vs swipe-view vs element drag vs guide drag)
- [ ] 11.3 Touch drag/resize for elements and panel ratios at ≥44px targets
- [ ] 11.4 Responsive chrome: switcher, mode cluster, inspector sheet on small screens; ≥7:1 contrast on all labels/values
- [ ] 11.5 Verify on small viewport (DevTools mobile emulation): playground usable by thumb end-to-end

## 8. Wrap-up

- [x] 8.1 Reframe `README.md` + title to "prototyping & ideation engine"
- [x] 8.2 Resolve design.md open questions (workspace export layout, image storage, guide scope, panel token binding → D10–D13)
- [ ] 8.3 Full pass against all specs (5 original + view-stories + display-modes + 2 modified deltas); fix gaps
- [ ] 8.4 `openspec validate --strict` the change

## 12. Ship

- [ ] 12.1 Commit + push the working tree (currently uncommitted)
- [ ] 12.2 Link repo to Vercel (`vite build` → `dist`); configure project
- [ ] 12.3 Deploy preview → verify on desktop + mobile → promote to production
- [ ] 12.4 Archive the change
