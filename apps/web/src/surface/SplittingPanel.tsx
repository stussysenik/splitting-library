import { useRef } from 'react';
import {
  Panel,
  Group as PanelGroup,
  Separator as PanelResizeHandle,
  type GroupImperativeHandle,
  type Layout,
} from 'react-resizable-panels';
import type { SplitNode, SplitDirection, SplitPath } from 'core';
import { Rows2, Columns2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/cn';
import { freeForm } from './freeform';
import type { AccentColor } from '../state/types';
import { ACCENT_MAP } from '../theme/accentConfig';
import { PanelContentLayer } from '../content/PanelContentLayer';

interface SurfaceProps {
  activeId: string;
  onSelect: (id: string) => void;
  onSplit: (id: string, dir: SplitDirection) => void;
  onSplitEqual: (id: string, dir: SplitDirection, n: number) => void;
  onRatioCommit: (path: SplitPath, rawRatio: number, freeForm: boolean) => number;
  accent: AccentColor;
}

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
  accent,
}: SurfaceProps & { node: Extract<SplitNode, { type: 'panel' }> }) => {
  const active = node.id === activeId;
  const a = ACCENT_MAP[accent];
  const isEmpty = !node.content?.length;
  const [hoverDir, setHoverDir] = useRef<SplitDirection | null>(null).current;
  // wait, I can't use useRef like that for re-renders. I'll use useState.
  // Actually, I'll use a local state.

  return <LeafPanelContent {...{ node, activeId, onSelect, onSplit, onSplitEqual, accent }} />;
};

