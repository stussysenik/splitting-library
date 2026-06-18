import type { SplitNode, SplitDirection, PanelElement, SplitPath, NavDir } from 'core';

export type Mode = 'drafting' | 'glossy';
export type ColorScheme = 'light' | 'dark';
export type AccentColor = 'blue' | 'violet' | 'emerald' | 'rose' | 'amber' | 'cyan';

export interface ThemeState {
  mode: Mode;
  scheme: ColorScheme;
  accent: AccentColor;
  sdf: boolean;
}

export interface DevicePreset {
  id: string;
  label: string;
  shortLabel: string;
  width: number;
  height: number;
  icon: 'smartphone' | 'tablet' | 'monitor';
}

export interface Board {
  id: string;
  name: string;
  tree: SplitNode;
  canvasPreset: DevicePreset;
  origin: { x: number; y: number };
  tokensOverride?: Partial<TokenState>;
}

export interface ViewportState {
  pan: { x: number; y: number };
  zoom: number;
  guides: { id: string; orientation: 'horizontal' | 'vertical'; pos: number }[];
}

export interface TokenState {
  colors: Record<string, string>;
  spacing: number[];
  radius: number[];
}

export interface SelectionState {
  scope: 'board' | 'panel' | 'element';
  ids: string[];
}

export interface AppState {
  boards: Record<string, Board>;
  boardOrder: string[];
  activeBoardId: string;
  viewport: ViewportState;
  tokens: TokenState;
  selection: SelectionState;
  editingId: string | null;
  theme: ThemeState;
  snapSet: number[];
  snapEnabled: boolean;
  showTemplatePicker: boolean;
  /**
   * View navigation mode (D11). `focus` shows a single active view filling the
   * work area; `all` shows every view together on the spatial canvas. Switching
   * is a simple list/toggle, not a spatial gesture — kept deliberately minimal.
   */
  workspaceMode: 'focus' | 'all';
  /**
   * Whether the camera (pan + zoom) is frozen. This is intentionally separate
   * from `workspaceMode`: locking is about *holding the perspective still* so a
   * board can't be lost, and applies equally in Focus or All. Defaults to
   * unlocked so the canvas is freely explorable until the user chooses to pin it.
   */
  viewLocked: boolean;
}

export type Action =
  | { type: 'addBoard'; board: Board }
  | { type: 'removeBoard'; id: string }
  | { type: 'setActiveBoard'; id: string }
  | { type: 'updateBoard'; id: string; patch: Partial<Omit<Board, 'id'>> }
  | { type: 'reorderBoards'; order: string[] }
  | { type: 'setViewport'; patch: Partial<ViewportState> }
  | { type: 'setPan'; x: number; y: number }
  | { type: 'setZoom'; zoom: number }
  | { type: 'addGuide'; orientation: 'horizontal' | 'vertical'; pos: number }
  | { type: 'removeGuide'; id: string }
  | { type: 'setSelection'; selection: SelectionState }
  | { type: 'split'; id: string; dir: SplitDirection; newId: string }
  | { type: 'splitEqual'; id: string; dir: SplitDirection; n: number }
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
  | { type: 'removePanel'; panelId: string }
  | { type: 'setEditing'; id: string | null }
  | { type: 'setMode'; mode: Mode }
  | { type: 'toggleMode' }
  | { type: 'setScheme'; scheme: ColorScheme }
  | { type: 'toggleScheme' }
  | { type: 'setAccent'; accent: AccentColor }
  | { type: 'setSdf'; enabled: boolean }
  | { type: 'toggleSdf' }
  | { type: 'setSnapEnabled'; enabled: boolean }
  | { type: 'setTree'; tree: SplitNode }
  | { type: 'setCanvasPreset'; preset: DevicePreset }
  | { type: 'setShowTemplatePicker'; open: boolean }
  | { type: 'setWorkspaceMode'; mode: 'focus' | 'all' }
  | { type: 'toggleViewLock' }
  | { type: 'resetView' }
  | { type: 'reset' };
