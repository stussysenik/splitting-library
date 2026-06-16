# Splitting — Dimensional Interface Core

A high-performance dimensional interface core built with React, Bun, and Rust. Splitting allows for dynamic, recursive layout partitioning with a focus on aesthetic precision and human-centric design.

![Version](https://img.shields.io/badge/version-1.0.0--alpha-blue)
![Status](https://img.shields.io/badge/status-active-emerald)
![Engine](https://img.shields.io/badge/engine-bun-black)

## ✨ Features

- **Recursive Partitioning:** Deeply nested layouts using a high-performance splitting core.
- **Human-Centric Design:** Elegant typography (Inter & Instrument Serif) and curated human-oriented iconography.
- **Dimensional Control:** Fullscreen mode for immersive layout manipulation.
- **Configuration Export:** Save your layout architectures as portable JSON configurations.
- **Adaptive UI:** Fully responsive, dark-mode first interface with scanline effects and holographic aesthetics.

## 🏗️ Architecture

This is a monorepo managed with [Bun](https://bun.sh):

- `apps/web`: The React 19 frontend application (Vite, UnoCSS, Framer Motion).
- `packages/core`: The shared TypeScript logic for tree manipulation and splitting.
- `packages/engine-rust`: High-performance Rust engine for advanced layout calculations.

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh) installed on your machine.
- (Optional) [Rust](https://rust-lang.org) for engine development.

### Installation

```bash
bun install
```

### Development

Start the web application:

```bash
bun run --filter web dev
```

The app will be available at `http://localhost:3001`.

## 🛠️ Tech Stack

- **Runtime:** Bun
- **Frontend:** React 19, Vite
- **Styling:** UnoCSS (Uno, Attributify presets)
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **Typography:** Instrument Serif (Google Fonts), Inter
- **State:** React Hooks + Recursive Tree Structures

## 📄 License

Private Project — © 2026 Splitting Lib.
