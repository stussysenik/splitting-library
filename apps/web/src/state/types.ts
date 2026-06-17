import type { SplitNode, SplitDirection, PanelElement, SplitPath, NavDir } from 'core';

/**
 * The two orthogonal theming axes (D7 / RD3):
 *  - `mode`   — drafting (CAD / design-artifact, hard corners) ⟷ glossy (rounded, blur)
 *  - `scheme` — light ⟷ dark
 * All four combinations are valid.
 */
export type Mode = 'drafting' | 'glossy';
export type ColorScheme = 'light' | 'dark';

export interface ThemeState {
  mode: Mode;
  scheme: ColorScheme;
}

/**
 * The single application state. This is the one source of truth (design Goal 1):
 * the split tree, which leaf is active, which element is being edited, the theme,
 * and the resize-snapping configuration.
 */
export interface AppState {
  tree: SplitNode;
  activeId: string;
  editingId: string | null;
  theme: ThemeState;
  /** Clean fractions resize snaps to (RD4: extensible by the user). */
  snapSet: number[];
  snapEnabled: boolean;
}

/**
 * The typed action union. Commands are the only writers; they dispatch these and
 * the reducer turns them into `core` calls. Keeping this exhaustive up front
 * (per the no-slicing posture) means later phases wire UI to existing actions
 * rather than reshaping the reducer.
 */
export type Action =
  | { type: 'split'; id: string; dir: SplitDirection; newId: string }
  | { type: 'splitEqual'; id: string; dir: SplitDirection; n: number }
  | { type: 'setRatio'; firstId: string; secondId: string; ratio: number }
  | { type: 'setRatioAt'; path: SplitPath; ratio: number }
  | { type: 'select'; id: string }
  | { type: 'navigate'; dir: NavDir }
  | { type: 'addElement'; panelId: string; element: PanelElement }
  | {
      type: 'updateElement';
      panelId: string;
      elementId: string;
      patch: Partial<Omit<PanelElement, 'id'>>;
    }
  | { type: 'removeElement'; panelId: string; elementId: string }
  | { type: 'setEditing'; id: string | null }
  | { type: 'setMode'; mode: Mode }
  | { type: 'toggleMode' }
  | { type: 'setScheme'; scheme: ColorScheme }
  | { type: 'toggleScheme' }
  | { type: 'setSnapEnabled'; enabled: boolean }
  | { type: 'setSnapSet'; set: number[] }
  | { type: 'setTree'; tree: SplitNode }
  | { type: 'reset' };
