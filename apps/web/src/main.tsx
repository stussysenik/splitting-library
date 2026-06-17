import 'virtual:uno.css';
import './index.css';
import React, { useState, useCallback, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import type { SplitNode, SplitDirection } from 'core';
import { split } from 'core';
import {
  Plus, Maximize2, Layers, Cpu, Database, Zap, Sun, Moon,
  Download, Minimize2, User, Heart, Smile, Compass, Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cva } from 'class-variance-authority';

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const SplittingPanel = ({
  node,
  onSplit
}: {
  node: SplitNode;
  onSplit: (id: string, dir: SplitDirection) => void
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
            <span className="relative text-zinc-400 dark:text-zinc-500 font-mono text-[10px] select-none uppercase tracking-[0.4em] font-medium group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors">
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

        {/* <div className="absolute bottom-4 left-4 opacity-10 group-hover:opacity-100 transition-all flex items-center gap-2">
           <Smile className="w-3.5 h-3.5 text-blue-500" />
           <span className="text-[8px] font-mono text-zinc-500 dark:text-zinc-600 uppercase tracking-tighter">Human Ready</span>
        </div> */}

        {/* <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-all flex items-center gap-3">
           <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-main flex items-center justify-center">
             <User className="w-3 h-3 text-zinc-400" />
           </div>
           <div className="flex flex-col">
             <span className="text-[7px] text-zinc-500 font-bold uppercase tracking-widest">Active Operator</span>
             <span className="text-[6px] text-zinc-400 font-mono">ID: UNKNOWN-GUEST</span>
           </div>
        </div> */}
      </motion.div>
    );
  }

  return (
    <PanelGroup orientation={node.direction}>
      <Panel defaultSize={node.ratio * 100}>
        <SplittingPanel node={node.first} onSplit={onSplit} />
      </Panel>
      <PanelResizeHandle className="relative group flex items-center justify-center outline-none">
        <div className={cn(
          "transition-all duration-300",
          node.direction === 'vertical' ? "h-full w-[1px] group-hover:w-[2px]" : "w-full h-[1px] group-hover:h-[2px]",
          "bg-zinc-200 dark:bg-zinc-800 group-hover:bg-blue-500/50 group-active:bg-blue-500"
        )} />

        <div className={cn(
          "absolute flex items-center justify-center bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100 shadow-lg dark:shadow-[0_0_15px_rgba(0,0,0,0.5)] z-50",
          node.direction === 'vertical' ? "w-4 h-10 cursor-col-resize" : "h-4 w-10 cursor-row-resize"
        )}>
          <div className={cn(
            "bg-zinc-300 dark:bg-zinc-700 rounded-full transition-colors group-hover:bg-blue-400",
            node.direction === 'vertical' ? "w-0.5 h-4" : "h-0.5 w-4"
          )} />
          <div className="absolute inset-0 rounded-full bg-blue-500/10 blur-md opacity-0 group-hover:opacity-100 transition-opacity animate-pulse" />
        </div>
      </PanelResizeHandle>
      <Panel>
        <SplittingPanel node={node.second} onSplit={onSplit} />
      </Panel>
    </PanelGroup>
  );
};

