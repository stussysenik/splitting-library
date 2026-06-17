## Context

`packages/core` is a stable, pure, immutable recursive split-tree (`SplitNode` = `panel | split`) with `split` and `updateRatio`. `apps/web` renders that tree with `react-resizable-panels`, `framer-motion`, `lucide-react`, and UnoCSS, served by Bun (no Vite, no framework — per project CLAUDE.md). The header/footer chrome is already commented out, leaving the bare centered canvas. `SplitNode`'s panel variant already reserves a `content?: any` field.

The product goal (see `proposal.md`) is to turn this into a **mobile-first spatial wireframing tool**: the user builds visually by splitting space and dropping elements; clean spacing and exportable code fall out as a byproduct. The seven capability specs define WHAT; this document defines HOW.

**Guiding principle — visual-first:** the user never writes layout code. Every feature is direct manipulation on the surface (split, snap, drag, type). Code/JSON/PNG are *outputs*, never inputs. Any decision that trades visual directness for power loses by default.

```mermaid
flowchart TD
    subgraph Input
      KB[Keyboard / Cmd-0..6 / verbs]
      Palette[Cmd-K Command Palette]
      Pointer[Pointer / Touch on surface]
    end

    KB --> Bus
    Palette --> Bus
    Pointer --> Surface

    Bus[Command Bus: single registry] -->|dispatch| Reducer
    Surface[Canvas Surface] -->|gestures| Reducer
    Reducer[State Reducer] --> State[(SplitNode tree + activeId + theme)]

    State --> Surface
    State --> ContentLayer[Panel Content Layer]
    Registry[Command Registry] --> Palette
    Registry --> KB
    Registry --> Help[Help Overlay]

    State --> Export{Export}
    Export --> PNG[PNG via html-to-image]
    Export --> Code[Usable code: quantized values]
    Export --> JSON[Lossless JSON]

    Theme[Theme: drafting/glossy x light/dark] --> Surface
    PWA[Service Worker + Manifest] -.shell.-> Surface
```

## Goals / Non-Goals

**Goals:**
- One state model (the `SplitNode` tree + `activeId` + theme) as the single source of truth, mutated only through `core` helpers.
- One **command bus**: palette, shortcuts, and help all read from a single command registry, guaranteeing the spec's "no mouse-only action" rule for free.
- Quantized, parametric layout: clean fractions in, exact spacing out — so code export is genuinely usable.
- Decompose `main.tsx` (currently ~280 lines, one file) into focused modules with clear boundaries.
- Fully touch- and PWA-correct on a phone.

**Non-Goals:**
- Not a real component library or design system editor — primitives are low-fi wireframe placeholders, not production components.
- No multi-user/realtime/sync, no accounts, no backend persistence (local storage only).
- No freeform infinite canvas / arbitrary absolute layout *between* panels — structure is always the split-tree; absolute positioning exists only *within* a leaf panel.
- No animation timeline / interactions/prototyping links (this is wireframing, not InVision).

## Decisions

### D1 — Command bus over scattered handlers
A single `Command` registry: `{ id, title, keywords[], group, shortcut?, enabled(ctx), run(ctx, dispatch) }`. The palette renders it, the shortcut layer binds `shortcut` fields, the help overlay lists it. **Why:** the specs require every action to be reachable from the palette *and* by shortcut with identical behavior — a shared registry makes that structural rather than a discipline we have to maintain. *Alternative considered:* ad-hoc `onClick`/`useEffect` keydown handlers — rejected: guarantees drift between palette and shortcuts.

