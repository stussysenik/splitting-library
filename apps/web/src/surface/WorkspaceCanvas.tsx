import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppState, dispatch, getState } from '../state/store';
import { SplittingPanel } from './SplittingPanel';
import { cn } from '../lib/cn';
import { newPanelId } from '../lib/ids';
import { snapRatio, type SplitDirection, type SplitPath } from 'core';
import { Home, Maximize, ZoomIn, ZoomOut, Target, Lock, Unlock } from 'lucide-react';

export const WorkspaceCanvas = () => {
  const state = useAppState();
  const { pan, zoom, guides } = state.viewport;
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // The camera lock freezes pan + zoom so a board can't be lost. It is an
  // explicit, user-toggled state (see the lock button below) — independent of
  // Focus/All, and unlocked by default so the canvas is freely explorable.
  const locked = state.viewLocked;

  const handleWheel = (e: React.WheelEvent) => {
    if (locked) return;
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = -e.deltaY;
      // Precision zooming: smaller increments
      const factor = 1.05;
      const newZoom = delta > 0 ? zoom * factor : zoom / factor;
      const clampedZoom = Math.max(0.05, Math.min(10, newZoom));
      
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        
        const wx = (mx - pan.x) / zoom;
        const wy = (my - pan.y) / zoom;
        
        const newPanX = mx - wx * clampedZoom;
        const newPanY = my - wy * clampedZoom;
        
        dispatch({ type: 'setViewport', patch: { zoom: clampedZoom, pan: { x: newPanX, y: newPanY } } });
      }
    } else {
      dispatch({ type: 'setPan', x: pan.x - e.deltaX, y: pan.y - e.deltaY });
    }
  };

  // One-finger / left-drag panning on empty canvas (mobile-friendly). We only
  // begin a pan when the gesture starts on the empty background (target is the
  // container itself), so tapping a board/panel/element still selects or drags.
  const panStart = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (locked) return; // perspective locked in Focus mode
    if (e.target !== containerRef.current) return;
    panStart.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
    containerRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
    if (panStart.current) {
      dispatch({
        type: 'setPan',
        x: panStart.current.px + (e.clientX - panStart.current.x),
        y: panStart.current.py + (e.clientY - panStart.current.y),
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    panStart.current = null;
    containerRef.current?.releasePointerCapture(e.pointerId);
  };

  const commitRatio = (path: SplitPath, raw: number, freeForm: boolean): number => {
    const { snapEnabled, snapSet } = getState();
    const ratio = !freeForm && snapEnabled ? snapRatio(raw, snapSet) : raw;
    dispatch({ type: 'setRatioAt', path, ratio });
    return ratio;
  };

  // Focus mode: fit the active view to the work area, centered, whenever the
  // mode engages or the active view changes. View-only — never mutates the doc.
  useEffect(() => {
    if (state.workspaceMode !== 'focus') return;
    const rect = containerRef.current?.getBoundingClientRect();
    const board = state.boards[state.activeBoardId];
    if (!rect || !board) return;
    const RULER = 32;
    const PAD = 80;
    const availW = rect.width - RULER;
    const availH = rect.height - RULER;
    const z = Math.max(
      0.05,
      Math.min(
        4,
        (availW - PAD) / board.canvasPreset.width,
        (availH - PAD) / board.canvasPreset.height
      )
    );
    const px = RULER + (availW - board.canvasPreset.width * z) / 2 - board.origin.x * z;
    const py = RULER + (availH - board.canvasPreset.height * z) / 2 - board.origin.y * z;
    dispatch({ type: 'setViewport', patch: { zoom: z, pan: { x: px, y: py } } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.workspaceMode, state.activeBoardId]);

  const visibleBoards = state.workspaceMode === 'focus' ? [state.activeBoardId] : state.boardOrder;

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full h-full overflow-hidden bg-main touch-none',
        locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
      )}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Rulers */}
      <Rulers pan={pan} zoom={zoom} mousePos={mousePos} />

      {/* Floating camera controls. Zoom + recenter make no sense while frozen, so
          they hide when locked — but the lock toggle is ALWAYS present so you can
          always get back to a freely explorable canvas. */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2 z-[60]">
        {!locked && (
          <>
            <div className="flex flex-col gap-1 p-1 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl">
              <ControlButton onClick={() => dispatch({ type: 'setViewport', patch: { zoom: zoom * 1.2 } })} icon={<ZoomIn size={16} />} title="Zoom In" />
              <div className="h-px bg-zinc-100 dark:bg-zinc-800 mx-1" />
              <div className="px-2 py-1 text-[10px] font-bold font-mono text-zinc-400 text-center">
                {Math.round(zoom * 100)}%
              </div>
              <div className="h-px bg-zinc-100 dark:bg-zinc-800 mx-1" />
              <ControlButton onClick={() => dispatch({ type: 'setViewport', patch: { zoom: zoom / 1.2 } })} icon={<ZoomOut size={16} />} title="Zoom Out" />
            </div>

            <div className="flex flex-col gap-1 p-1 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl">
              <ControlButton
                onClick={() => dispatch({ type: 'resetView' })}
                icon={<Target size={16} />}
                title="Recenter (Home)"
              />
            </div>
          </>
        )}

        {/* Lock / unlock the camera. Tinted when active so the frozen state reads
            at a glance, and labelled for assistive tech. */}
        <div className="flex flex-col gap-1 p-1 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl">
          <button
            type="button"
            onClick={() => dispatch({ type: 'toggleViewLock' })}
            aria-pressed={locked}
            title={locked ? 'Unlock camera (pan & zoom)' : 'Lock camera in place'}
            className={cn(
              'flex items-center justify-center w-8 h-8 rounded-lg transition-colors',
              locked
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            )}
          >
            {locked ? <Lock size={16} /> : <Unlock size={16} />}
          </button>
        </div>
      </div>

      {/* World transform */}
      <div
        className="absolute inset-0 origin-top-left pointer-events-none"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
      >
        {visibleBoards.map((id) => {
          const board = state.boards[id];
          if (!board) return null;
          const isActive = state.activeBoardId === id;
          const activePanelId = state.selection.ids[0];

          return (
            <div
              key={id}
              className={cn(
                "absolute pointer-events-auto transition-all duration-300 rounded-sm",
                isActive 
                  ? "shadow-[0_0_0_2px_rgba(59,130,246,0.5),0_32px_64px_-16px_rgba(0,0,0,0.3)] z-10 scale-[1.002]" 
                  : "shadow-md opacity-60 grayscale-[0.5] hover:opacity-90 hover:grayscale-0"
              )}
              style={{
                left: board.origin.x,
                top: board.origin.y,
                width: board.canvasPreset.width,
                height: board.canvasPreset.height,
              }}
              onPointerDown={() => dispatch({ type: 'setActiveBoard', id })}
            >
              {/* Board Chrome */}
              <div className="absolute -top-8 left-0 flex items-center gap-2">
                <span className={cn(
                  "px-2 py-0.5 rounded-t-lg text-[10px] font-bold uppercase tracking-widest border-b-0 border",
                  isActive ? "bg-blue-500 text-white border-blue-500" : "bg-white dark:bg-zinc-800 text-zinc-400 border-zinc-200 dark:border-zinc-700"
                )}>
                  {board.name}
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  {board.canvasPreset.width} × {board.canvasPreset.height} px
                </span>
              </div>

              <div className="w-full h-full bg-surface border border-main rounded-sm overflow-hidden p-1 shadow-inner">
                <SplittingPanel
                  node={board.tree}
                  activeId={isActive ? activePanelId : ''}
                  onSelect={(pid) => dispatch({ type: 'select', id: pid })}
                  onSplit={(pid, dir) => dispatch({ type: 'split', id: pid, dir, newId: newPanelId() })}
                  onSplitEqual={(pid, dir, n) => dispatch({ type: 'splitEqual', id: pid, dir, n })}
                  onRatioCommit={commitRatio}
                  accent={state.theme.accent}
                />
              </div>
            </div>
          );
        })}

        {/* Guides */}
        {guides.map((g) => (
          <div
            key={g.id}
            className={cn(
              "absolute bg-blue-500/50 pointer-events-auto cursor-pointer",
              g.orientation === 'horizontal' ? "h-px w-[10000px] -left-[5000px]" : "w-px h-[10000px] -top-[5000px]"
            )}
            style={{
              left: g.orientation === 'vertical' ? g.pos : undefined,
              top: g.orientation === 'horizontal' ? g.pos : undefined,
            }}
          />
        ))}
      </div>
    </div>
  );
};

