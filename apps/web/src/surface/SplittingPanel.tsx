import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import type { SplitNode, SplitDirection } from 'core';
import { Plus, Layers } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/cn';

/**
 * The recursive surface renderer. A `panel` node renders a leaf region (a
 * canvas); a `split` node renders a resizable group of two children. This is a
 * presentational component — it reads a `SplitNode` and emits split intents via
 * `onSplit`; all state lives in the store.
 *
 * Phase 0 preserves the existing glossy visuals verbatim; theming tokens (RD3)
 * and selection/content (Phases 1–2) layer on in later phases.
 */
export const SplittingPanel = ({
  node,
  onSplit,
}: {
  node: SplitNode;
  onSplit: (id: string, dir: SplitDirection) => void;
}) => {
  if (node.type === 'panel') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        whileHover={{ scale: 1.002 }}
        className="group relative w-full h-full bg-panel backdrop-blur-md border border-main flex items-center justify-center overflow-hidden transition-all hover:bg-zinc-200/50 dark:hover:bg-zinc-900/60 hover:border-blue-500/40 shadow-inner"
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:32px_32px]" />

        {/* Scanline effect */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] dark:bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%]" />

        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="absolute -inset-4 bg-blue-500/5 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="relative text-zinc-700 dark:text-zinc-200 font-mono text-[11px] select-none uppercase tracking-[0.2em] font-semibold transition-colors">
              {node.id}
            </span>
          </div>

          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
            <button
              onClick={() => onSplit(node.id, 'vertical')}
              className="group/btn p-2.5 bg-white/80 dark:bg-zinc-900/80 hover:bg-blue-600 rounded-xl text-zinc-400 dark:text-zinc-500 hover:text-white transition-all border border-zinc-200 dark:border-zinc-800 hover:border-blue-400 shadow-xl backdrop-blur-xl"
              title="Split Vertically"
            >
              <Plus className="w-4 h-4 group-hover/btn:rotate-90 transition-transform duration-300" />
            </button>
            <button
              onClick={() => onSplit(node.id, 'horizontal')}
              className="group/btn p-2.5 bg-white/80 dark:bg-zinc-900/80 hover:bg-emerald-600 rounded-xl text-zinc-400 dark:text-zinc-500 hover:text-white transition-all border border-zinc-200 dark:border-zinc-800 hover:border-emerald-400 shadow-xl backdrop-blur-xl"
              title="Split Horizontally"
            >
              <Layers className="w-4 h-4 group-hover/btn:scale-110 transition-transform duration-300" />
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <PanelGroup orientation={node.direction}>
      <Panel defaultSize={node.ratio * 100}>
        <SplittingPanel node={node.first} onSplit={onSplit} />
      </Panel>
      <PanelResizeHandle className="relative group flex items-center justify-center outline-none">
        <div
          className={cn(
            'transition-all duration-300',
            node.direction === 'vertical' ? 'h-full w-[1px] group-hover:w-[2px]' : 'w-full h-[1px] group-hover:h-[2px]',
            'bg-zinc-200 dark:bg-zinc-800 group-hover:bg-blue-500/50 group-active:bg-blue-500'
          )}
        />

        <div
          className={cn(
            'absolute flex items-center justify-center bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100 shadow-lg dark:shadow-[0_0_15px_rgba(0,0,0,0.5)] z-50',
            node.direction === 'vertical' ? 'w-4 h-10 cursor-col-resize' : 'h-4 w-10 cursor-row-resize'
          )}
        >
          <div
            className={cn(
              'bg-zinc-300 dark:bg-zinc-700 rounded-full transition-colors group-hover:bg-blue-400',
              node.direction === 'vertical' ? 'w-0.5 h-4' : 'h-0.5 w-4'
            )}
          />
          <div className="absolute inset-0 rounded-full bg-blue-500/10 blur-md opacity-0 group-hover:opacity-100 transition-opacity animate-pulse" />
        </div>
      </PanelResizeHandle>
      <Panel>
        <SplittingPanel node={node.second} onSplit={onSplit} />
      </Panel>
    </PanelGroup>
  );
};
