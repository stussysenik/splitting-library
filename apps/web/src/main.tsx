import 'virtual:uno.css';
import './index.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ConvexProvider, ConvexReactClient } from "convex/react";

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string);

/**
 * Entry point. Kept intentionally thin (D9): mount the composition root. All
 * structure, state, and behavior live in their focused modules under `src/`.
 */
const root = createRoot(document.getElementById('root')!);
root.render(
  <ConvexProvider client={convex}>
    <App />
  </ConvexProvider>
);
