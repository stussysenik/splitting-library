import { useEffect } from 'react';
import { snapRatio, type SplitDirection, type SplitPath } from 'core';
import { useAppState, dispatch, getState } from './state/store';
import { useApplyTheme } from './theme/applyTheme';
import { useShortcuts } from './shortcuts/useShortcuts';
import { useArrowNav } from './surface/useArrowNav';
import { installFreeFormTracker } from './surface/freeform';
import { SplittingPanel } from './surface/SplittingPanel';
import { DeviceBar } from './surface/DeviceBar';
import { CommandPalette } from './palette/CommandPalette';
import { TemplatePicker } from './templates/TemplatePicker';
import { newPanelId } from './lib/ids';

/**
 * Commit a dragged ratio: snap to the nearest clean fraction (unless the user
 * held the free-form modifier or snapping is off), persist it to the tree, and
 * return the final ratio so the surface can correct the live layout. Keeping
 * the snap decision here means there is exactly one place that reads the snap
 * config — the surface stays presentational.
 */
const commitRatio = (path: SplitPath, raw: number, freeForm: boolean): number => {
  const { snapEnabled, snapSet } = getState();
  const ratio = !freeForm && snapEnabled ? snapRatio(raw, snapSet) : raw;
  dispatch({ type: 'setRatioAt', path, ratio });
  return ratio;
};

/**
 * Composition root. Subscribes to the RxJS store, reflects theme onto the
 * document, installs the keyboard layers, and renders the centered, letterboxed
 * canvas surface plus the command palette. Holds no state of its own — it wires
 * modules together.
 */
export const App = () => {
  const state = useAppState();
  useApplyTheme(state.theme);
  useShortcuts();
  useArrowNav();
  useEffect(() => installFreeFormTracker(), []);

  const handleSplit = (id: string, dir: SplitDirection) =>
    dispatch({ type: 'split', id, dir, newId: newPanelId() });
  const handleSplitEqual = (id: string, dir: SplitDirection, n: number) =>
    dispatch({ type: 'splitEqual', id, dir, n });
  const handleSelect = (id: string) => dispatch({ type: 'select', id });

  const { canvasPreset } = state;
  const portrait = canvasPreset.height > canvasPreset.width;

  return (
    <div className="fixed inset-0 bg-main text-main font-sans selection:bg-blue-500/30 overflow-hidden transition-colors duration-500">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.02),transparent)] dark:bg-[radial-gradient(circle_at_50%_50%,#1a1a1a,transparent)] opacity-50" />

      <div
        className="relative w-full h-full flex flex-col items-center justify-center gap-3"
        style={{
          padding:
            'max(env(safe-area-inset-top), 1.5rem) max(env(safe-area-inset-right), 1.5rem) max(env(safe-area-inset-bottom), 1.5rem) max(env(safe-area-inset-left), 1.5rem)',
        }}
      >
        <main
          className="relative rounded-3xl overflow-hidden border border-main shadow-2xl dark:shadow-[0_0_100px_-20px_rgba(0,0,0,0.5)] bg-surface p-1.5 transition-all duration-500"
          style={{
            aspectRatio: `${canvasPreset.width} / ${canvasPreset.height}`,
            maxWidth: portrait ? 'min(50%, 420px)' : '100%',
            maxHeight: 'calc(100% - 56px)',
            width: portrait ? undefined : '100%',
          }}
        >
          <SplittingPanel
            node={state.tree}
            activeId={state.activeId}
            onSelect={handleSelect}
            onSplit={handleSplit}
            onSplitEqual={handleSplitEqual}
            onRatioCommit={commitRatio}
            accent={state.theme.accent}
          />
        </main>

        <DeviceBar activePreset={canvasPreset} accent={state.theme.accent} />
      </div>

      <CommandPalette />
      <TemplatePicker />
    </div>
  );
};
