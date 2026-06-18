import { Plus } from 'lucide-react';
import { useAppState, dispatch } from '../state/store';
import { DEVICE_PRESETS } from './devicePresets';
import { cn } from '../lib/cn';

/**
 * The view switcher — the single, list-based way to move between views (D11).
 *
 * Teaching note (information architecture): navigation is deliberately *flat and
 * legible* rather than spatial. A view is just the active board; switching is a
 * tap on a named chip — "switch one view out for another" — with an explicit
 * `n / N` position so you always know where you are in the story. The
 * Focus ⇄ All toggle is the only mode control: Focus edits one view full-bleed,
 * All lays every view out together. No tabs chrome, no hidden gestures.
 */

const newBoardId = () => `board-${Math.random().toString(36).slice(2, 9)}`;

export const ViewSwitcher = () => {
  const { boards, boardOrder, activeBoardId, workspaceMode } = useAppState();
  const activeIndex = boardOrder.indexOf(activeBoardId);

  const addView = () => {
    const id = newBoardId();
    const last = boards[boardOrder[boardOrder.length - 1]];
    const origin = last
      ? { x: last.origin.x + last.canvasPreset.width + 120, y: last.origin.y }
      : { x: 0, y: 0 };
    dispatch({
      type: 'addBoard',
      board: {
        id,
        name: `View ${boardOrder.length + 1}`,
        tree: { type: 'panel', id: `GRID-${id.slice(0, 4)}` },
        canvasPreset: last?.canvasPreset ?? DEVICE_PRESETS[0],
        origin,
      },
    });
  };

  return (
    <div className="flex items-center gap-3">
      {/* Focus ⇄ All — the one mode control */}
      <div className="flex items-center p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
        {(['focus', 'all'] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => dispatch({ type: 'setWorkspaceMode', mode })}
            aria-pressed={workspaceMode === mode}
            className={cn(
              'px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide transition-colors',
              workspaceMode === mode
                ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            )}
          >
            {mode === 'focus' ? 'Focus' : 'All'}
          </button>
        ))}
      </div>

      {/* The view list — switch one view out for another */}
      <div className="flex items-center gap-1 max-w-[40vw] overflow-x-auto no-scrollbar">
        {boardOrder.map((id) => {
          const board = boards[id];
          if (!board) return null;
          const active = id === activeBoardId;
          return (
            <button
              key={id}
              onClick={() => dispatch({ type: 'setActiveBoard', id })}
              aria-pressed={active}
              title={board.name}
              className={cn(
                'px-3 py-1 rounded-md text-[12px] font-semibold whitespace-nowrap transition-colors border',
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-transparent text-zinc-600 dark:text-zinc-300 border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800'
              )}
            >
              {board.name}
            </button>
          );
        })}

        <button
          onClick={addView}
          title="Add view"
          className="ml-0.5 p-1.5 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <Plus size={15} />
        </button>
      </div>

      {/* Position in the story — always know where you are */}
      <span className="text-[11px] font-mono font-bold text-zinc-500 dark:text-zinc-400 tabular-nums">
        {activeIndex + 1} / {boardOrder.length}
      </span>
    </div>
  );
};
