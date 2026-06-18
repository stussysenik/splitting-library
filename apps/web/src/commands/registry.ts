import type { Command } from './types';
import { newPanelId, newElementId } from '../lib/ids';
import { DEVICE_PRESETS } from '../surface/devicePresets';
import { WIREFRAME_TEMPLATES } from '../templates/index';
import type { ElementKind } from 'core';
import { exportJson, downloadCode, copyCode } from '../export/json';

const newBoardId = () => `board-${Math.random().toString(36).slice(2, 9)}`;

/**
 * The command registry — the single list every input surface reads from.
 *
 * Phase 0 seeds the structural foundation with the actions whose reducer paths
 * already exist (split, preset splits, theme). Later phases (palette, shortcuts,
 * content, export) register their commands here so nothing is ever mouse-only.
 */
export const commands: Command[] = [
  // ── Board Management ───────────────────────────────────────────────────────
  {
    id: 'board.create',
    title: 'Create new board',
    keywords: ['board', 'new', 'create', 'add'],
    group: 'Board',
    run: ({ state, dispatch }) => {
      const id = newBoardId();
      const lastBoard = state.boards[state.boardOrder[state.boardOrder.length - 1]];
      const origin = lastBoard ? { x: lastBoard.origin.x + lastBoard.canvasPreset.width + 100, y: lastBoard.origin.y } : { x: 0, y: 0 };
      dispatch({
        type: 'addBoard',
        board: {
          id,
          name: 'New Board',
          tree: { type: 'panel', id: `GRID-${id.slice(0, 4)}` },
          canvasPreset: DEVICE_PRESETS[0],
          origin,
        },
      });
    },
  },
  {
    id: 'board.duplicate',
    title: 'Duplicate active board',
    keywords: ['board', 'duplicate', 'copy', 'clone'],
    group: 'Board',
    run: ({ state, dispatch }) => {
      const active = state.boards[state.activeBoardId];
      if (!active) return;
      const id = newBoardId();
      dispatch({
        type: 'addBoard',
        board: {
          ...active,
          id,
          name: `${active.name} (Copy)`,
          origin: { x: active.origin.x, y: active.origin.y + active.canvasPreset.height + 100 },
        },
      });
    },
  },
  {
    id: 'board.delete',
    title: 'Delete active board',
    keywords: ['board', 'delete', 'remove'],
    group: 'Board',
    run: ({ state, dispatch }) => dispatch({ type: 'removeBoard', id: state.activeBoardId }),
  },
  {
    id: 'board.rename',
    title: 'Rename active board',
    keywords: ['board', 'rename', 'title'],
    group: 'Board',
    run: ({ state }) => {
       const newName = prompt('Enter new board name:', state.boards[state.activeBoardId]?.name);
       if (newName) dispatch({ type: 'updateBoard', id: state.activeBoardId, patch: { name: newName } });
    },
  },

  // ── Element Content ────────────────────────────────────────────────────────
  {
    id: 'content.addText',
    title: 'Add Text',
    keywords: ['content', 'add', 'text', 'label', 'type'],
    group: 'Content',
    shortcut: 't',
    run: ({ state, dispatch }) => {
      const elId = newElementId();
      dispatch({
        type: 'addElement',
        panelId: state.selection.ids[0],
        element: {
          id: elId,
          kind: 'text',
          pos: { x: 20, y: 20 },
          size: { w: 120, h: 32 },
          text: 'New Text',
        },
      });
      dispatch({ type: 'setEditing', id: elId });
    },
  },
  {
    id: 'content.addButton',
    title: 'Add Button',
    keywords: ['content', 'add', 'button', 'cta', 'action'],
    group: 'Content',
    shortcut: 'b',
    run: ({ state, dispatch }) =>
      dispatch({
        type: 'addElement',
        panelId: state.selection.ids[0],
        element: {
          id: newElementId(),
          kind: 'button',
          pos: { x: 20, y: 20 },
          size: { w: 100, h: 40 },
          text: 'Button',
        },
      }),
  },
  {
    id: 'content.addInput',
    title: 'Add Input',
    keywords: ['content', 'add', 'input', 'field', 'form'],
    group: 'Content',
    shortcut: 'i',
    run: ({ state, dispatch }) =>
      dispatch({
        type: 'addElement',
        panelId: state.selection.ids[0],
        element: {
          id: newElementId(),
          kind: 'input',
          pos: { x: 20, y: 20 },
          size: { w: 200, h: 44 },
          text: 'Placeholder...',
        },
      }),
  },
  {
    id: 'content.addBox',
    title: 'Add Box / Container',
    keywords: ['content', 'add', 'box', 'rect', 'container', 'frame'],
    group: 'Content',
    shortcut: 'r',
    run: ({ state, dispatch }) =>
      dispatch({
        type: 'addElement',
        panelId: state.selection.ids[0],
        element: {
          id: newElementId(),
          kind: 'box',
          pos: { x: 20, y: 20 },
          size: { w: 100, h: 100 },
        },
      }),
  },
  {
    id: 'content.addDivider',
    title: 'Add Divider',
    keywords: ['content', 'add', 'divider', 'line', 'hr', 'separator'],
    group: 'Content',
    run: ({ state, dispatch }) =>
      dispatch({
        type: 'addElement',
        panelId: state.selection.ids[0],
        element: {
          id: newElementId(),
          kind: 'divider',
          pos: { x: 10, y: 50 },
          size: { w: 280, h: 20 },
        },
      }),
  },
  {
    id: 'content.delete',
    title: 'Delete selected element',
    keywords: ['content', 'delete', 'remove', 'clear'],
    group: 'Content',
    shortcut: 'Backspace',
    run: ({ state, dispatch }) => {
      if (state.editingId) {
        dispatch({ type: 'removeElement', panelId: state.selection.ids[0], elementId: state.editingId });
      }
    },
  },

  // ── Export ────────────────────────────────────────────────────────────────
  {
    id: 'export.json',
    title: 'Export JSON',
    keywords: ['export', 'json', 'save', 'download'],
    group: 'Export',
    run: ({ state }) => exportJson(state.tree),
  },
  {
    id: 'export.code.download',
    title: 'Download HTML/CSS Code',
    keywords: ['export', 'html', 'css', 'code', 'download'],
    group: 'Export',
    run: ({ state }) => downloadCode(state.tree),
  },
  {
    id: 'export.code.copy',
    title: 'Copy HTML/CSS Code',
    keywords: ['export', 'html', 'css', 'code', 'copy'],
    group: 'Export',
    run: ({ state }) => copyCode(state.tree),
  },

  // ── Split Operations ──────────────────────────────────────────────────────
  {
    id: 'split.vertical',
    title: 'Split panel vertically',
    keywords: ['split', 'vertical', 'column', 'divide'],
    group: 'Split',
    shortcut: 'v',
    run: ({ state, dispatch }) =>
      dispatch({ type: 'split', id: state.selection.ids[0], dir: 'vertical', newId: newPanelId() }),
  },
  {
    id: 'split.horizontal',
    title: 'Split panel horizontally',
    keywords: ['split', 'horizontal', 'row', 'divide'],
    group: 'Split',
    shortcut: 'h',
    run: ({ state, dispatch }) =>
      dispatch({ type: 'split', id: state.selection.ids[0], dir: 'horizontal', newId: newPanelId() }),
  },
  {
    id: 'split.halves',
    title: 'Split in halves',
    keywords: ['split', 'half', 'two', '2', 'equal'],
    group: 'Split',
    shortcut: '⌘2',
    run: ({ state, dispatch }) =>
      dispatch({ type: 'splitEqual', id: state.selection.ids[0], dir: 'vertical', n: 2 }),
  },
  {
    id: 'split.thirds',
    title: 'Split in thirds',
    keywords: ['split', 'third', 'three', '3', 'equal'],
    group: 'Split',
    shortcut: '⌘3',
    run: ({ state, dispatch }) =>
      dispatch({ type: 'splitEqual', id: state.selection.ids[0], dir: 'vertical', n: 3 }),
  },
  {
    id: 'split.quarters',
    title: 'Split in quarters',
    keywords: ['split', 'quarter', 'four', '4', 'equal'],
    group: 'Split',
    shortcut: '⌘4',
    run: ({ state, dispatch }) =>
      dispatch({ type: 'splitEqual', id: state.selection.ids[0], dir: 'vertical', n: 4 }),
  },
  {
    id: 'canvas.fit',
    title: 'Zoom to fit',
    keywords: ['zoom', 'fit', 'canvas', 'center'],
    group: 'Canvas',
    shortcut: '⌘0',
    run: () => {}, // Handled by surface
  },
  {
    id: 'theme.toggleMode',
    title: 'Toggle drafting / glossy mode',
    keywords: ['theme', 'mode', 'drafting', 'glossy', 'cad', 'blueprint'],
    group: 'Theme',
    shortcut: '⌘6',
    run: ({ dispatch }) => dispatch({ type: 'toggleMode' }),
  },
  {
    id: 'theme.toggleScheme',
    title: 'Toggle light / dark',
    keywords: ['theme', 'dark', 'light', 'scheme'],
    group: 'Theme',
    run: ({ dispatch }) => dispatch({ type: 'toggleScheme' }),
  },

  // ── Canvas device presets ──────────────────────────────────────────────────
  ...DEVICE_PRESETS.map((preset) => ({
    id: `canvas.preset.${preset.id}`,
    title: `Canvas: ${preset.label} (${preset.width}×${preset.height})`,
    keywords: ['canvas', 'device', 'size', 'preset', preset.label.toLowerCase(), `${preset.width}`],
    group: 'Canvas',
    run: ({ dispatch }: { dispatch: (a: import('../state/types').Action) => void }) =>
      dispatch({ type: 'setCanvasPreset', preset }),
  })),

  // ── Wireframe templates ────────────────────────────────────────────────────
  {
    id: 'template.open',
    title: 'Load wireframe template…',
    keywords: ['template', 'wireframe', 'layout', 'load', 'start'],
    group: 'Templates',
    run: ({ dispatch }) => dispatch({ type: 'setShowTemplatePicker', open: true }),
  },
  ...WIREFRAME_TEMPLATES.map((tpl) => ({
    id: `template.load.${tpl.id}`,
    title: `Template: ${tpl.name}`,
    keywords: ['template', 'wireframe', 'layout', tpl.name.toLowerCase(), ...tpl.description.toLowerCase().split(/[·\s]+/)],
    group: 'Templates',
    run: ({ dispatch }: { dispatch: (a: import('../state/types').Action) => void }) =>
      dispatch({ type: 'setTree', tree: tpl.makeTree() }),
  })),
];
