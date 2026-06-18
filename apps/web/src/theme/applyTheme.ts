import { useEffect } from 'react';
import type { ThemeState } from '../state/types';

/**
 * Reflect theme state onto the document root (D7 / RD3). Two orthogonal axes:
 *  - `data-mode="drafting|glossy"` drives the CAD ⟷ glossy token set
 *  - the `dark` class drives the light ⟷ dark axis (kept for existing utilities)
 *
 * Phase 0 wires both attributes through; the full token sets and the FOUC-guard
 * pre-paint script land in Phase 5.
 */
export const applyTheme = (theme: ThemeState): void => {
  const root = document.documentElement;
  root.dataset.mode = theme.mode;
  root.classList.toggle('dark', theme.scheme === 'dark');
  
  localStorage.setItem('splitting-mode', theme.mode);
  localStorage.setItem('splitting-scheme', theme.scheme);
};

export const useApplyTheme = (theme: ThemeState): void => {
  useEffect(() => applyTheme(theme), [theme.mode, theme.scheme]);
};
