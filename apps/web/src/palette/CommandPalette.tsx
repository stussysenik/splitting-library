import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Command as CommandIcon, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { commands } from '../commands/registry';
import { dispatch, getState, useAppState } from '../state/store';

export const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { editingId } = useAppState();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const filteredCommands = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.keywords.some((k) => k.toLowerCase().includes(q)) ||
        c.group.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredCommands]);

  const runCommand = (cmd: typeof commands[0]) => {
    cmd.run({ state: getState(), dispatch });
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % filteredCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => (i - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        runCommand(filteredCommands[selectedIndex]);
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-sm z-[1000]"
          />
          <div className="fixed inset-0 flex items-start justify-center pt-[15vh] pointer-events-none z-[1001]">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden pointer-events-auto"
            >
              <div className="flex items-center px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
                <Search size={18} className="text-zinc-400 mr-3" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search commands..."
                  className="flex-1 bg-transparent border-none outline-none text-main placeholder:text-zinc-500 text-sm py-1"
                />
                <div className="flex items-center gap-1.5 px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                  <span className="text-[10px] font-bold text-zinc-400">ESC</span>
                </div>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-2">
                {filteredCommands.length === 0 ? (
                  <div className="py-8 text-center text-zinc-500 text-sm">
                    No commands found for "{query}"
                  </div>
                ) : (
                  <div className="space-y-1">
                    {filteredCommands.map((cmd, idx) => {
                      const isSelected = idx === selectedIndex;
                      return (
                        <button
                          key={cmd.id}
                          onClick={() => runCommand(cmd)}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={cn(
                            "w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all text-left",
                            isSelected 
                              ? "bg-zinc-100 dark:bg-zinc-800 text-main" 
                              : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center border",
                              isSelected 
                                ? "bg-white dark:bg-zinc-700 border-zinc-200 dark:border-zinc-600" 
                                : "bg-zinc-50 dark:bg-zinc-800/50 border-transparent"
                            )}>
                              <CommandIcon size={14} className={isSelected ? "text-blue-500" : "text-zinc-400"} />
                            </div>
                            <div>
                              <div className="text-sm font-medium">{cmd.title}</div>
                              <div className="text-[10px] text-zinc-400 uppercase tracking-wider">{cmd.group}</div>
                            </div>
                          </div>
                          {cmd.shortcut && (
                            <div className="flex items-center gap-1 opacity-60">
                              {cmd.shortcut.split('').map((char, i) => (
                                <kbd key={i} className="min-w-[1.5rem] h-5 px-1 flex items-center justify-center rounded bg-zinc-200 dark:bg-zinc-700 text-[10px] font-bold">
                                  {char === '⌘' ? 'Cmd' : char}
                                </kbd>
                              ))}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              
              <div className="px-4 py-2 bg-zinc-50 dark:bg-zinc-800/50 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex gap-4">
                  <div className="flex items-center gap-1.5">
                    <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-zinc-700 border border-zinc-200 dark:border-zinc-600 text-[9px] font-bold text-zinc-500">↑↓</kbd>
                    <span className="text-[10px] text-zinc-400">Navigate</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-zinc-700 border border-zinc-200 dark:border-zinc-600 text-[9px] font-bold text-zinc-500">Enter</kbd>
                    <span className="text-[10px] text-zinc-400">Execute</span>
                  </div>
                </div>
                <div className="text-[10px] text-zinc-400 font-mono">
                  {filteredCommands.length} commands available
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
