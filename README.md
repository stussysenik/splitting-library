# Splitting — Dimensional Interface Core

A recursive panel-splitting workspace built with React 19, Bun, and a Rust/WASM engine. Hover any panel to split it horizontally or vertically; drag the resize handle to rebalance; export your layout as JSON.

![Version](https://img.shields.io/badge/version-1.0.0--alpha-blue)
![Status](https://img.shields.io/badge/status-active-brightgreen)
![Engine](https://img.shields.io/badge/engine-bun-black)
![License](https://img.shields.io/badge/license-private-red)

---

## In 1 Minute

**What it does:** You start with one blank panel. Hover it and two buttons appear — split vertical (blue) or split horizontal (green). Each new panel can itself be split again, infinitely deep. Drag the divider between any two panels to resize them. When you're happy with a layout, hit **Export** to download it as a `.json` file you can replay later.

**What it looks like:** Dark-mode first, `Instrument Serif` italic headline, scanline overlay on panels, animated entry/hover with Framer Motion, a live status bar in the footer.

**How to run it:**

```bash
bun install
bun run dev          # → http://localhost:3001
```

---

## In 10 Minutes

### Architecture

This is a **Bun monorepo** with three workspaces:

```
splitting-library/
├── apps/
│   └── web/                 # React 19 frontend (Vite, UnoCSS, Framer Motion)
├── packages/
│   ├── core/                # Shared TypeScript tree logic
│   └── engine-rust/         # Rust/WASM layout engine (golden-ratio splits)
├── index.ts                 # Monorepo entry (unused at runtime, scaffolding)
└── package.json             # Workspace root
```

### The Core Data Structure

Everything is a `SplitNode` — a discriminated union:

```ts
type SplitNode =
  | { type: 'panel';  id: string; content?: any }
  | { type: 'split';  direction: 'horizontal' | 'vertical';
      first: SplitNode; second: SplitNode; ratio: number }
```

A fresh workspace is a single `panel`. Splitting it produces a `split` node that holds the original panel as `first` and a brand-new panel as `second`, with `ratio: 0.5` (50/50). Because every leaf can be split again, the tree grows recursively without any depth limit.

### The `split()` Function — `packages/core/index.ts`

```ts
export const split = (
  node: SplitNode,
  targetId: string,
  direction: SplitDirection,
  newId: string
): SplitNode => { ... }
```

It walks the tree recursively. When it finds the panel whose `id` matches `targetId`, it wraps it in a new `split` node. All other nodes are returned unchanged. The function is **pure** — no mutation, no side effects. React state (`setTree`) holds the single source of truth.

### The Rust Engine — `packages/engine-rust/src/lib.rs`

Compiled to WASM via `wasm-bindgen`. Currently exports two functions:

| Function | What it does |
|---|---|
| `calculate_optimal_split(count)` | Returns `0.5` for even panel counts, `0.618…` (golden ratio) for odd — aesthetically pleasing asymmetry |
| `solve_physics_layout(panels)` | Placeholder physics solver; scales each panel ratio by 1.1 |

The Rust engine is not yet wired into the React app — it's ready to replace the hardcoded `ratio: 0.5` default in a future iteration.

### UI Components

| Component | File | Role |
|---|---|---|
| `App` | `apps/web/src/main.tsx` | Root state, theme, fullscreen, export |
| `SplittingPanel` | same | Recursive renderer — renders `panel` or `PanelGroup + Panel + PanelResizeHandle` |
| `HeaderButton` | same | Icon + label button in the toolbar |
| `StatusItem` | same | Live status indicators in the header |

**Resize** is handled by `react-resizable-panels` — drag the divider between any two sibling panels to adjust their ratio in real time.

**Theme** toggles by adding/removing `class="dark"` on `<html>`, driven by UnoCSS dark-mode utilities.

**Export** serializes the `tree` state to JSON and triggers a download — the full recursive tree is portable and human-readable.

### Styling

UnoCSS with Attributify preset + Tailwind utilities. Key design tokens live in `uno.config.ts`:

- `bg-panel` / `bg-surface` / `bg-main` — surface colors that adapt to dark mode
- `border-main` — consistent border opacity across themes
- `text-main` — adaptive text color

Typography: **Instrument Serif** (Google Fonts, loaded in `index.css`) for the headline; **Inter** for all UI text.

---

## Beyond — Full Reference

### Prerequisites

- [Bun](https://bun.sh) ≥ 1.x
- [Rust](https://rustup.rs) + `wasm-pack` (only if modifying the engine)

### Installation

```bash
git clone https://github.com/stussysenik/splitting-library.git
cd splitting-library
bun install
```

### Scripts

| Command | What it does |
|---|---|
| `bun run dev` | Start the Vite dev server at `http://localhost:3001` with HMR |
| `bun run --filter web dev` | Equivalent, explicit workspace filter |
| `bun test` | Run tests with Bun's built-in test runner |

### Building the Rust Engine

```bash
cd packages/engine-rust
wasm-pack build --target web
```

Then import the generated `pkg/` directory from the web app. The functions `calculate_optimal_split` and `solve_physics_layout` become available as standard ES module imports.

### Project Conventions

- **No mutation** — all tree operations return new nodes; React state is the single source of truth.
- **Bun everywhere** — no Node.js, no `npm`/`yarn`/`pnpm`. Use `bun` for installs, scripts, and tests.
- **Vite for bundling** in the web app (via `@vitejs/plugin-react` + `unocss/vite`). The root `CLAUDE.md` references Bun's HTML-import server — the web app uses Vite instead, which is intentional for Vite plugin ecosystem compatibility.
- **UnoCSS** — utility classes are generated on-demand; no unused CSS ships to production.
- **Framer Motion** — every panel entry uses `initial/animate` with a subtle scale + translate. Hover states use `whileHover`. Keep animations under 300ms to preserve snappiness.

### Key Files

```
apps/web/src/main.tsx        — entire frontend: App, SplittingPanel, HeaderButton, StatusItem
apps/web/src/index.css       — Google Fonts import, base resets
apps/web/uno.config.ts       — UnoCSS theme tokens and shortcuts
apps/web/vite.config.ts      — Vite config (React + UnoCSS plugins)
packages/core/index.ts       — SplitNode types + split() + updateRatio()
packages/engine-rust/src/lib.rs — WASM layout engine
```

### Roadmap

- [ ] Wire Rust engine's `calculate_optimal_split` into `handleSplit` for automatic golden-ratio layouts
- [ ] Persist layout to `localStorage` so sessions survive page reloads
- [ ] Add panel content slots — let each leaf render arbitrary components, not just a placeholder
- [ ] Keyboard shortcuts: `Ctrl+\` vertical split, `Ctrl+-` horizontal split
- [ ] Drag-to-reorder panels (swap two leaves in the tree)
- [ ] Import a previously exported `.json` config to restore a saved layout

---

© 2026 Splitting Lib — Private Project
