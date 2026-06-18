import { useRef, useState } from 'react';
import {
  Panel,
  Group as PanelGroup,
  Separator as PanelResizeHandle,
  type GroupImperativeHandle,
  type Layout,
} from 'react-resizable-panels';
import type { SplitNode, SplitDirection, SplitPath } from 'core';
import { Rows2, Columns2, Type, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/cn';
import { dispatch } from '../state/store';
import { newElementId } from '../lib/ids';
import { pickImage } from '../lib/addImage';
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
        <div className="absolute inset-0 flex items-center justify-center z-10">
          {/* Clean empty cell: subtle id, with a compact toolbar that appears on
              hover (desktop) or when the cell is active (tap — mobile). */}
          <span className={cn(
            'absolute font-mono text-[11px] select-none uppercase tracking-[0.2em] font-semibold opacity-20 pointer-events-none',
            active ? a.text : 'text-zinc-500 dark:text-zinc-400'
          )}>
            {node.id}
          </span>
          <div className={cn(
            'flex items-center gap-0.5 p-1 rounded-xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200 dark:border-zinc-700 shadow-lg transition-opacity',
            active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          )}>
            <CellTool title="Split into columns" onClick={(e) => { e.stopPropagation(); onSplit(node.id, 'horizontal'); }}><Columns2 size={15} /></CellTool>
            <CellTool title="Split into rows" onClick={(e) => { e.stopPropagation(); onSplit(node.id, 'vertical'); }}><Rows2 size={15} /></CellTool>
            <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-700 mx-0.5" />
            <CellTool title="Add text" onClick={(e) => {
              e.stopPropagation();
              const id = newElementId();
              dispatch({ type: 'addElement', panelId: node.id, element: { id, kind: 'text', pos: { x: 12, y: 12 }, size: { w: 140, h: 32 }, text: 'New text' } });
              dispatch({ type: 'setEditing', id });
            }}><Type size={15} /></CellTool>
            <CellTool title="Add image" onClick={(e) => { e.stopPropagation(); pickImage(node.id); }}><ImageIcon size={15} /></CellTool>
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

/** Compact, legible tool button for the empty-cell toolbar. */
const CellTool = ({ title, onClick, children }: { title: string; onClick: (e: React.MouseEvent) => void; children: React.ReactNode }) => (
  <button
    onClick={onClick}
    title={title}
    aria-label={title}
    className="p-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-blue-600 hover:text-white transition-colors"
  >
    {children}
  </button>
);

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
