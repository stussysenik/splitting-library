# Prototyping & Ideation Engine (PIE)

A high-performance, spatial wireframing and prototyping surface built with React 19, Bun, RxJS, and a recursive layout engine. Create infinite boards on a pannable/zoomable canvas, split panels with precision, and export clean HTML/CSS.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Status](https://img.shields.io/badge/status-active-brightgreen)
![Engine](https://img.shields.io/badge/engine-bun-black)
![PWA](https://img.shields.io/badge/PWA-ready-orange)

---

## The Engine

**What it does:** PIE is a spatial workspace for structural design. You work on an infinite canvas where you can place multiple "boards". Each board is a recursive split-tree that you can subdivide infinitely. Inside panels, you can place low-fidelity wireframe elements (text, buttons, inputs) and arrange them with magnetic spatial snapping.

**Key Features:**
- **Infinite Canvas:** Pan and zoom smoothly around your workspace.
- **Multi-board:** Manage multiple device views or layout explorations in one view.
- **Command Palette:** `Cmd-K` to access every feature via keyboard.
- **Magnetic Snapping:** Align elements to panel edges, centers, and ruler guides.
- **Theming:** Toggle between `Drafting` (high-contrast CAD style) and `Glossy` (modern depth).
- **Export:** Instant PNG, JSON, or clean HTML/CSS code for developers.
- **PWA:** Fully offline-capable and installable on mobile.

**How to run it:**

```bash
bun install
bun run dev          # → http://localhost:3001
```

---

## Architecture

This is a **Bun monorepo** designed for performance and modularity:

```
splitting-library/
├── apps/
│   └── web/                 # React 19 + RxJS + Framer Motion
├── packages/
│   ├── core/                # Pure TypeScript tree algebra & snapping logic
│   └── engine-rust/         # Rust/WASM layout engine
└── openspec/                # Specifications & Implementation tasks
```

### Reactivity (RxJS)
State management uses a single `BehaviorSubject` (in `apps/web/src/state/store.ts`). This allows for high-frequency updates (like pan/zoom/drag) to stay decoupled from the React render cycle, while still using `useSyncExternalStore` for a seamless React experience.

### Infinite Viewport
The workspace uses a world-to-screen coordinate transform. Pan and zoom affect only the CSS `transform` of the world layer, keeping the actual document data stable. Top and left rulers provide pixel-accurate feedback of the world coordinate space.

---

## Project Conventions

- **Pure Algebra:** All tree operations in `packages/core` are immutable and side-effect free.
- **Keyboard First:** Every action is registered in the `commands/registry.ts` and accessible via palette or shortcut.
- **Accessible & Touch-Ready:** All UI components target ≥44px touch targets and follow ARIA guidelines where possible.
- **No FOUC:** Inline pre-paint scripts ensure theme persistence across reloads without a flash of unstyled content.

---

© 2026 Prototyping & Ideation Engine — Private Project
