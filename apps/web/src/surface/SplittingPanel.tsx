import { useRef } from 'react';
import {
  Panel,
  Group as PanelGroup,
  Separator as PanelResizeHandle,
  type GroupImperativeHandle,
  type Layout,
} from 'react-resizable-panels';
import type { SplitNode, SplitDirection, SplitPath } from 'core';
import { Plus, Layers } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/cn';
import { freeForm } from './freeform';

/** What the surface needs from the app to render and emit intents. */
interface SurfaceProps {
  /** Leaf currently selected; gets the high-contrast focus treatment. */
  activeId: string;
  onSelect: (id: string) => void;
  onSplit: (id: string, dir: SplitDirection) => void;
  /** Parametric preset split (½ / ⅓ / ¼) wired to core `splitEqual`. */
  onSplitEqual: (id: string, dir: SplitDirection, n: number) => void;
  /**
   * Commit a resized ratio for the split at `path`. The app applies snapping
   * (honoring the free-form flag) and returns the *final* ratio so the surface
   * can correct the live layout to the snapped value.
   */
  onRatioCommit: (path: SplitPath, rawRatio: number, freeForm: boolean) => number;
}

/**
 * The recursive surface renderer. A `panel` node renders a leaf region (an
 * addressable canvas); a `split` node renders a resizable group of two children.
 * Presentational + intent-emitting only — all state lives in the store.
 *
 * Phase 1 layers selection (tap-to-focus with high-contrast ring), touch-grade
 * resize handles with live snapping, and preset splits onto the Phase 0 visuals.
 */
export const SplittingPanel = ({
  node,
  path = [],
  ...props
}: SurfaceProps & { node: SplitNode; path?: SplitPath }) => {
  if (node.type === 'panel') {
    return <LeafPanel node={node} {...props} />;
  }

  return <SplitGroup node={node} path={path} {...props} />;
};

// ---------------------------------------------------------------------------

