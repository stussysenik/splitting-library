import type { SplitNode, SplitDirection, PanelElement, SplitPath, NavDir } from 'core';

export type Mode = 'drafting' | 'glossy';
export type ColorScheme = 'light' | 'dark';
export type AccentColor = 'blue' | 'violet' | 'emerald' | 'rose' | 'amber' | 'cyan';

export interface ThemeState {
  mode: Mode;
  scheme: ColorScheme;
  accent: AccentColor;
}

/** A named device canvas size. Width/height are the reference pixel dimensions the
 *  frame represents — the canvas letterboxes to these proportions inside the viewport. */
export interface DevicePreset {
  id: string;
  label: string;
  /** Short label shown in the device bar (e.g. "390w"). */
  shortLabel: string;
  width: number;
  height: number;
  /** Lucide icon name to render next to the label. */
  icon: 'smartphone' | 'tablet' | 'monitor';
}

export interface AppState {
  tree: SplitNode;
  activeId: string;
  editingId: string | null;
  theme: ThemeState;
  snapSet: number[];
  snapEnabled: boolean;
  canvasPreset: DevicePreset;
  showTemplatePicker: boolean;
}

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
  | { type: 'setAccent'; accent: AccentColor }
  | { type: 'setSnapEnabled'; enabled: boolean }
  | { type: 'setSnapSet'; set: number[] }
  | { type: 'setTree'; tree: SplitNode }
  | { type: 'setCanvasPreset'; preset: DevicePreset }
  | { type: 'setShowTemplatePicker'; open: boolean }
  | { type: 'reset' };
