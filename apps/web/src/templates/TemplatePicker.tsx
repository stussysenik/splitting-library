import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LayoutTemplate, Grid3x3, Plus, Minus } from 'lucide-react';
import { useAppState, dispatch } from '../state/store';
import { WIREFRAME_TEMPLATES, makeGrid } from './index';
import { MiniCanvas } from './MiniCanvas';
import { cn } from '../lib/cn';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const NumberStepper = ({
  label,
  value,
  onChange,
  min = 1,
  max = 8,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) => (
  <div className="flex flex-col items-center gap-1.5">
    <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wide">{label}</span>
    <div className="flex items-center gap-1">
      <button
        onClick={() => onChange(clamp(value - 1, min, max))}
        disabled={value <= min}
        className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 disabled:opacity-30 transition-colors"
      >
        <Minus size={11} />
      </button>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(clamp(parseInt(e.target.value) || min, min, max))}
        className="w-9 h-6 text-center text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 rounded-md border-0 outline-none text-zinc-900 dark:text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        onClick={() => onChange(clamp(value + 1, min, max))}
        disabled={value >= max}
        className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 disabled:opacity-30 transition-colors"
      >
        <Plus size={11} />
      </button>
    </div>
  </div>
);

export const TemplatePicker = () => {
  const { showTemplatePicker } = useAppState();
  const [cols, setCols] = useState(3);
  const [rows, setRows] = useState(3);

  useEffect(() => {
    if (!showTemplatePicker) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dispatch({ type: 'setShowTemplatePicker', open: false });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showTemplatePicker]);

  const load = (tree: import('core').SplitNode) => {
    dispatch({ type: 'setTree', tree });
    dispatch({ type: 'setShowTemplatePicker', open: false });
  };

  return (
    <AnimatePresence>
      {showTemplatePicker && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch({ type: 'setShowTemplatePicker', open: false })}
          />

          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 rounded-t-2xl shadow-2xl max-h-[80vh] overflow-y-auto"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="sticky top-0 bg-white dark:bg-zinc-950 border-b border-zinc-100 dark:border-zinc-900 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutTemplate size={16} className="text-zinc-500" />
                <span className="font-medium text-sm text-zinc-900 dark:text-white">
                  Choose a starting layout
                </span>
              </div>
              <button
                onClick={() => dispatch({ type: 'setShowTemplatePicker', open: false })}
                className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {/* Preset templates */}
              {WIREFRAME_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => load(tpl.makeTree())}
                  className={cn(
                    'group flex flex-col gap-3 p-3 rounded-xl border text-left transition-all',
                    'border-zinc-200 dark:border-zinc-800',
                    'hover:border-blue-500/60 hover:bg-blue-500/[0.03] dark:hover:border-blue-400/60'
                  )}
                >
                  <div className="w-full aspect-[4/3] rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900">
                    <MiniCanvas node={tpl.makeTree()} className="w-full h-full gap-[1px]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-zinc-900 dark:text-white leading-tight">
                      {tpl.name}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5 leading-tight">
                      {tpl.description}
                    </p>
                  </div>
                </button>
              ))}

              {/* Grid builder tile */}
              <div
                className={cn(
                  'flex flex-col gap-3 p-3 rounded-xl border',
                  'border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30'
                )}
              >
                <div className="w-full aspect-[4/3] rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900">
                  <MiniCanvas node={makeGrid(cols, rows)} className="w-full h-full gap-[1px]" />
                </div>
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-1.5">
                    <Grid3x3 size={11} className="text-zinc-400" />
                    <p className="text-xs font-semibold text-zinc-900 dark:text-white">Custom Grid</p>
                  </div>
                  <div className="flex items-center justify-around">
                    <NumberStepper label="Cols" value={cols} onChange={setCols} />
                    <div className="text-zinc-300 dark:text-zinc-700 text-lg font-light">×</div>
                    <NumberStepper label="Rows" value={rows} onChange={setRows} />
                  </div>
                  <button
                    onClick={() => load(makeGrid(cols, rows))}
                    className="w-full py-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    Create {cols}×{rows} Grid
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
