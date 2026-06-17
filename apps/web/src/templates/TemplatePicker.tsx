import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LayoutTemplate } from 'lucide-react';
import { useAppState, dispatch } from '../state/store';
import { WIREFRAME_TEMPLATES } from './index';
import { MiniCanvas } from './MiniCanvas';
import { cn } from '../lib/cn';

export const TemplatePicker = () => {
  const { showTemplatePicker } = useAppState();

  useEffect(() => {
    if (!showTemplatePicker) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dispatch({ type: 'setShowTemplatePicker', open: false });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showTemplatePicker]);

  const load = (makeTree: () => import('core').SplitNode) => {
    dispatch({ type: 'setTree', tree: makeTree() });
    dispatch({ type: 'setShowTemplatePicker', open: false });
  };

  return (
    <AnimatePresence>
      {showTemplatePicker && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch({ type: 'setShowTemplatePicker', open: false })}
          />

          {/* Sheet */}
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
              {WIREFRAME_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => load(tpl.makeTree)}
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
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
