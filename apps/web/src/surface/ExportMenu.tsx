import { useState, useRef, useEffect } from 'react';
import { Download } from 'lucide-react';
import { useAppState, getState } from '../state/store';
import { exportJson, downloadCode, copyCode } from '../export/json';
import { cn } from '../lib/cn';

/**
 * Export menu — the reachable home for getting work out (D6). The heavy SVG/PDF
 * emitters are a later phase; today we surface the three emitters that exist:
 * a portable JSON snapshot, generated HTML/CSS, and copy-to-clipboard. Scoped to
 * the active view's tree.
 */
export const ExportMenu = () => {
  const { boards, activeBoardId } = useAppState();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [open]);

  const tree = boards[activeBoardId]?.tree;
  if (!tree) return null;

  const run = (fn: () => void) => {
    fn();
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[12px] font-semibold transition-colors',
          open
            ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-transparent'
            : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800'
        )}
      >
        <Download size={14} />
        <span>Export</span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 p-1 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl z-[120]">
          <MenuItem label="Download JSON" hint=".json" onClick={() => run(() => exportJson(getState().boards[getState().activeBoardId].tree))} />
          <MenuItem label="Download Code" hint=".html" onClick={() => run(() => downloadCode(getState().boards[getState().activeBoardId].tree))} />
          <MenuItem label="Copy Code" hint="HTML/CSS" onClick={() => run(() => copyCode(getState().boards[getState().activeBoardId].tree))} />
        </div>
      )}
    </div>
  );
};

const MenuItem = ({ label, hint, onClick }: { label: string; hint: string; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-[12px] font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
  >
    <span>{label}</span>
    <span className="text-[10px] font-mono text-zinc-400">{hint}</span>
  </button>
);
