import { useEffect } from 'react';
import type { NavDir } from 'core';
import { dispatch, getState } from '../state/store';

const ARROWS: Record<string, NavDir> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

/**
 * True when arrows belong to the focused element, not panel navigation: a
 * text-entry surface (caret movement) or a resize separator (its own native
 * keyboard resize). We must not hijack either.
 */
const ownsArrows = (el: EventTarget | null): boolean => {
  if (!(el instanceof HTMLElement)) return false;
  return (
    el.isContentEditable ||
    el.tagName === 'INPUT' ||
    el.tagName === 'TEXTAREA' ||
    el.getAttribute('role') === 'separator'
  );
};

/**
 * Pointer-free directional panel navigation (spec: panel navigation). Arrow keys
 * move the active selection to the nearest adjacent leaf. Input-safe: ignored
 * while a text element is being edited or focused, so it never competes with
 * caret movement. The full registry-driven shortcut layer (Phase 4) subsumes
 * this; here it keeps the surface independently operable.
 */
export const useArrowNav = (): void => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const dir = ARROWS[e.key];
      if (!dir) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (getState().editingId || ownsArrows(e.target)) return;
      e.preventDefault();
      dispatch({ type: 'navigate', dir });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
};
