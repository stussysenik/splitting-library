# Implementation Tasks — spatial-wireframe-studio

Phases are ordered by dependency. Phase 0 unblocks everything; Phases 1–7 each map to one capability spec and are independently verifiable in the running app (`bun --hot apps/web`). Mark a phase done only when its spec scenarios pass on desktop and touch.

## 0. Foundations (core + state + module split) — unblocks all

- [x] 0.1 In `packages/core`: add `PanelElement` (`id`, `kind: 'text' | 'button' | 'box' | 'divider' | 'input' | 'image'`, `pos: {x,y}` as panel-% , `size`, kind data) and `PanelContent = PanelElement[]`; change panel `content?: any` → `content?: PanelContent` *(RD5: full primitive set incl input/image)*
- [x] 0.2 In `packages/core`: add content helpers `addElement`, `updateElement`, `removeElement`, `findPanel`; keep them pure/immutable *(+`panelIds`)*
- [x] 0.3 In `packages/core`: add `splitEqual(node, id, dir, n)` (parametric N-way split) and ratio helpers (`snapRatio(ratio, set, tol)`, default fraction set + tolerance ±0.04) *(RD4: set includes golden ratio 0.382/0.618)*
- [x] 0.4 `bun test` in core: cover split, splitEqual (2/3/4), snapRatio boundaries, add/update/remove element, split-preserves-content *(20 tests pass)*
- [x] 0.5 In `apps/web/src`: introduce `state/` reducer with `{tree, activeId, theme, editingId}` and a typed action union; port existing split to dispatch *(RD1: RxJS BehaviorSubject store via useSyncExternalStore)*
- [x] 0.6 In `apps/web/src`: introduce `commands/` registry type `{id,title,keywords,group,shortcut?,enabled,run}` and a `dispatch` context
- [x] 0.7 Decompose `main.tsx` into `App.tsx` + `surface/ content/ palette/ shortcuts/ theme/ export/` modules; behavior unchanged, app still renders/splits identically *(verified in browser: renders + splits)*

## 1. Canvas surface (spec: canvas-surface)

- [ ] 1.1 Center + focus the surface; max-width/aspect with intentional letterbox margins; fill-minus-safe-area on narrow viewports
- [ ] 1.2 Active-panel selection state + high-contrast focus treatment; tap/click to select
- [ ] 1.3 Touch+pointer resize handles meeting 44px touch target; live ratio update
- [ ] 1.4 Keyboard directional panel navigation (move active selection to nearest adjacent leaf)
- [ ] 1.5 Parametric preset splits in UI (½, thirds, quarters) wired to `splitEqual`
- [ ] 1.6 Ratio snapping on resize using `snapRatio`; free-form modifier override
- [ ] 1.7 Verify: each region independently holds content; snapped values are exact
- [ ] 1.8 Visual verification on desktop + touch (real device or emulation)

## 2. Panel content (spec: panel-content)

- [ ] 2.1 Render `PanelContent` elements absolutely-positioned within their leaf panel
- [ ] 2.2 Add-text command → new editable text element focused for typing
- [ ] 2.3 Inline edit: commit on blur/confirm, revert on escape (uses `editingId`)
- [ ] 2.4 Drag-to-reposition (pointer+touch) with clamp to panel bounds; store concrete %
- [ ] 2.5 Select + delete element
- [ ] 2.6 Primitive elements: button, box/container, divider as low-fi placeholders with concrete sizes
- [ ] 2.7 Verify split preserves content ownership; content survives JSON round-trip

## 3. Command palette (spec: command-palette)

- [ ] 3.1 `Cmd-K`/`Ctrl-K` palette with focus trap + escape dismiss
- [ ] 3.2 Populate from command registry; ensure every action (split, add element, theme, exports, nav, fullscreen, help) is registered
- [ ] 3.3 Fuzzy match over title+keywords; execute highlighted on confirm
- [ ] 3.4 Grouping by category + recents-first on empty query
- [ ] 3.5 Context-aware: target the active panel; hide/disable inapplicable commands
- [ ] 3.6 Verify: no action is mouse-only (audit registry vs UI)

## 4. Keyboard shortcuts (spec: keyboard-shortcuts)

- [ ] 4.1 Global handler reading the registry; input-safe (ignore non-text shortcuts while editing)
- [ ] 4.2 Bind `Cmd-0..6` default map (fit, add-text, split½, split⅓, split¼, toggle-direction, toggle-mode)
- [ ] 4.3 Single-key canvas verbs (split V/H, add text, delete, deselect, arrows, help); suppressed while editing text
- [ ] 4.4 Help overlay listing all shortcuts grouped, openable by shortcut + palette
- [ ] 4.5 Verify guarded behavior: verbs don't fire inside text editing

## 5. Theming (spec: theming)

- [ ] 5.1 CSS-variable token sets for `drafting` (flat B&W) and `glossy` (blur/gradient/glow); `data-mode` on `<html>`
- [ ] 5.2 Keep light/dark axis orthogonal (four combinations); toggles don't reset each other
- [ ] 5.3 Drafting tokens tuned to ≥7:1 contrast; primary panel actions visible without hover (touch)
- [ ] 5.4 Persist mode + light/dark in localStorage; inline pre-paint script in `index.html` to kill FOUC
- [ ] 5.5 Mode + light/dark toggles via palette and shortcut (`Cmd-6`)
- [ ] 5.6 Verify contrast floor in drafting (spot-check ids/labels/element text)

## 6. Export (spec: export)

- [ ] 6.1 Add `html-to-image`; PNG export of surface node, timestamped download; reflects current theme
- [ ] 6.2 Usable code export: recursive flex emit (HTML+CSS), ratios as exact `%`, gaps px, elements positioned with concrete units; copy + download
- [ ] 6.3 Retain JSON config export including typed `content`
- [ ] 6.4 Register all three exports as palette commands
- [ ] 6.5 Verify: snapped 50/50 + thirds layout emits `50%`/`33.33%`; nested structure + text fidelity holds

## 7. PWA + mobile (spec: pwa-offline)

- [ ] 7.1 `manifest.webmanifest` (name, standalone, start URL, theme/bg, icon sizes) + minimal monochrome icon assets
- [ ] 7.2 Service worker: cache-first app shell; register from entry; verify offline load
- [ ] 7.3 Serve manifest + SW via `Bun.serve` static routes; PWA meta in `index.html` (viewport-fit=cover, theme-color)
- [ ] 7.4 Safe-area insets on surface + controls; `touch-action: none` / `overscroll-behavior: none` to kill scroll/zoom/pull-to-refresh
- [ ] 7.5 Verify installability + offline + touch correctness on a real mobile device

## 8. Wrap-up

- [ ] 8.1 Reframe `README.md` (and title) from "split-tree demo" to "wireframe studio"
- [ ] 8.2 Full pass against all seven specs' scenarios; fix gaps
- [ ] 8.3 `openspec verify` the change; archive when implementation complete
