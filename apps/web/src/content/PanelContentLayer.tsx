import { useState, useRef, useEffect } from 'react';
import type { PanelNode, PanelElement } from 'core';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon } from 'lucide-react';
import { cn } from '../lib/cn';
import { dispatch, getState, useAppState } from '../state/store';
import { ACCENT_MAP } from '../theme/accentConfig';

interface PanelContentLayerProps {
  panel: PanelNode;
}

export const PanelContentLayer = ({ panel }: PanelContentLayerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { selection, editingId, theme } = useAppState();
  // The active panel is the head of the current selection (B.1 — was reading a
  // non-existent `state.activeId`, so selection styling was silently dead).
  const isActive = selection.scope === 'panel' && panel.id === selection.ids[0];
  const a = ACCENT_MAP[theme.accent];

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.target === containerRef.current) {
      dispatch({ type: 'select', id: panel.id });
    }
  };

  return (
    <div
      ref={containerRef}
      data-active={isActive || undefined}
      className={cn(
        'absolute inset-0 overflow-hidden pointer-events-auto transition-shadow',
        isActive && cn('ring-2 ring-inset', a.ring),
      )}
      onPointerDown={handlePointerDown}
    >
      {panel.content?.map((el) => (
        <Element
          key={el.id}
          element={el}
          panelId={panel.id}
          containerRef={containerRef}
          isEditing={editingId === el.id}
          accent={theme.accent}
        />
      ))}
    </div>
  );
};

interface ElementProps {
  element: PanelElement;
  panelId: string;
  containerRef: React.RefObject<HTMLDivElement | null>;
  isEditing: boolean;
  accent: import('../state/types').AccentColor;
}

