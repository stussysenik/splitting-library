import type { SplitDirection } from 'core';
import { useAppState, dispatch } from './state/store';
import { useApplyTheme } from './theme/applyTheme';
import { useShortcuts } from './shortcuts/useShortcuts';
import { SplittingPanel } from './surface/SplittingPanel';
import { CommandPalette } from './palette/CommandPalette';
import { newPanelId } from './lib/ids';

/**
 * Composition root. Subscribes to the RxJS store, reflects theme onto the
 * document, installs the (Phase 4) shortcut layer, and renders the centered
 * canvas surface plus the (Phase 3) command palette. Kept thin: it wires
 * modules together and holds no logic of its own.
 */
export const App = () => {
  const state = useAppState();
  useApplyTheme(state.theme);
  useShortcuts();

  const handleSplit = (id: string, dir: SplitDirection) =>
    dispatch({ type: 'split', id, dir, newId: newPanelId() });

  return (
    <div className="fixed inset-0 bg-main text-main p-8 font-sans selection:bg-blue-500/30 overflow-hidden transition-colors duration-500">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.02),transparent)] dark:bg-[radial-gradient(circle_at_50%_50%,#1a1a1a,transparent)] opacity-50" />

      <main className="relative w-full h-[calc(100vh-240px)] rounded-3xl overflow-hidden border border-main shadow-2xl dark:shadow-[0_0_100px_-20px_rgba(0,0,0,0.5)] bg-surface p-1.5 transition-all duration-500">
        <SplittingPanel node={state.tree} onSplit={handleSplit} />
      </main>

      <CommandPalette />
    </div>
  );
};