const LeafPanel = ({
  node,
  activeId,
  onSelect,
  onSplit,
  onSplitEqual,
}: SurfaceProps & { node: Extract<SplitNode, { type: 'panel' }> }) => {
  const active = node.id === activeId;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{ scale: 1.002 }}
      onPointerDown={() => onSelect(node.id)}
      role="button"
      aria-pressed={active}
      tabIndex={0}
      className={cn(
        'group relative w-full h-full bg-panel backdrop-blur-md flex items-center justify-center overflow-hidden cursor-pointer transition-all shadow-inner outline-none',
        'hover:bg-zinc-200/50 dark:hover:bg-zinc-900/60',
        // High-contrast focus treatment for the active panel (spec: selection)
        active
          ? 'ring-2 ring-inset ring-blue-600 dark:ring-blue-400 border border-blue-600/60 dark:border-blue-400/60 bg-blue-500/[0.04]'
          : 'border border-main hover:border-blue-500/40'
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:32px_32px]" />

      {/* Scanline effect */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] dark:bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%]" />

      <div className="relative flex flex-col items-center gap-4">
        <span
          className={cn(
            'font-mono text-[11px] select-none uppercase tracking-[0.2em] font-semibold transition-colors',
            // ≥7:1 contrast at rest (lessons.md): dark ink on light, light ink on dark
            active
              ? 'text-blue-700 dark:text-blue-300'
              : 'text-zinc-700 dark:text-zinc-200'
          )}
        >
          {node.id}
        </span>

        <div className="flex flex-col items-center gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
          <div className="flex gap-2">
            <button
              onClick={() => onSplit(node.id, 'horizontal')}
              className="group/btn p-2.5 bg-white/90 dark:bg-zinc-900/90 hover:bg-blue-600 rounded-xl text-zinc-700 dark:text-zinc-200 hover:text-white transition-all border border-zinc-300 dark:border-zinc-700 hover:border-blue-400 shadow-xl backdrop-blur-xl"
              title="Split into columns"
            >
              <Plus className="w-4 h-4 group-hover/btn:rotate-90 transition-transform duration-300" />
            </button>
            <button
              onClick={() => onSplit(node.id, 'vertical')}
              className="group/btn p-2.5 bg-white/90 dark:bg-zinc-900/90 hover:bg-emerald-600 rounded-xl text-zinc-700 dark:text-zinc-200 hover:text-white transition-all border border-zinc-300 dark:border-zinc-700 hover:border-emerald-400 shadow-xl backdrop-blur-xl"
              title="Split into rows"
            >
              <Layers className="w-4 h-4 group-hover/btn:scale-110 transition-transform duration-300" />
            </button>
          </div>

          {/* Parametric preset splits (spec: parametric preset splits) */}
          <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold">
            <span className="text-zinc-500 dark:text-zinc-400 pr-0.5 select-none">cols</span>
            {[2, 3, 4].map((n) => (
              <button
                key={n}
                onClick={() => onSplitEqual(node.id, 'horizontal', n)}
                className="px-2 py-1 bg-white/90 dark:bg-zinc-900/90 hover:bg-blue-600 rounded-lg text-zinc-700 dark:text-zinc-200 hover:text-white transition-all border border-zinc-300 dark:border-zinc-700 hover:border-blue-400 shadow-md backdrop-blur-xl"
                title={`Split into ${n} equal columns`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ---------------------------------------------------------------------------

const SplitGroup = ({
  node,
  path,
  onRatioCommit,
  ...props
}: SurfaceProps & {
  node: Extract<SplitNode, { type: 'split' }>;
  path: SplitPath;
}) => {
  const groupRef = useRef<GroupImperativeHandle | null>(null);

  // Stable per-position keys so the layout map and React identity hold across
  // re-renders (path is fixed for a given slot in the tree).
  const base = path.length ? path.join('-') : 'root';
  const firstKey = `${base}.0`;
  const secondKey = `${base}.1`;

  const handleLayoutChanged = (layout: Layout) => {
    const pct = layout[firstKey];
    if (pct == null) return;
    const raw = pct / 100;
    const final = onRatioCommit(path, raw, freeForm.active);
    // If snapping moved the value, correct the live layout to the exact fraction.
    if (groupRef.current && Math.abs(final - raw) > 0.001) {
      groupRef.current.setLayout({
        [firstKey]: final * 100,
        [secondKey]: (1 - final) * 100,
      });
    }
  };

  return (
    <PanelGroup
      groupRef={groupRef}
      orientation={node.direction}
      defaultLayout={{ [firstKey]: node.ratio * 100, [secondKey]: (1 - node.ratio) * 100 }}
      onLayoutChanged={handleLayoutChanged}
      // 44px coarse hit target for touch; tighter for a mouse (spec: touch resize)
      resizeTargetMinimumSize={{ coarse: 44, fine: 12 }}
    >
      <Panel id={firstKey} defaultSize={node.ratio * 100}>
        <SplittingPanel node={node.first} path={[...path, 'first']} onRatioCommit={onRatioCommit} {...props} />
      </Panel>
      <PanelResizeHandle
        id={`${base}.sep`}
        className="relative group flex items-center justify-center outline-none touch-none"
      >
        <div
          className={cn(
            'transition-all duration-300',
            node.direction === 'horizontal' ? 'h-full w-[1px] group-hover:w-[2px]' : 'w-full h-[1px] group-hover:h-[2px]',
            'bg-zinc-200 dark:bg-zinc-800 group-hover:bg-blue-500/50 group-active:bg-blue-500'
          )}
        />

        <div
          className={cn(
            'absolute flex items-center justify-center bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100 shadow-lg dark:shadow-[0_0_15px_rgba(0,0,0,0.5)] z-50',
            node.direction === 'horizontal' ? 'w-4 h-10 cursor-col-resize' : 'h-4 w-10 cursor-row-resize'
          )}
        >
          <div
            className={cn(
              'bg-zinc-400 dark:bg-zinc-600 rounded-full transition-colors group-hover:bg-blue-400',
              node.direction === 'horizontal' ? 'w-0.5 h-4' : 'h-0.5 w-4'
            )}
          />
          <div className="absolute inset-0 rounded-full bg-blue-500/10 blur-md opacity-0 group-hover:opacity-100 transition-opacity animate-pulse" />
        </div>
      </PanelResizeHandle>
      <Panel id={secondKey}>
        <SplittingPanel node={node.second} path={[...path, 'second']} onRatioCommit={onRatioCommit} {...props} />
      </Panel>
    </PanelGroup>
  );
};
