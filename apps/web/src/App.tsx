import { useEffect } from 'react';
import { useAppState, appState$ } from './state/store';
import { useApplyTheme } from './theme/applyTheme';
import { useShortcuts } from './shortcuts/useShortcuts';
import { useArrowNav } from './surface/useArrowNav';
import { installFreeFormTracker } from './surface/freeform';
import { WorkspaceCanvas } from './surface/WorkspaceCanvas';
import { Inspector } from './surface/Inspector';
import { CommandPalette } from './palette/CommandPalette';
import { TemplatePicker } from './templates/TemplatePicker';
import { DeviceBar } from './surface/DeviceBar';
import { ViewSwitcher } from './surface/ViewSwitcher';
import { ExportMenu } from './surface/ExportMenu';
import { cn } from './lib/cn';
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { debounceTime } from 'rxjs';

/**
 * Composition root. Subscribes to the RxJS store, reflects theme onto the
 * document, installs the keyboard layers, and renders the infinite canvas.
 */
export const App = () => {
  const state = useAppState();
  useApplyTheme(state.theme);
  useShortcuts();
  useArrowNav();
  useEffect(() => installFreeFormTracker(), []);

  // Convex Persistence (Sync)
  const saveBoard = useMutation(api.boards.saveBoard);
  const updateWorkspace = useMutation(api.boards.updateWorkspace);

  useEffect(() => {
    const sub = appState$.pipe(debounceTime(1000)).subscribe((s) => {
      // Sync active board
      const board = s.boards[s.activeBoardId];
      if (board) {
        saveBoard({
          id: board.id,
          name: board.name,
          tree: board.tree,
          canvasPreset: board.canvasPreset,
          origin: board.origin,
        });
      }

      // Sync global workspace state
      updateWorkspace({
        activeBoardId: s.activeBoardId,
        boardOrder: s.boardOrder,
        viewport: s.viewport,
        theme: s.theme,
      });
    });
    return () => sub.unsubscribe();
  }, [saveBoard, updateWorkspace]);

  const board = state.boards[state.activeBoardId];

  return (
    <div className={cn(
      "fixed inset-0 bg-main text-main font-sans selection:bg-blue-500/30 overflow-hidden flex flex-col",
      state.theme.scheme === 'dark' ? 'dark' : ''
    )}>
      {/* Top bar — logo · view switcher · per-view device. Essentialist: no
          eyebrow wordmark, no version badge, no decorative status. */}
      <div className="h-14 flex items-center justify-between gap-4 px-5 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-b border-zinc-200 dark:border-zinc-800 z-[70]">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-black text-lg tracking-tighter">P</span>
          </div>
          <p className="hidden sm:block text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate max-w-[12ch]">
            {board?.name || 'Loading…'}
          </p>
        </div>

        <ViewSwitcher />

        <div className="shrink-0 flex items-center gap-3">
          {board && (
            <div className="hidden md:block">
              <DeviceBar activePreset={board.canvasPreset} accent={state.theme.accent} />
            </div>
          )}
          <ExportMenu />
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden">
        <WorkspaceCanvas />
        <Inspector />

        <CommandPalette />
        <TemplatePicker />
      </div>
    </div>
  );
};

