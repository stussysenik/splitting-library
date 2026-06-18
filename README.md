# Prototyping & Ideation Engine (PIE)

A high-performance, spatial wireframing and prototyping surface built with React 19, Bun, RxJS, and a recursive layout engine. Create infinite boards on a pannable/zoomable canvas, split panels with precision, fill them with low-fidelity elements, and export clean HTML/CSS.

**▶ Live demo:** **https://pie-studio.vercel.app**
**▶ Run locally:** `bun install && bun run dev` → http://localhost:3001

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Status](https://img.shields.io/badge/status-active-brightgreen)
![Engine](https://img.shields.io/badge/engine-bun-black)
![PWA](https://img.shields.io/badge/PWA-ready-orange)

---

## ⏱️ In one minute — what is this?

PIE is an **infinite canvas for sketching the *structure* of an interface**. Not pixels — structure.

Open the [live demo](https://pie-studio.vercel.app) and you get a "board" (a device frame). Every board is one big panel you can **split into rows or columns**, and each of those panels can split again — infinitely. Into any panel you drop low-fidelity elements (**text, buttons, inputs, boxes, dividers, images**) and nudge them around with magnetic snapping. When the layout feels right, **export it** as clean HTML/CSS, a PNG, or JSON.

Think of it as Figma's spatial freedom married to a CAD-precise splitting engine. Thirty seconds to try it:

1. Hover a panel → click **split** to cut it into columns or rows.
2. Click **＋ text / button / input** in the same toolbar to drop an element.
3. **Double-click** any element to rename it.
4. **🔒 Lock** the camera (bottom-right) once you've framed your shot so you can't lose it.

That's the whole idea. Everything below is just depth.

---

## 🛠️ In ten minutes — how to actually drive it

| You want to… | Do this |
|---|---|
| **Move around** | Drag to pan, ⌘/Ctrl + scroll to zoom. The bottom-right cluster has zoom, recenter, and the lock. |
| **Lock / unlock the view** | Click the **lock** button (bottom-right). It freezes pan + zoom so a board can't drift away; click again to roam freely. It starts **unlocked**. |
| **Split a panel** | Hover it → the floating toolbar shows **split-columns** and **split-rows**. Splits are exact ratios, not eyeballed. |
| **Add elements** | Same toolbar → **text, button, input, box, divider, image**. The palette stays available *even in panels that already have content*, so nested sections are never "finished." |
| **Edit a label** | **Double-click** a text, button, or input element and type. Enter commits, Esc cancels. |
| **Switch / add views** | Top bar: the **view list** (tap a chip to switch), **＋** to add a view, and the **Focus ⇄ All** toggle — Focus fills the screen with one view, All lays every view out together. |
| **Do anything by keyboard** | **⌘K** opens the command palette — every action is registered there. |
| **Change the look** | Toggle **Drafting** (high-contrast CAD style) vs **Glossy** (modern depth); pick an accent color. |
| **Get it out** | **Export** → instant PNG, JSON, or developer-ready HTML/CSS. |

**Why it feels precise:** every element stores concrete values (percent for position, pixels for size), so export never has to re-guess "vibes" into numbers — the numbers are already exact. And because it's a PWA, it's fully offline-capable and installable on mobile.

---

## 🔭 Beyond — the architecture

This is a **Bun monorepo** designed for performance and modularity:

```
splitting-library/
├── apps/
│   └── web/                 # React 19 + RxJS + Framer Motion (the studio UI)
├── packages/
│   ├── core/                # Pure TypeScript tree algebra & snapping logic
│   └── engine-rust/         # Rust/WASM layout engine
└── openspec/                # Specifications & implementation tasks
```

### Reactivity (RxJS)
State lives in a single `BehaviorSubject` (`apps/web/src/state/store.ts`). High-frequency updates — pan, zoom, drag — stay decoupled from the React render cycle, while `useSyncExternalStore` keeps the component tree in sync. The reducer (`state/reducer.ts`) is the one place state changes.

### Infinite viewport
The workspace uses a world-to-screen transform. Pan and zoom only mutate the CSS `transform` of the world layer; the underlying document data never moves. Top and left rulers give pixel-accurate feedback of the world coordinate space.

### Pure algebra at the core
Every tree operation in `packages/core` (split, snap, navigate) is **immutable and side-effect free** — the same input always yields the same output. The UI is a thin, reactive shell over that algebra, which is why behavior is easy to test and export is deterministic.

### Conventions
- **Keyboard first** — every action is registered in `commands/registry.ts` and reachable from the palette.
- **Accessible & touch-ready** — ≥44px touch targets, ARIA where it matters, lock/edit affordances labelled for assistive tech.
- **No FOUC** — inline pre-paint scripts persist the theme across reloads with no flash of unstyled content.

---

## Deployment notes

The live demo is hosted on Vercel (`bun install` → `bun run --cwd apps/web build` → `apps/web/dist`). The Vercel team enforces a git-author seat check, so production deploys are made as plain CLI deploys while `main` stays the authoritative source on GitHub.

---

© 2026 Prototyping & Ideation Engine — Private Project