const App = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tree, setTree] = useState<SplitNode>({
    type: 'panel',
    id: 'GRID-01'
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleSplit = useCallback((targetId: string, direction: SplitDirection) => {
    const newId = `PX-${Math.floor(Math.random() * 99).toString().padStart(2, '0')}`;
    setTree(prev => split(prev, targetId, direction, newId));
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  const exportConfig = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tree, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `splitting-config-${new Date().getTime()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="fixed inset-0 bg-main text-main p-8 font-sans selection:bg-blue-500/30 overflow-hidden transition-colors duration-500">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.02),transparent)] dark:bg-[radial-gradient(circle_at_50%_50%,#1a1a1a,transparent)] opacity-50" />

      {/* <header className="relative flex justify-between items-start mb-10">
        <div className="flex items-start gap-12">
          <div className="flex flex-col">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-6xl font-serif italic leading-none bg-gradient-to-br from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-600 bg-clip-text text-transparent"
            >
              Splitting
            </motion.h1>
            <div className="flex items-center gap-3 mt-4">
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono tracking-[0.3em] uppercase">Dimensional Core v1.0</span>
              <div className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              <div className="flex items-center gap-1.5">
                 <Heart className="w-3 h-3 text-red-500/60 fill-red-500/10" />
                 <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Built with love</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-2">
            <HeaderButton onClick={toggleTheme} icon={theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />} label="Theme" />
            <HeaderButton onClick={toggleFullscreen} icon={isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />} label="Fullscreen" />
            <HeaderButton onClick={exportConfig} icon={<Download className="w-4 h-4" />} label="Export" />
          </div>
        </div>

        <div className="flex gap-10 items-center pt-2">
          <StatusItem icon={<Cpu className="w-3.5 h-3.5" />} label="BUN ENGINE" value="ACTIVE" color="text-blue-500" pulse />
          <StatusItem icon={<Compass className="w-3.5 h-3.5" />} label="ORIENTATION" value="STABLE" color="text-emerald-500" />
          <div className="h-8 w-px bg-main" />
          <div className="flex items-center gap-4">
             <div className="flex flex-col items-end">
               <span className="text-[8px] text-zinc-400 font-bold tracking-widest uppercase text-right">Current Session</span>
               <span className="text-[10px] font-mono text-zinc-900 dark:text-white">USER_SESSION_0192</span>
             </div>
             <div className="w-10 h-10 rounded-full border-2 border-blue-500/20 p-0.5">
               <div className="w-full h-full rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                 <User className="w-5 h-5 text-zinc-400" />
               </div>
             </div>
          </div>
        </div>
      </header> */}

      <main className="relative w-full h-[calc(100vh-240px)] rounded-3xl overflow-hidden border border-main shadow-2xl dark:shadow-[0_0_100px_-20px_rgba(0,0,0,0.5)] bg-surface p-1.5 transition-all duration-500">
        <SplittingPanel node={tree} onSplit={handleSplit} />
      </main>

      <footer className="relative mt-8 grid grid-cols-3 items-center">
        {/* <div className="flex gap-6 text-[9px] font-mono text-zinc-400 dark:text-zinc-600 tracking-widest uppercase">
          <span className="hover:text-zinc-900 dark:hover:text-white cursor-pointer transition-colors flex items-center gap-2">
            <Share2 className="w-3 h-3" /> System Export
          </span>
          <span className="hover:text-zinc-900 dark:hover:text-white cursor-pointer transition-colors">Documentation</span>
        </div>

        <div className="flex justify-center">
           <div className="px-6 py-2 bg-zinc-100 dark:bg-zinc-900/50 rounded-full border border-main flex items-center gap-4 shadow-inner">
             <div className="flex items-center gap-2">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-[8px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">Network Live</span>
             </div>
             <div className="w-px h-3 bg-zinc-200 dark:bg-zinc-800" />
             <div className="flex items-center gap-2">
               <Zap className="w-3 h-3 text-yellow-500" />
               <span className="text-[8px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">0.12ms Latency</span>
             </div>
           </div>
        </div>

        <div className="flex justify-end items-center gap-4 text-[9px] font-mono text-zinc-400 dark:text-zinc-600 tracking-widest uppercase">
          <span>© 2026 SPLITTING LIB</span>
          <div className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <span className="text-blue-500 font-black">PROTOTYPE ALPHA</span>
        </div> */}
      </footer>
    </div>
  );
};

const HeaderButton = ({ onClick, icon, label }: any) => (
  <button
    onClick={onClick}
    className="group flex flex-col items-center gap-1.5 transition-all"
  >
    <div className="p-3 bg-zinc-100 dark:bg-zinc-900 border border-main rounded-2xl text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white group-hover:border-zinc-300 dark:group-hover:border-zinc-700 transition-all shadow-sm group-active:scale-95">
      {icon}
    </div>
    <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors">{label}</span>
  </button>
);

const StatusItem = ({ icon, label, value, color, pulse }: any) => (
  <div className="flex flex-col items-end gap-1.5">
    <span className="text-[8px] text-zinc-400 dark:text-zinc-600 font-black tracking-[0.25em] uppercase">{label}</span>
    <div className="flex items-center gap-2.5">
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", color.replace('text-', 'bg-'))}></span>
          <span className={cn("relative inline-flex rounded-full h-1.5 w-1.5", color.replace('text-', 'bg-'))}></span>
        </span>
      )}
      <div className={cn("transition-colors", color)}>{icon}</div>
      <span className={cn("text-[11px] font-black tracking-tighter", color)}>{value}</span>
    </div>
  </div>
);

const root = createRoot(document.getElementById('root')!);
root.render(<App />);

