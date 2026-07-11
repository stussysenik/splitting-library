import { useRef, useState } from 'react';
import {
  Panel,
  Group as PanelGroup,
  Separator as PanelResizeHandle,
  type GroupImperativeHandle,
  type Layout,
} from 'react-resizable-panels';
import type { SplitNode, SplitDirection, SplitPath, ElementKind } from 'core';
import { Rows2, Columns2, Type, Image as ImageIcon, RectangleHorizontal, TextCursorInput, Square, Minus } from 'lucide-react';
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

// Per-kind starting geometry. Position is added at insert time so repeated
// drops stagger instead of stacking. `image` is handled separately (file pick).
const ELEMENT_DEFAULTS: Record<Exclude<ElementKind, 'image'>, { size: { w: number; h: number }; text?: string }> = {
  text: { size: { w: 140, h: 32 }, text: 'New text' },
  button: { size: { w: 120, h: 40 }, text: 'Button' },
  input: { size: { w: 180, h: 40 }, text: 'Input…' },
  box: { size: { w: 120, h: 120 } },
  divider: { size: { w: 180, h: 12 } },
};

/**
 * Drop a new element of `kind` into a panel. Repeated inserts are nudged down
 * and to the right (`count`) so they never land exactly on top of each other,
 * and text-bearing kinds open straight into edit mode so you can type at once.
 */
const addElementOfKind = (panelId: string, kind: ElementKind, count: number) => {
  if (kind === 'image') {
    pickImage(panelId);
    return;
  }
  const id = newElementId();
  const offset = (count % 6) * 4;
  const { size, text } = ELEMENT_DEFAULTS[kind];
  dispatch({
    type: 'addElement',
    panelId,
    element: { id, kind, pos: { x: 8 + offset, y: 8 + offset }, size, text },
  });
  if (kind === 'text' || kind === 'button' || kind === 'input') {
    dispatch({ type: 'setEditing', id });
  }
};

// The full element palette — every kind, always offered, in empty *and* filled
// (including deeply nested) panels so a section is never "done" being composed.
const ADD_TOOLS: { kind: ElementKind; title: string; icon: React.ReactNode }[] = [
  { kind: 'text', title: 'Add text', icon: <Type size={15} /> },
  { kind: 'button', title: 'Add button', icon: <RectangleHorizontal size={15} /> },
  { kind: 'input', title: 'Add input', icon: <TextCursorInput size={15} /> },
  { kind: 'box', title: 'Add box', icon: <Square size={15} /> },
  { kind: 'divider', title: 'Add divider', icon: <Minus size={15} /> },
  { kind: 'image', title: 'Add image', icon: <ImageIcon size={15} /> },
];

/**
 * Shared panel toolbar: split this cell, then a full element palette. Rendered
 * for every leaf — the only difference between an empty and a filled panel is
 * placement (centered vs. pinned to the top edge so it never hides content).
 */
const PanelToolbar = ({
  panelId,
  count,
  onSplit,
  setActiveHover,
}: {
  panelId: string;
  count: number;
  onSplit: (id: string, dir: SplitDirection) => void;
  setActiveHover: (dir: SplitDirection | null) => void;
}) => (
  <div className="flex items-center gap-0.5 p-1 rounded-xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200 dark:border-zinc-700 shadow-lg">
    <CellTool
      title="Split into columns"
      onClick={(e) => { e.stopPropagation(); onSplit(panelId, 'horizontal'); }}
      onMouseEnter={() => setActiveHover('horizontal')}
      onMouseLeave={() => setActiveHover(null)}
    ><Columns2 size={15} /></CellTool>
    <CellTool
      title="Split into rows"
      onClick={(e) => { e.stopPropagation(); onSplit(panelId, 'vertical'); }}
      onMouseEnter={() => setActiveHover('vertical')}
      onMouseLeave={() => setActiveHover(null)}
    ><Rows2 size={15} /></CellTool>
    <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-700 mx-0.5" />
    {ADD_TOOLS.map((t) => (
      <CellTool
        key={t.kind}
        title={t.title}
        onClick={(e) => { e.stopPropagation(); addElementOfKind(panelId, t.kind, count); }}
      >{t.icon}</CellTool>
    ))}
  </div>
);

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

      {/* Faint panel id, always centered and behind the content. */}
      <span className={cn(
        'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-mono text-[11px] select-none uppercase tracking-[0.2em] font-semibold opacity-20 pointer-events-none z-0',
        active ? a.text : 'text-zinc-500 dark:text-zinc-400'
      )}>
        {node.id}
      </span>

      {/* Split + full element palette. Centered in an empty cell; pinned to the
          top edge once there's content so it never sits on top of your elements.
          Always reachable on hover (or while active, for touch) — that's what
          lets you keep adding to nested, already-filled panels. */}
      <div className={cn(
        'absolute z-20 flex justify-center transition-opacity',
        isEmpty ? 'inset-0 items-center' : 'top-2 inset-x-0 items-start',
        active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
      )}>
        <PanelToolbar
          panelId={node.id}
          count={node.content?.length ?? 0}
          onSplit={onSplit}
          setActiveHover={setActiveHover}
        />
      </div>
    </motion.div>
  );
};

/** Compact, legible tool button for the empty-cell toolbar. */
const CellTool = ({ title, onClick, onMouseEnter, onMouseLeave, children }: {
  title: string;
  onClick: (e: React.MouseEvent) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  children: React.ReactNode;
}) => (
  <button
    onClick={onClick}
    onMouseEnter={onMouseEnter}
    onMouseLeave={onMouseLeave}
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
