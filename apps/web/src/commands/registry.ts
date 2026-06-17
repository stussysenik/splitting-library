import type { Command } from './types';
import { newPanelId } from '../lib/ids';
import { DEVICE_PRESETS } from '../surface/devicePresets';
import { WIREFRAME_TEMPLATES } from '../templates/index';

/**
 * The command registry — the single list every input surface reads from.
 *
 * Phase 0 seeds the structural foundation with the actions whose reducer paths
 * already exist (split, preset splits, theme). Later phases (palette, shortcuts,
 * content, export) register their commands here so nothing is ever mouse-only.
 */
export const commands: Command[] = [
  {
    id: 'split.vertical',
    title: 'Split panel vertically',
    keywords: ['split', 'vertical', 'column', 'divide'],
    group: 'Split',
    shortcut: 'v',
    run: ({ state, dispatch }) =>
      dispatch({ type: 'split', id: state.activeId, dir: 'vertical', newId: newPanelId() }),
  },
  {
    id: 'split.horizontal',
    title: 'Split panel horizontally',
    keywords: ['split', 'horizontal', 'row', 'divide'],
    group: 'Split',
    shortcut: 'h',
    run: ({ state, dispatch }) =>
      dispatch({ type: 'split', id: state.activeId, dir: 'horizontal', newId: newPanelId() }),
  },
  {
    id: 'split.halves',
    title: 'Split in halves',
    keywords: ['split', 'half', 'two', '2', 'equal'],
    group: 'Split',
    shortcut: '⌘2',
    run: ({ state, dispatch }) =>
      dispatch({ type: 'splitEqual', id: state.activeId, dir: 'vertical', n: 2 }),
  },
  {
    id: 'split.thirds',
    title: 'Split in thirds',
    keywords: ['split', 'third', 'three', '3', 'equal'],
    group: 'Split',
    shortcut: '⌘3',
    run: ({ state, dispatch }) =>
      dispatch({ type: 'splitEqual', id: state.activeId, dir: 'vertical', n: 3 }),
  },
  {
    id: 'split.quarters',
    title: 'Split in quarters',
    keywords: ['split', 'quarter', 'four', '4', 'equal'],
    group: 'Split',
    shortcut: '⌘4',
    run: ({ state, dispatch }) =>
      dispatch({ type: 'splitEqual', id: state.activeId, dir: 'vertical', n: 4 }),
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
