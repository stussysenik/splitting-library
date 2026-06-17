## Why

Today `apps/web` is a *demo* of the `core` recursive split-tree: it renders panels you can split and resize, but the panels are empty placeholders (`PX-NN` labels) and the surrounding chrome has already been commented out to expose the bare canvas. The split-tree is the right primitive for spatial layout, but it does nothing useful yet.

We are turning that demo into a **mobile-first spatial wireframing tool**: a surface where each region of a recursive split *is a canvas* you can drop text/components into, lay out a screen by splitting space, and export the result as a screenshot **and** as real, usable layout code (concrete spacing values, not vibes). The interaction is shortcut-first (`Cmd-K` + `Cmd-0..6`), the aesthetic is a high-contrast B&W "drafting" mode toggleable against the current glossy look, and the whole thing installs as a PWA so it works on a phone. North star for legibility and restraint is the **NASA design-system** discipline (utilitarian, high-contrast, text always readable); north star for interaction polish is **Linear / Vercel**.

Now, because the layout primitive (`core`) is already stable and the UI chrome is already cleared — the moment to define the product is before more ad-hoc UI accretes.

## What Changes

- **BREAKING** Repositions `apps/web` from "split-tree demo" to "wireframe studio." The product identity, README framing, and title change accordingly.
- **BREAKING** Extends the `core` `SplitNode` panel model: the existing `content?: any` field becomes a typed `PanelContent` (ordered list of positioned elements). Consumers reading `content` must handle the new shape. The split/resize tree algebra itself is unchanged.
- The split **canvas surface** becomes centered, focused, and responsive — touch-splittable on mobile, with the device-frame letterboxing treated intentionally rather than as dead space.
- Each panel/gap gains **editable content**: add, edit, position, and delete text elements (and a small set of primitive components) inside any leaf panel.
- A **command palette** (`Cmd-K`) exposes every action — split, theme, export, navigate, add element — through fuzzy search, so nothing is mouse-only.
- A **keyboard shortcut layer** binds `Cmd-0` through `Cmd-6` to the highest-frequency actions, plus single-key canvas verbs.
- A **theming system** provides a `drafting` (B&W, NASA-grade contrast) mode and a `glossy` (current blurred/gradient) mode, toggleable, with the existing light/dark axis preserved.
- An **export system** produces (a) a PNG screenshot of the canvas, (b) usable layout code with concrete spacing/sizing values, and (c) the existing JSON config — all from the same tree.
- A **PWA shell** makes the app installable and offline-capable with mobile-correct viewport, safe-area, and touch behavior.

## Capabilities

### New Capabilities
- `canvas-surface`: The centered, focused, responsive split canvas — how the recursive split-tree is presented and manipulated (split, resize, select, navigate) across desktop and touch, including treating each gap/region as an addressable canvas.
- `panel-content`: The element model and editing UX inside a leaf panel — adding/editing/positioning/deleting text elements and primitive components, with concrete spacing values that survive to export.
- `command-palette`: The `Cmd-K` fuzzy action surface that can invoke every command in the app, with grouping, search, and recents.
- `keyboard-shortcuts`: The global shortcut layer (`Cmd-0..6` plus canvas verbs), its registry, discoverability (help overlay), and conflict rules.
- `theming`: The `drafting` ⟷ `glossy` mode system layered over light/dark, including the NASA-grade contrast/legibility requirements and the persistence of the user's choice.
- `export`: Producing PNG screenshots, usable layout code with real spacing/sizing, and JSON config from a single canvas tree.
- `pwa-offline`: Installability, offline caching, and mobile viewport/safe-area/touch correctness.

### Modified Capabilities
<!-- No pre-existing OpenSpec specs exist yet (this is the first change), so there are no
     prior spec-level requirements to delta. The core SplitNode shape change is described
     under panel-content's requirements and in design.md. -->
- (none)

## Impact

- **Code**: `apps/web/src/main.tsx` (split into focused modules — surface, content, palette, shortcuts, theme, export), `packages/core/index.ts` (typed `PanelContent`), new `apps/web/public/manifest.webmanifest` + service worker, `apps/web/index.html` (PWA meta, viewport, theme-color).
- **APIs**: `core` gains content helpers (`addElement`, `updateElement`, `removeElement`) alongside `split`/`updateRatio`; `SplitNode.content` type changes (breaking for any external consumer — currently only `apps/web`).
- **Dependencies**: a screenshot lib (e.g. `html-to-image`) and a fuzzy-match lib (e.g. `cmdk` or a tiny matcher) for the palette; PWA via a Bun-served manifest + SW (no framework). Existing `framer-motion`, `lucide-react`, `react-resizable-panels` retained.
- **Docs**: README reframed; this change's specs become the source of truth for behavior.
- **Risk**: scope is large; mitigated by the per-capability spec split and a phased `tasks.md` so each capability ships and is verified independently while sharing one design.
