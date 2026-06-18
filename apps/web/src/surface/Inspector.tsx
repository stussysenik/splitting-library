import { useAppState, dispatch, getState } from '../state/store';
import { cn } from '../lib/cn';
import { 
  X, ChevronRight, Settings, Layout, Square, Type, 
  Layers, Rows2, Columns2, Trash2, Plus, Move, 
  Grid3X3, Hash, MousePointer2, ChevronDown, Target
} from 'lucide-react';
import { panelIds } from 'core';
import type { SplitNode } from 'core';
import { pickImage } from '../lib/addImage';

export const Inspector = () => {
  const state = useAppState();
  const { selection, boards, activeBoardId } = state;
  const board = boards[activeBoardId];

  if (!board) return null;

  const renderContent = () => {
    if (selection.scope === 'board') {
      return <BoardInspector board={board} />;
    }
    if (selection.scope === 'panel') {
      return <PanelInspector board={board} panelId={selection.ids[0]} />;
    }
    return (
      <div className="space-y-6 pt-3">
        <Section title="Views" icon={<Grid3X3 size={12} />}>
          <div className="space-y-1.5 px-1">
            {state.boardOrder.map(id => {
              const b = state.boards[id];
              const isAct = state.activeBoardId === id;
              return (
                <div key={id} className="flex items-center gap-2 group">
                  <button 
                    onClick={() => dispatch({ type: 'setActiveBoard', id })}
                    className={cn(
                      "flex-1 flex items-center justify-between px-3 py-2 rounded-xl border transition-all text-left",
                      isAct 
                        ? "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm" 
                        : "bg-transparent border-transparent text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Layout size={12} className={isAct ? "text-blue-500" : "text-zinc-400"} />
                      <span className={cn("text-[11px] font-bold truncate", isAct ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-500")}>
                        {b.name}
                      </span>
                    </div>
                    {isAct && <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                  </button>
                  {state.boardOrder.length > 1 && (
                    <button 
                      onClick={() => dispatch({ type: 'removeBoard', id })}
                      className="opacity-0 group-hover:opacity-100 p-2 hover:text-rose-500 transition-all"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              );
            })}
            <button 
              onClick={() => dispatch({ 
                type: 'addBoard', 
                board: { 
                  id: `board-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
                  name: 'New Scratchpad',
                  tree: { type: 'panel', id: `P-${Math.random().toString(36).slice(2, 5).toUpperCase()}` },
                  canvasPreset: state.boards[state.activeBoardId].canvasPreset,
                  origin: { x: (state.boardOrder.length * 200), y: 0 }
                } 
              })}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-zinc-100 dark:border-zinc-800 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-500 transition-all mt-2"
            >
              <Plus size={12} />
              <span>Create Scratchpad</span>
            </button>
          </div>
        </Section>

        <div className="p-8 flex flex-col items-center justify-center gap-4 text-zinc-400">
          <MousePointer2 size={32} strokeWidth={1} />
          <p className="text-[11px] font-medium uppercase tracking-widest text-center">Select a panel to inspect properties</p>
        </div>
      </div>
    );
  };

  return (
    <div className={cn(
      "fixed z-[100] flex flex-col bg-white/95 dark:bg-zinc-950/95 backdrop-blur-2xl border border-zinc-200 dark:border-zinc-800 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] transition-all duration-300 overflow-hidden",
      // Mobile (D8): a summoned bottom sheet that owns interaction while open.
      "inset-x-0 bottom-0 max-h-[64vh] rounded-t-2xl",
      // Desktop: a persistently docked side panel.
      "sm:inset-x-auto sm:right-4 sm:top-20 sm:bottom-4 sm:max-h-none sm:w-72 sm:rounded-2xl",
      selection.ids.length === 0 && "translate-y-full opacity-0 sm:translate-y-0 sm:translate-x-[120%]"
    )}>
      {/* Dense Header */}
      <div className="flex items-center justify-between px-3 py-2.5 bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-md bg-blue-500/10 text-blue-500">
            <Layers size={14} strokeWidth={2.5} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Inspector</span>
        </div>
        <button 
          onClick={() => dispatch({ type: 'setSelection', selection: { scope: 'panel', ids: [] } })}
          className="p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {renderContent()}
        
        {/* Tree View Section */}
        <div className="mt-4 border-t border-zinc-100 dark:border-zinc-800 p-3 space-y-3">
           <div className="flex items-center gap-2 text-zinc-400 mb-1">
             <Hash size={12} />
             <span className="text-[9px] font-black uppercase tracking-widest">Hierarchy</span>
           </div>
           <div className="bg-zinc-50 dark:bg-zinc-900/30 rounded-lg p-1">
             <SplitTreeNode node={board.tree} activeId={selection.ids[0]} depth={0} />
           </div>
        </div>
      </div>

      {/* Footer — compact workspace toggles (moved out of the body to de-bloat) */}
      <div className="px-3 py-2 bg-zinc-50 dark:bg-zinc-900/50 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-1.5">
        <FooterToggle
          active={state.snapEnabled}
          onClick={() => dispatch({ type: 'setSnapEnabled', enabled: !state.snapEnabled })}
          icon={<Target size={12} />}
          label={`Snap ${state.snapEnabled ? 'on' : 'off'}`}
        />
        <FooterToggle
          active={state.theme.scheme === 'dark'}
          onClick={() => dispatch({ type: 'toggleScheme' })}
          icon={<Layout size={12} />}
          label={state.theme.scheme === 'dark' ? 'Dark' : 'Light'}
        />
        <FooterToggle
          active={state.theme.sdf}
          onClick={() => dispatch({ type: 'toggleSdf' })}
          icon={<Type size={12} />}
          label={`SDF ${state.theme.sdf ? 'on' : 'off'}`}
        />
      </div>
    </div>
  );
};

const FooterToggle = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-bold transition-colors',
      active
        ? 'bg-blue-600 text-white border-blue-600'
        : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
    )}
  >
    {icon}
    <span className="whitespace-nowrap">{label}</span>
  </button>
);

const SplitTreeNode = ({ node, activeId, depth }: { node: SplitNode, activeId?: string, depth: number }) => {
  const isActive = node.type === 'panel' && node.id === activeId;
  
  if (node.type === 'panel') {
    return (
      <button
        onClick={() => dispatch({ type: 'select', id: node.id })}
        className={cn(
          "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[10px] font-mono transition-colors text-left",
          isActive 
            ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20" 
            : "text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
        )}
        style={{ paddingLeft: `${depth * 8 + 8}px` }}
      >
        <Square size={10} className={isActive ? "text-white" : "text-zinc-400"} />
        <span className="truncate">{node.id}</span>
        {node.content?.length ? (
          <span className={cn("ml-auto px-1 rounded bg-zinc-400/20 text-[8px]", isActive ? "text-white" : "text-zinc-500")}>
            {node.content.length}
          </span>
        ) : null}
      </button>
    );
  }

  return (
    <div className="space-y-0.5">
      <div 
        className="flex items-center gap-2 px-2 py-1 text-[9px] font-black uppercase tracking-tighter text-zinc-400"
        style={{ paddingLeft: `${depth * 8 + 8}px` }}
      >
        {node.direction === 'horizontal' ? <Columns2 size={10} /> : <Rows2 size={10} />}
        <span>{node.direction} SPLIT ({Math.round(node.ratio * 100)}%)</span>
      </div>
      <SplitTreeNode node={node.first} activeId={activeId} depth={depth + 1} />
      <SplitTreeNode node={node.second} activeId={activeId} depth={depth + 1} />
    </div>
  );
};

const BoardInspector = ({ board }: { board: import('../state/types').Board }) => {
  return (
    <div className="p-3 space-y-5">
      <Section title="Canvas Configuration" icon={<Layout size={12} />}>
        <Field label="Identification">
          <input 
            className="w-full bg-zinc-100 dark:bg-zinc-900 border-0 rounded-lg px-2.5 py-2 text-[11px] font-medium outline-none focus:ring-1 focus:ring-blue-500 transition-all"
            value={board.name}
            onChange={(e) => dispatch({ type: 'updateBoard', id: board.id, patch: { name: e.target.value } })}
          />
        </Field>
        <Field label="Physical Bounds (PX)">
          <div className="grid grid-cols-2 gap-2">
            <div className="relative group">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[9px] text-zinc-400 font-black">W</span>
              <input 
                type="number"
                className="w-full bg-zinc-100 dark:bg-zinc-900 border-0 rounded-lg pl-7 pr-2.5 py-2 text-[11px] font-mono outline-none group-hover:bg-zinc-200 dark:group-hover:bg-zinc-800 transition-colors"
                value={board.canvasPreset.width}
                onChange={(e) => dispatch({ type: 'updateBoard', id: board.id, patch: { canvasPreset: { ...board.canvasPreset, width: Number(e.target.value) } } })}
              />
            </div>
            <div className="relative group">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[9px] text-zinc-400 font-black">H</span>
              <input 
                type="number"
                className="w-full bg-zinc-100 dark:bg-zinc-900 border-0 rounded-lg pl-7 pr-2.5 py-2 text-[11px] font-mono outline-none group-hover:bg-zinc-200 dark:group-hover:bg-zinc-800 transition-colors"
                value={board.canvasPreset.height}
                onChange={(e) => dispatch({ type: 'updateBoard', id: board.id, patch: { canvasPreset: { ...board.canvasPreset, height: Number(e.target.value) } } })}
              />
            </div>
          </div>
        </Field>
      </Section>
    </div>
  );
};

const PanelInspector = ({ board, panelId }: { board: import('../state/types').Board, panelId: string }) => {
  const panel = findPanel(board.tree, panelId);
  if (!panel) return null;
  const canDelete = panelIds(board.tree).length > 1;

  return (
    <div className="p-3 space-y-5 pt-3">
       <div className="flex items-center gap-2 mb-4">
         <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800">
           <Square size={14} className="text-zinc-500" />
         </div>
         <div className="flex-1 min-w-0">
           <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Leaf Panel</p>
           <p className="text-xs font-mono font-bold text-zinc-700 dark:text-zinc-200 truncate">{panelId}</p>
         </div>
         {canDelete && (
           <button
             onClick={() => dispatch({ type: 'removePanel', panelId })}
             title="Delete this panel (reflows space to its neighbor)"
             className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-rose-500 transition-colors"
           >
             <Trash2 size={14} />
           </button>
         )}
       </div>

       <Section title="Quick Actions" icon={<Grid3X3 size={12} />}>
         <div className="grid grid-cols-2 gap-2">
           <ActionButton
            onClick={() => dispatch({ type: 'split', id: panelId, dir: 'horizontal', newId: `P-${Math.random().toString(36).slice(2, 5).toUpperCase()}` })}
            icon={<Columns2 size={12} />}
            label="Split Cols"
           />
           <ActionButton
            onClick={() => dispatch({ type: 'split', id: panelId, dir: 'vertical', newId: `P-${Math.random().toString(36).slice(2, 5).toUpperCase()}` })}
            icon={<Rows2 size={12} />}
            label="Split Rows"
           />
         </div>
       </Section>

       <Section title="Panel Content" icon={<Type size={12} />}>
         {panel.content?.length ? (
           <div className="space-y-1">
             {panel.content.map(el => (
               <div key={el.id} className="group flex items-center gap-2 px-2 py-1.5 bg-zinc-100/50 dark:bg-zinc-900/50 rounded-lg border border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 transition-all">
                 <div className="p-1 rounded bg-white dark:bg-zinc-800 shadow-sm">
                   {el.kind === 'text' && <Type size={10} />}
                   {el.kind === 'button' && <MousePointer2 size={10} />}
                   {el.kind === 'box' && <Square size={10} />}
                 </div>
                 <div className="flex-1 min-w-0">
                   <p className="text-[10px] font-bold text-zinc-600 dark:text-zinc-300 truncate">{el.text || el.kind}</p>
                   <p className="text-[8px] font-mono text-zinc-400">{Math.round(el.pos.x)}%, {Math.round(el.pos.y)}%</p>
                 </div>
                 <button 
                  onClick={() => dispatch({ type: 'removeElement', panelId, elementId: el.id })}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-500 transition-all"
                 >
                   <Trash2 size={10} />
                 </button>
               </div>
             ))}
           </div>
         ) : (
           <div className="py-4 text-center border-2 border-dashed border-zinc-100 dark:border-zinc-900 rounded-xl">
             <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">Empty Panel</span>
           </div>
         )}
         <div className="grid grid-cols-2 gap-2 mt-2">
            {(['text', 'image', 'button', 'box', 'input', 'divider'] as const).map(kind => (
              <button
                key={kind}
                onClick={() => {
                  if (kind === 'image') { pickImage(panelId); return; }
                  dispatch({
                    type: 'addElement',
                    panelId,
                    element: {
                      id: `el-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
                      kind,
                      pos: { x: 10, y: 10 },
                      size: { w: kind === 'divider' ? 200 : 100, h: kind === 'divider' ? 1 : 40 },
                      text: kind === 'text' ? 'New Text' : kind === 'button' ? 'Action' : undefined
                    }
                  });
                }}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-[9px] font-bold uppercase tracking-widest text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
              >
                <Plus size={10} />
                <span>{kind}</span>
              </button>
            ))}
         </div>
       </Section>
    </div>
  );
};

const Section = ({ title, icon, children }: { title: string, icon: React.ReactNode, children: React.ReactNode }) => (
  <div className="space-y-2.5">
    <div className="flex items-center gap-2 text-zinc-400">
      <div className="p-1">
        {icon}
      </div>
      <span className="text-[9px] font-black uppercase tracking-[0.15em]">{title}</span>
    </div>
    <div className="space-y-4">{children}</div>
  </div>
);

const Field = ({ label, children }: { label: string, children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500 ml-1">{label}</label>
    {children}
  </div>
);

const ActionButton = ({ onClick, icon, label }: { onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-2 px-3 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg text-[10px] font-bold text-zinc-600 dark:text-zinc-300 transition-all border border-zinc-200/50 dark:border-zinc-800/50"
  >
    {icon}
    <span>{label}</span>
  </button>
);

/** Locate a leaf panel by id (read-only); returns null if absent. */
const findPanel = (node: SplitNode, panelId: string): any | null => {
  if (node.type === 'panel') return node.id === panelId ? node : null;
  return findPanel(node.first, panelId) ?? findPanel(node.second, panelId);
};
