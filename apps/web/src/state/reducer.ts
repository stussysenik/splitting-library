import {
  split,
  splitEqual,
  updateRatioAt,
  nearestPanel,
  addElement,
  updateElement,
  removeElement,
  removePanel,
  panelIds,
  DEFAULT_SNAP_SET,
  type SplitNode,
} from 'core';
import type { AppState, Action, DevicePreset, Board } from './types';

const ROOT_ID = 'GRID-01';
const DEFAULT_BOARD_ID = 'board-default';

export const initialTree: SplitNode = { type: 'panel', id: ROOT_ID };

export const DESKTOP_PRESET: DevicePreset = {
  id: 'desktop',
  label: 'Desktop',
  shortLabel: '1440',
  width: 1440,
  height: 900,
  icon: 'monitor',
};

const defaultBoard: Board = {
  id: DEFAULT_BOARD_ID,
  name: 'Main Board',
  tree: initialTree,
  canvasPreset: DESKTOP_PRESET,
  origin: { x: 0, y: 0 },
};

export const initialState: AppState = {
  boards: { [DEFAULT_BOARD_ID]: defaultBoard },
  boardOrder: [DEFAULT_BOARD_ID],
  activeBoardId: DEFAULT_BOARD_ID,
  viewport: { pan: { x: 0, y: 0 }, zoom: 1, guides: [] },
  tokens: { colors: {}, spacing: [4, 8, 16, 24, 32], radius: [4, 8, 12] },
  selection: { scope: 'panel', ids: [ROOT_ID] },
  editingId: null,
  theme: { mode: 'glossy', scheme: 'light', accent: 'blue', sdf: false },
  snapSet: [...DEFAULT_SNAP_SET],
  snapEnabled: true,
  showTemplatePicker: false,
  workspaceMode: 'focus',
  viewLocked: false,
};

/** Helper to update the active board's tree. */
const updateActiveTree = (state: AppState, fn: (tree: SplitNode) => SplitNode): AppState => {
  const board = state.boards[state.activeBoardId];
  if (!board) return state;
  return {
    ...state,
    boards: {
      ...state.boards,
      [state.activeBoardId]: { ...board, tree: fn(board.tree) },
    },
  };
};

export const reducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'addBoard':
      return {
        ...state,
        boards: { ...state.boards, [action.board.id]: action.board },
        boardOrder: [...state.boardOrder, action.board.id],
        activeBoardId: action.board.id,
      };

    case 'removeBoard': {
      const { [action.id]: _, ...remainingBoards } = state.boards;
      const remainingOrder = state.boardOrder.filter((id) => id !== action.id);
      if (remainingOrder.length === 0) return state; // last board stays
      return {
        ...state,
        boards: remainingBoards,
        boardOrder: remainingOrder,
        activeBoardId: state.activeBoardId === action.id ? remainingOrder[0] : state.activeBoardId,
      };
    }

    case 'setActiveBoard':
      return { ...state, activeBoardId: action.id };

    case 'updateBoard':
      return {
        ...state,
        boards: {
          ...state.boards,
          [action.id]: { ...state.boards[action.id], ...action.patch },
        },
      };

    case 'reorderBoards':
      return { ...state, boardOrder: action.order };

    case 'setViewport':
      return { ...state, viewport: { ...state.viewport, ...action.patch } };

    case 'setPan':
      return { ...state, viewport: { ...state.viewport, pan: { x: action.x, y: action.y } } };

    case 'setZoom':
      return { ...state, viewport: { ...state.viewport, zoom: action.zoom } };

    case 'addGuide':
      return {
        ...state,
        viewport: {
          ...state.viewport,
          guides: [
            ...state.viewport.guides,
            { id: `guide-${Date.now()}`, orientation: action.orientation, pos: action.pos },
          ],
        },
      };

    case 'removeGuide':
      return {
        ...state,
        viewport: {
          ...state.viewport,
          guides: state.viewport.guides.filter((g) => g.id !== action.id),
        },
      };

    case 'setSelection':
      return { ...state, selection: action.selection };

    case 'split':
      return updateActiveTree(state, (tree) => split(tree, action.id, action.dir, action.newId));

    case 'splitEqual':
      return updateActiveTree(state, (tree) => splitEqual(tree, action.id, action.dir, action.n));

    case 'setRatioAt':
      return updateActiveTree(state, (tree) => updateRatioAt(tree, action.path, action.ratio));

    case 'select': {
      const board = state.boards[state.activeBoardId];
      if (!board) return state;
      return {
        ...state,
        selection: { scope: 'panel', ids: [action.id] },
      };
    }

    case 'navigate': {
      const board = state.boards[state.activeBoardId];
      if (!board) return state;
      const activeId = state.selection.ids[0] || ROOT_ID;
      return {
        ...state,
        selection: { scope: 'panel', ids: [nearestPanel(board.tree, activeId, action.dir)] },
      };
    }

    case 'addElement':
      return updateActiveTree(state, (tree) => addElement(tree, action.panelId, action.element));

    case 'updateElement':
      return updateActiveTree(state, (tree) =>
        updateElement(tree, action.panelId, action.elementId, action.patch)
      );

    case 'removeElement':
      return updateActiveTree(state, (tree) =>
        removeElement(tree, action.panelId, action.elementId)
      );

    case 'removePanel': {
      const board = state.boards[state.activeBoardId];
      if (!board) return state;
      const nextTree = removePanel(board.tree, action.panelId);
      if (nextTree === board.tree) return state; // root panel — no-op
      // Move selection to a surviving panel if the removed one was selected.
      const survivors = panelIds(nextTree);
      const stillValid = state.selection.ids[0] && survivors.includes(state.selection.ids[0]);
      return {
        ...state,
        boards: { ...state.boards, [state.activeBoardId]: { ...board, tree: nextTree } },
        selection: stillValid
          ? state.selection
          : { scope: 'panel', ids: [survivors[0]] },
      };
    }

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

    case 'setSdf':
      return { ...state, theme: { ...state.theme, sdf: action.enabled } };

    case 'toggleSdf':
      return { ...state, theme: { ...state.theme, sdf: !state.theme.sdf } };

    case 'setSnapEnabled':
      return { ...state, snapEnabled: action.enabled };

    case 'setTree':
      return updateActiveTree(state, () => action.tree);

    case 'setCanvasPreset': {
      const board = state.boards[state.activeBoardId];
      if (!board) return state;
      return {
        ...state,
        boards: {
          ...state.boards,
          [state.activeBoardId]: { ...board, canvasPreset: action.preset },
        },
      };
    }

    case 'setShowTemplatePicker':
      return { ...state, showTemplatePicker: action.open };

    case 'setWorkspaceMode':
      return { ...state, workspaceMode: action.mode };

    case 'toggleViewLock':
      return { ...state, viewLocked: !state.viewLocked };

    case 'resetView':
      return {
        ...state,
        viewport: { ...state.viewport, pan: { x: 0, y: 0 }, zoom: 1 },
      };

    case 'reset':
      return initialState;

    default: {
      const _never: never = action;
      return state;
    }
  }
};