### D2 — `useReducer` with a typed action union
State = `{ tree: SplitNode, activeId: string, theme: ThemeState, editingId: string | null }`. Commands dispatch typed actions; the reducer calls `core` helpers. **Why:** centralizes immutable tree updates, makes undo/redo a later drop-in (action log), keeps components dumb. *Alternative:* multiple `useState` + prop drilling (today's approach) — rejected at this scale.

### D3 — Extend `core`, don't fork it
Add to `packages/core`: typed `PanelElement`/`PanelContent`, content helpers (`addElement`, `updateElement`, `removeElement`, `findPanel`), and parametric `splitEqual(node, id, dir, n)` + ratio helpers. `split`/`updateRatio` stay. `content?: any` → `content?: PanelContent`. **Why:** the tree algebra belongs in the pure, tested core; only `apps/web` consumes it, so the breaking type change is contained. *Alternative:* keep content logic in the web app — rejected: splits the model across layers, defeats export determinism.

### D4 — Quantization lives at the interaction edge; core stays exact
`core` stores exact `ratio: number`. Snapping is applied in the resize handler (UI) before dispatch: snap to the nearest fraction in a configurable set `{1/2, 1/3, 2/3, 1/4, 3/4, 1/5...}` within a tolerance (default ±0.04), defeated by a modifier key. Preset splits call `splitEqual`. **Why:** keeps core a clean numeric model, lets snapping be a tunable UX concern; exact stored ratios mean export reads values directly. *Alternative:* store enumerated fraction types in core — rejected: less flexible, complicates free-form override.

### D5 — Code export = recursive flex emit, framework-neutral first
Walk the tree: each `split` → a flex container (`flex-direction` from direction, children sized by `flex-basis: <ratio*100>%`), each leaf → a positioned container, each element → absolutely positioned within its leaf using its stored percentage/px. Emit **HTML + CSS** as the canonical target (universally usable), with quantized ratios rendered as exact strings (`50%`, `33.33%`). A JSX/Tailwind variant is a follow-on, not v1. **Why:** HTML/CSS is the lowest-common-denominator "usable code" and proves the spacing-fidelity requirement without framework lock-in. *Alternative:* JSX/Tailwind only — deferred; nice but narrower and bikeshed-prone (see Open Questions).

### D6 — Screenshots via `html-to-image`
Use `html-to-image` `toPng` on the surface node. **Risk:** `backdrop-blur`/gradients in glossy mode can render imperfectly in DOM-to-image. **Mitigation:** capture works best in drafting mode (flat); for glossy, document the limitation and optionally flatten effects during capture. *Alternative:* `html2canvas` (heavier, weaker CSS support) or server-side headless capture (violates the no-backend non-goal).

### D7 — Theming via CSS variables + data attributes, FOUC-guarded
Two orthogonal axes: `data-mode="drafting|glossy"` on `<html>` and the existing `dark` class. Tokens (surface, panel, text, border, contrast colors, blur/shadow toggles) are CSS variables switched by attribute. An inline `<script>` in `index.html` reads localStorage and sets attributes before first paint. **Why:** orthogonal axes give the four combinations the spec requires; inline pre-paint script kills the flash. Drafting tokens are chosen to hit ≥7:1 contrast (NASA-grade legibility requirement).

### D8 — PWA without a framework
A hand-written `manifest.webmanifest` + a small service worker (cache-first app shell) served by `Bun.serve` static routes; registered from the entry module. Viewport `viewport-fit=cover` + `env(safe-area-inset-*)` padding; `touch-action: none` on the surface and handles to kill scroll/zoom/pull-to-refresh. **Why:** matches the project's no-framework rule; SW + manifest are plain files. *Alternative:* a PWA plugin — unavailable without Vite/webpack.

### D9 — Module decomposition of `apps/web/src`
Split `main.tsx` into: `state/` (reducer, actions, types), `commands/` (registry + definitions), `surface/` (SplittingPanel, resize handle, navigation), `content/` (element render + edit + drag), `palette/`, `shortcuts/`, `theme/`, `export/`, and a thin `App.tsx`. **Why:** the brainstorming/altitude principle — each unit one purpose, testable in isolation; a 280-line single file is already the ceiling.

## Risks / Trade-offs

- **[Scope is large — 7 capabilities]** → Mitigation: per-capability specs + a phased `tasks.md`; each capability ships and is verified independently behind the shared state/command spine. Phase 0 (core + state + module split) unblocks all others.
- **[Glossy screenshot fidelity]** → Mitigation: D6 — recommend/flatten for capture, document the limit; drafting mode is the reliable path.
- **[Touch gesture conflicts with browser chrome]** → Mitigation: `touch-action: none`, `overscroll-behavior: none`, explicit pointer-event handling; verify on a real device per the PWA spec.
- **[Breaking `SplitNode.content` type]** → Mitigation: only `apps/web` consumes core; change core + web together in Phase 0; `content` stays optional so existing trees still parse.
- **[Command/shortcut registry over-abstraction]** → Mitigation: keep `Command` a flat data record, no class hierarchy; the registry is a plain array.
- **[Snapping feels "sticky" or fights the user]** → Mitigation: tunable tolerance + free-form modifier (D4); default conservative (±0.04).

## Migration Plan

1. **Phase 0 — Foundations:** extend `core` (types + helpers + `splitEqual`), introduce reducer + command bus, split modules. No visible behavior change beyond identical splitting. Verifiable by `bun test` on core and an unchanged-looking canvas.
2. **Phases 1–6:** one capability at a time (surface/quantization → content → palette → shortcuts → theming → export → pwa), each landing against its spec and visually verified in the running app.
3. **Rollback:** the work is additive and on a branch; `content` remains optional so older JSON still loads. Revert is a branch drop / `git revert` of the relevant phase commit.

## Resolved Decisions (from open questions, 2026-06-17)

These supersede the prior "Open Questions"; v1 is the final destination, no slicing.

- **RD1 — Reactivity via RxJS (revises D2).** State lives in an RxJS `BehaviorSubject<AppState>` store; commands `dispatch` typed actions through a pure reducer that pushes the next state onto the subject. React subscribes via `useSyncExternalStore` (`store.getSnapshot` / `store.subscribe`). *Why:* user requested RxJS for reactivity; a single observable store keeps the "one source of truth" goal, makes derived streams (active panel, theme) and a future undo log trivial, and stays framework-light. The command-bus (D1) and reducer purity (D2's core idea) are preserved — only the container changes from `useReducer` to an Rx store.
- **RD2 — Code export = three utility-class variants + lossless JSON (revises D5).** The recursive flex emit produces **UnoCSS**, **Tachyons**, and **StyleX** targets (selectable), each with quantized ratios rendered as exact values, plus the existing lossless JSON. A shared layout-IR (intermediate representation) is walked once; each emitter is a pure `IR → string` function so adding targets stays cheap. *Why:* user asked for UnoCSS + Tachyons + StyleX; an IR keeps fidelity identical across targets and avoids per-target tree walks.
- **RD3 — Drafting mode = CAD / design-artifact aesthetic (sharpens D7).** The `drafting` mode is a "design-artifact" / early-CAD blueprint look: a global radius token drops to `0` (hard corners), fills go flat high-contrast B&W, blur/shadow/glow tokens disable, and construction affordances (hairline rules, corner ticks, dimension labels on splits) read like a draft. `glossy` keeps rounded radii, blur, gradient, glow. Radius is a single CSS variable (`--radius`) toggled by `data-mode`, so every component inherits the corner treatment from the mode. ≥7:1 contrast still required in drafting.
- **RD4 — Snap set = designer ratios + custom (revises D4).** Default snap set extends beyond simple fractions to ratios designers actually use: halves/thirds/quarters/fifths **plus** the golden ratio (0.382 / 0.618) and its complement, with a user-extensible custom set persisted in state. Tolerance default ±0.04, free-form modifier override retained.
- **RD5 — Full primitive set in v1 (revises primitive floor).** Primitives ship complete in v1: `text`, `button`, `box`/container, `divider`, **`input`** (field placeholder), and **`image`** (image placeholder). All carry concrete sizes and render as low-fi drafting placeholders.

## Build posture
Full scope, no MVP slicing (per user preference [[workflow-full-openspec-no-mvp]]): every phase in `tasks.md` is in v1.