const LeafPanelContent = ({
  node,
  activeId,
  onSelect,
  onSplit,
  onSplitEqual,
  accent,
}: SurfaceProps & { node: Extract<SplitNode, { type: 'panel' }> }) => {
  const [hoverDir, setHoverDir] = useRef<SplitDirection | null>(null).current;
  // I will use useState instead.
  const [activeHover, setActiveHover] = useState<SplitDirection | null>(null);

  const active = node.id === activeId;
  const a = ACCENT_MAP[accent];
  const isEmpty = !node.content?.length;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      onPointerDown={() => onSelect(node.id)}
      role="button"
      aria-pressed={active}
      tabIndex={0}
      className={cn(
        'group relative w-full h-full bg-panel backdrop-blur-md flex items-center justify-center overflow-hidden cursor-pointer transition-all shadow-inner outline-none',
        'hover:bg-zinc-200/30 dark:hover:bg-zinc-900/40',
        active
          ? `ring-2 ring-inset ${a.ring} border ${a.border} ${a.bg}`
          : `border border-main ${a.hoverBorder}`
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:32px_32px]" />

      {/* Content Layer */}
      <PanelContentLayer panel={node} />

      {/* Preview Line */}
      <AnimatePresence>
        {activeHover === 'horizontal' && (
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0, scaleX: 0 }}
            className="absolute inset-y-0 left-1/2 w-0.5 bg-blue-500/30 dark:bg-blue-400/30 z-0 origin-center pointer-events-none"
          />
        )}
        {activeHover === 'vertical' && (
          <motion.div
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            className="absolute inset-x-0 top-1/2 h-0.5 bg-blue-500/30 dark:bg-blue-400/30 z-0 origin-center pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Deterministic Split Interface (The Act) */}
      {isEmpty ? (
        <div className="absolute inset-0 flex flex-col sm:flex-row p-6 gap-6 z-10">
          <button
            onMouseEnter={() => setActiveHover('horizontal')}
            onMouseLeave={() => setActiveHover(null)}
            onClick={(e) => { e.stopPropagation(); onSplit(node.id, 'horizontal'); }}
            className={cn(
              'flex-1 flex flex-col items-center justify-center gap-4 rounded-[2rem] border-2 border-dashed transition-all group/btn relative overflow-hidden',
              'border-zinc-200 dark:border-zinc-800 hover:border-blue-400/50 dark:hover:border-blue-500/50',
              'bg-white/5 dark:bg-black/5 hover:bg-white/60 dark:hover:bg-black/30 hover:shadow-2xl hover:shadow-blue-500/10',
              active ? 'opacity-100' : 'opacity-40 hover:opacity-100'
            )}
          >
            <div className={cn(
              'p-6 rounded-3xl bg-zinc-100 dark:bg-zinc-800 transition-all group-hover/btn:scale-110 group-hover/btn:rotate-90 group-hover/btn:shadow-xl',
              active && a.btnBg
            )}>
              <Columns2 size={32} className={active ? 'text-white' : 'text-zinc-500'} />
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500 mb-1">Split into</span>
              <span className="text-sm font-black uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-300">Columns</span>
            </div>
          </button>

          <button
            onMouseEnter={() => setActiveHover('vertical')}
            onMouseLeave={() => setActiveHover(null)}
            onClick={(e) => { e.stopPropagation(); onSplit(node.id, 'vertical'); }}
            className={cn(
              'flex-1 flex flex-col items-center justify-center gap-4 rounded-[2rem] border-2 border-dashed transition-all group/btn relative overflow-hidden',
              'border-zinc-200 dark:border-zinc-800 hover:border-blue-400/50 dark:hover:border-blue-500/50',
              'bg-white/5 dark:bg-black/5 hover:bg-white/60 dark:hover:bg-black/30 hover:shadow-2xl hover:shadow-blue-500/10',
              active ? 'opacity-100' : 'opacity-40 hover:opacity-100'
            )}
          >
            <div className={cn(
              'p-6 rounded-3xl bg-zinc-100 dark:bg-zinc-800 transition-all group-hover/btn:scale-110 group-hover/btn:shadow-xl',
              active && a.btnBg
            )}>
              <Rows2 size={32} className={active ? 'text-white' : 'text-zinc-500'} />
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-500 mb-1">Split into</span>
              <span className="text-sm font-black uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-300">Rows</span>
            </div>
          </button>

          {/* Equal split floating bar */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl rounded-[1.5rem] px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 shadow-2xl opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0 z-20">
             <span className="text-[10px] font-black text-zinc-400 px-3 border-r border-zinc-100 dark:border-zinc-800 mr-2 tracking-tighter">MULTI-SPLIT</span>
             {([2, 3, 4] as const).map((n) => (
              <button
                key={n}
                onClick={(e) => { e.stopPropagation(); onSplitEqual(node.id, 'horizontal', n); }}
                className={cn(
                  'w-11 h-10 text-xs font-black rounded-2xl transition-all',
                  'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-main',
                  a.btnHoverBg
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative flex flex-col items-center gap-3 pointer-events-none z-10">
          <span
            className={cn(
              'font-mono text-[11px] select-none uppercase tracking-[0.2em] font-semibold transition-colors opacity-20',
              active ? a.text : 'text-zinc-500 dark:text-zinc-400'
            )}
          >
            {node.id}
          </span>

          <div className="flex flex-col items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-y-1 group-hover:translate-y-0 pointer-events-auto">
            <div className="flex gap-1.5">
              <button
                onMouseEnter={() => setActiveHover('vertical')}
                onMouseLeave={() => setActiveHover(null)}
                onClick={(e) => { e.stopPropagation(); onSplit(node.id, 'vertical'); }}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium',
                  'bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl shadow-lg border',
                  'border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200',
                  'transition-all', a.btnHoverBg, a.btnHoverBorder, 'hover:text-white'
                )}
                title="Split into rows"
              >
                <Rows2 size={13} />
              </button>
              <button
                onMouseEnter={() => setActiveHover('horizontal')}
                onMouseLeave={() => setActiveHover(null)}
                onClick={(e) => { e.stopPropagation(); onSplit(node.id, 'horizontal'); }}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium',
                  'bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl shadow-lg border',
                  'border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200',
                  'transition-all', a.btnHoverBg, a.btnHoverBorder, 'hover:text-white'
                )}
                title="Split into columns"
              >
                <Columns2 size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

// ---------------------------------------------------------------------------

const SplitGroup = ({
  node,
  path,
  accent,
  onRatioCommit,
  ...props
}: SurfaceProps & {
  node: Extract<SplitNode, { type: 'split' }>;
  path: SplitPath;
}) => {
  const groupRef = useRef<GroupImperativeHandle | null>(null);
  const a = ACCENT_MAP[accent];

  const base = path.length ? path.join('-') : 'root';
  const firstKey = `${base}.0`;
  const secondKey = `${base}.1`;

  const handleLayoutChanged = (layout: Layout) => {
    const pct = layout[firstKey];
    if (pct == null) return;
    const raw = pct / 100;
    const final = onRatioCommit(path, raw, freeForm.active);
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
      resizeTargetMinimumSize={{ coarse: 44, fine: 12 }}
    >
      <Panel id={firstKey} defaultSize={node.ratio * 100}>
        <SplittingPanel node={node.first} path={[...path, 'first']} accent={accent} onRatioCommit={onRatioCommit} {...props} />
      </Panel>
      <PanelResizeHandle
        id={`${base}.sep`}
        className="relative group flex items-center justify-center outline-none touch-none"
      >
        <div
          className={cn(
            'transition-all duration-200',
            node.direction === 'horizontal' ? 'h-full w-px group-hover:w-[2px]' : 'w-full h-px group-hover:h-[2px]',
            `bg-zinc-200 dark:bg-zinc-800 ${a.handleHover} ${a.handleActive}`
          )}
        />
        <div
          className={cn(
            'absolute flex items-center justify-center bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100 shadow-lg z-50',
            node.direction === 'horizontal' ? 'w-4 h-10 cursor-col-resize' : 'h-4 w-10 cursor-row-resize'
          )}
        >
          <div
            className={cn(
              'bg-zinc-300 dark:bg-zinc-600 rounded-full transition-colors',
              a.handleDot,
              node.direction === 'horizontal' ? 'w-0.5 h-4' : 'h-0.5 w-4'
            )}
          />
          <div className={cn('absolute inset-0 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity', a.handleGlow)} />
        </div>
      </PanelResizeHandle>
      <Panel id={secondKey}>
        <SplittingPanel node={node.second} path={[...path, 'second']} accent={accent} onRatioCommit={onRatioCommit} {...props} />
      </Panel>
    </PanelGroup>
  );
};