const Element = ({ element, panelId, containerRef, isEditing, accent }: ElementProps) => {
  const { theme } = useAppState();
  const a = ACCENT_MAP[accent];
  const [localText, setLocalText] = useState(element.text || '');
  const inputRef = useRef<HTMLInputElement>(null);
  const isSdf = theme.sdf;
  // Any element that carries a label can be relabelled in place. Double-clicking
  // one of these enters edit mode; the inline <input> below renders inside the
  // element's own chrome so the text never jumps as you type.
  const editable = element.kind === 'text' || element.kind === 'button' || element.kind === 'input';

  useEffect(() => {
    if (isEditing) {
      setLocalText(element.text || '');
      // small delay to ensure it's in the DOM
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isEditing, element.text]);

  const commit = () => {
    dispatch({
      type: 'updateElement',
      panelId,
      elementId: element.id,
      patch: { text: localText },
    });
    dispatch({ type: 'setEditing', id: null });
  };

  const cancel = () => {
    setLocalText(element.text || '');
    dispatch({ type: 'setEditing', id: null });
  };

  const handleDragEnd = (_: any, info: any) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    
    // Convert current position + delta into new % position
    // Framer motion uses absolute pixel offsets during drag
    // We want to calculate the new % based on the panel's current size
    const newX = ((element.pos.x / 100) * rect.width + info.offset.x) / rect.width * 100;
    const newY = ((element.pos.y / 100) * rect.height + info.offset.y) / rect.height * 100;

    dispatch({
      type: 'updateElement',
      panelId,
      elementId: element.id,
      patch: {
        pos: {
          x: Math.max(0, Math.min(100 - (element.size.w / rect.width) * 100, newX)),
          y: Math.max(0, Math.min(100 - (element.size.h / rect.height) * 100, newY)),
        },
      },
    });
  };

  // Inline label editor — shared by text, button, and input. It mirrors each
  // kind's alignment so the value sits exactly where the rendered label does.
  const editor = (extra?: string) => (
    <input
      ref={inputRef}
      className={cn(
        "w-full h-full bg-transparent outline-none text-main font-medium border-none p-0",
        extra
      )}
      value={localText}
      onChange={(e) => setLocalText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit();
        if (e.key === 'Escape') cancel();
      }}
    />
  );

  const renderContent = () => {
    switch (element.kind) {
      case 'text':
        if (isEditing) return editor();
        return (
          <span className={cn(
            "text-sm font-medium select-none truncate block",
            isSdf && "text-blue-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)] font-black uppercase tracking-widest"
          )}>
            {element.text || 'Text'}
          </span>
        );
      case 'button':
        return (
          <div className={cn(
            "w-full h-full flex items-center justify-center rounded-lg border shadow-sm text-xs font-bold uppercase tracking-wider transition-colors",
            isSdf 
              ? "bg-zinc-950 border-emerald-500/50 text-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300"
          )}>
            {isEditing ? editor("text-center uppercase tracking-wider") : (element.text || 'Button')}
          </div>
        );
      case 'input':
        return (
          <div className={cn(
            "w-full h-full flex items-center px-3 rounded-lg border text-xs transition-all",
            isSdf
              ? "bg-zinc-950 border-blue-500/50 text-blue-400 shadow-[inset_0_0_10px_rgba(59,130,246,0.1)]"
              : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-400"
          )}>
            {isEditing ? editor() : (element.text || 'Input...')}
          </div>
        );
      case 'box':
        return (
          <div className={cn(
            "w-full h-full rounded-lg flex items-center justify-center transition-all",
            isSdf
              ? "border-2 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)] bg-emerald-500/5"
              : "border-2 border-dashed border-zinc-200 dark:border-zinc-800"
          )}>
             <div className={cn(
               "w-4 h-4 rounded-full border transition-all",
               isSdf ? "bg-emerald-500 border-emerald-400 animate-pulse" : "bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
             )} />
          </div>
        );
      case 'divider':
        return (
          <div className="w-full h-full flex items-center">
            <div className={cn(
              "w-full h-px transition-all",
              isSdf ? "bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" : "bg-zinc-200 dark:bg-zinc-800"
            )} />
          </div>
        );
      case 'image':
        return element.src ? (
          <img
            src={element.src}
            alt=""
            draggable={false}
            className="w-full h-full rounded-md select-none pointer-events-none"
            style={{ objectFit: element.fit ?? 'cover' }}
          />
        ) : (
          <div className="w-full h-full rounded-md border-2 border-dashed border-zinc-300 dark:border-zinc-700 flex flex-col items-center justify-center gap-1 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-400">
            <ImageIcon size={18} />
            <span className="text-[9px] font-bold uppercase tracking-widest">Image</span>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      drag
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      onPointerDown={(e) => {
        e.stopPropagation();
        dispatch({ type: 'select', id: panelId });
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (editable) {
          dispatch({ type: 'setEditing', id: element.id });
        }
      }}
      style={{
        position: 'absolute',
        left: `${element.pos.x}%`,
        top: `${element.pos.y}%`,
        width: element.size.w,
        height: element.size.h,
        zIndex: isEditing ? 100 : 10,
      }}
      className={cn(
        "group cursor-grab active:cursor-grabbing",
        isEditing && "cursor-text",
        isSdf && "p-0.5"
      )}
    >
      {renderContent()}

      {/* SDF Precision Overlays (Display Position) */}
      <AnimatePresence>
        {isSdf && (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute -bottom-6 left-0 right-0 flex justify-between pointer-events-none"
          >
            <span className="text-[7px] font-black font-mono text-emerald-500 bg-zinc-950 px-1 rounded shadow-lg border border-emerald-500/20 whitespace-nowrap">
              X:{element.pos.x.toFixed(1)}% Y:{element.pos.y.toFixed(1)}%
            </span>
            <span className="text-[7px] font-black font-mono text-blue-500 bg-zinc-950 px-1 rounded shadow-lg border border-blue-500/20 whitespace-nowrap">
              {element.size.w}×{element.size.h}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Deletion handle */}
      {!isEditing && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            dispatch({ type: 'removeElement', panelId, elementId: element.id });
          }}
          className={cn(
            "absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg",
            isSdf ? "bg-zinc-950 border border-rose-500 text-rose-500" : "bg-rose-500 text-white"
          )}
        >
          <span className="text-[14px] leading-none">×</span>
        </button>
      )}
    </motion.div>
  );
};
