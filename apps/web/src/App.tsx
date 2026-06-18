import { useEffect } from 'react';
import { Target } from 'lucide-react';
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
      {/* Top Navigation / Status Bar */}
      <div className="h-14 flex items-center justify-between px-6 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-b border-zinc-200 dark:border-zinc-800 z-[70]">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-black text-lg tracking-tighter">P</span>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500">Workspace</h1>
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{board?.name || 'Loading...'}</p>
          </div>
        </div>

        {board && <DeviceBar activePreset={board.canvasPreset} accent={state.theme.accent} />}

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[10px] font-black uppercase tracking-widest text-zinc-500">
            v1.0.0-PRO
          </div>
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden">
        <WorkspaceCanvas />
        <Inspector />
        
        <CommandPalette />
        <TemplatePicker />
      </div>

      {/* Persistence & Spatial Status */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-[80]">
        <div className="px-4 py-2 bg-zinc-900/90 dark:bg-white/90 backdrop-blur-xl rounded-full border border-white/10 dark:border-black/10 shadow-2xl flex items-center gap-3">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white dark:text-zinc-900">Cloud Sync Active</span>
        </div>

        {state.theme.sdf && (
          <div className="px-4 py-2 bg-blue-600/90 backdrop-blur-xl rounded-full border border-white/20 shadow-2xl flex items-center gap-3">
            <Target size={12} className="text-white" />
            <span className="text-[10px] font-black font-mono text-white uppercase tracking-widest">
              SDF RENDERING ENGINE ACTIVE
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

