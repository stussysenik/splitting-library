import type { SplitNode } from 'core';

/**
 * Renders the positioned elements inside a leaf panel (Phase 2 — panel-content).
 * Phase 0 establishes the module boundary; the add/edit/drag/delete UX is built
 * out against the `panel-content` spec next.
 */
export const PanelContentLayer = (_props: { panel: Extract<SplitNode, { type: 'panel' }> }) => {
  return null;
};