const ControlButton = ({ onClick, icon, title }: { onClick: () => void, icon: React.ReactNode, title: string }) => (
  <button
    onClick={onClick}
    title={title}
    className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-lg transition-colors"
  >
    {icon}
  </button>
);

const Rulers = ({ pan, zoom, mousePos }: { pan: { x: number; y: number }, zoom: number, mousePos: { x: number, y: number } }) => {
  const steps = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
  const step = steps.find(s => s * zoom > 60) || 5000;
  const minorStep = step / 5;

  const startX = Math.floor(-pan.x / zoom / step) * step;
  const startY = Math.floor(-pan.y / zoom / step) * step;

  const hTicks = [];
  for (let x = startX; x < startX + 4000 / zoom; x += minorStep) {
    hTicks.push(x);
  }

  const vTicks = [];
  for (let y = startY; y < startY + 4000 / zoom; y += minorStep) {
    vTicks.push(y);
  }

  return (
    <>
      {/* Top Ruler */}
      <div className="absolute top-0 left-0 right-0 h-8 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 z-50 overflow-hidden pointer-events-none">
        <div className="relative w-full h-full">
          {hTicks.map(x => {
            const isMajor = Math.round(x % step) === 0;
            return (
              <div key={x} className="absolute h-full flex flex-col items-start" style={{ left: x * zoom + pan.x }}>
                <div className={cn(
                  "w-px bg-zinc-300 dark:bg-zinc-700",
                  isMajor ? "h-4" : "h-2"
                )} />
                {isMajor && <span className="text-[9px] text-zinc-400 font-mono pl-1 font-bold">{x}</span>}
              </div>
            );
          })}
          {/* Indicator */}
          <div className="absolute top-0 bottom-0 w-px bg-blue-500/50 shadow-[0_0_8px_rgba(59,130,246,0.5)]" style={{ left: mousePos.x }} />
          <div className="absolute bottom-1 left-2 text-[8px] font-black uppercase tracking-tighter text-zinc-300 dark:text-zinc-700">Units: px</div>
        </div>
      </div>

      {/* Left Ruler */}
      <div className="absolute top-0 left-0 bottom-0 w-8 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-r border-zinc-200 dark:border-zinc-800 z-50 overflow-hidden pointer-events-none">
        <div className="relative w-full h-full">
          {vTicks.map(y => {
            const isMajor = Math.round(y % step) === 0;
            return (
              <div key={y} className="absolute w-full flex items-start" style={{ top: y * zoom + pan.y }}>
                <div className={cn(
                  "h-px bg-zinc-300 dark:bg-zinc-700",
                  isMajor ? "w-4" : "w-2"
                )} />
                {isMajor && <span className="text-[9px] text-zinc-400 font-mono pl-1 font-bold whitespace-nowrap" style={{ transform: 'rotate(-90deg)', transformOrigin: 'left top', marginTop: 12 }}>{y}</span>}
              </div>
            );
          })}
          {/* Indicator */}
          <div className="absolute left-0 right-0 h-px bg-blue-500/50 shadow-[0_0_8px_rgba(59,130,246,0.5)]" style={{ top: mousePos.y }} />
        </div>
      </div>
      
      {/* Corner origin marker */}
      <div className="absolute top-0 left-0 w-8 h-8 bg-white dark:bg-zinc-900 border-r border-b border-zinc-200 dark:border-zinc-800 z-[60] flex items-center justify-center">
        <Target size={12} className="text-zinc-300 dark:text-zinc-700" />
      </div>
    </>
  );
};
