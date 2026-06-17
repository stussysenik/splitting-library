import {
  split,
  splitEqual,
  updateRatio,
  updateRatioAt,
  nearestPanel,
  addElement,
  updateElement,
  removeElement,
  DEFAULT_SNAP_SET,
  type SplitNode,
} from 'core';
import type { AppState, Action, DevicePreset } from './types';

const ROOT_ID = 'GRID-01';

export const initialTree: SplitNode = { type: 'panel', id: ROOT_ID };

export const DESKTOP_PRESET: DevicePreset = {
  id: 'desktop',
  label: 'Desktop',
  shortLabel: '1440',
  width: 1440,
  height: 900,
  icon: 'monitor',
};

export const initialState: AppState = {
  tree: initialTree,
  activeId: ROOT_ID,
  editingId: null,
  theme: { mode: 'glossy', scheme: 'light', accent: 'blue' },
  snapSet: [...DEFAULT_SNAP_SET],
  snapEnabled: true,
  canvasPreset: DESKTOP_PRESET,
  showTemplatePicker: false,
};

/**
 * Pure state transition. Every mutation routes through a `core` helper so the
 * tree algebra has exactly one implementation. The reducer never reaches into
 * the DOM or generates ids — callers (commands) supply ids so this stays
 * deterministic and testable.
 */
export const reducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'split':
      return {
        ...state,
        tree: split(state.tree, action.id, action.dir, action.newId),
        // keep focus on the freshly created region so the user can act on it
        activeId: action.newId,
      };

    case 'splitEqual':
      return {
        ...state,
        tree: splitEqual(state.tree, action.id, action.dir, action.n),
      };

    case 'setRatio':
      return {
        ...state,
        tree: updateRatio(state.tree, action.firstId, action.secondId, action.ratio),
      };

    case 'setRatioAt':
      return {
        ...state,
        tree: updateRatioAt(state.tree, action.path, action.ratio),
      };

    case 'select':
      return { ...state, activeId: action.id };

    case 'navigate':
      return { ...state, activeId: nearestPanel(state.tree, state.activeId, action.dir) };

    case 'addElement':
      return {
        ...state,
        tree: addElement(state.tree, action.panelId, action.element),
        activeId: action.panelId,
      };

    case 'updateElement':
      return {
        ...state,
        tree: updateElement(state.tree, action.panelId, action.elementId, action.patch),
      };

    case 'removeElement':
      return {
        ...state,
        tree: removeElement(state.tree, action.panelId, action.elementId),
        editingId: state.editingId === action.elementId ? null : state.editingId,
      };

    case 'setEditing':
      return { ...state, editingId: action.id };

    case 'setMode':
      return { ...state, theme: { ...state.theme, mode: action.mode } };

    case 'toggleMode':
      return {
        ...state,
        theme: {
          ...state.theme,
          mode: state.theme.mode === 'glossy' ? 'drafting' : 'glossy',
        },
      };

    case 'setScheme':
      return { ...state, theme: { ...state.theme, scheme: action.scheme } };

    case 'toggleScheme':
      return {
        ...state,
        theme: {
          ...state.theme,
          scheme: state.theme.scheme === 'light' ? 'dark' : 'light',
        },
      };

    case 'setAccent':
      return { ...state, theme: { ...state.theme, accent: action.accent } };

    case 'setSnapEnabled':
      return { ...state, snapEnabled: action.enabled };

    case 'setSnapSet':
      return { ...state, snapSet: action.set };

    case 'setTree':
      return { ...state, tree: action.tree };

    case 'setCanvasPreset':
      return { ...state, canvasPreset: action.preset };

    case 'setShowTemplatePicker':
      return { ...state, showTemplatePicker: action.open };

    case 'reset':
      return initialState;

    default: {
      // exhaustiveness guard — a new action without a case is a type error
      const _never: never = action;
      return state;
    }
  }
};
