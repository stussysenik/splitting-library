import type { SplitNode } from 'core';
import { cn } from '../lib/cn';

interface Props {
  node: SplitNode;
  className?: string;
  style?: React.CSSProperties;
}

/** Renders a tiny proportional preview of a SplitNode tree using nested flex divs. */
export const MiniCanvas = ({ node, className, style }: Props) => {
  if (node.type === 'panel') {
    return (
      <div
        className={cn('bg-zinc-200 dark:bg-zinc-700 rounded-[1px]', className)}
        style={style}
      />
    );
  }

  const isRow = node.direction === 'vertical';

  return (
    <div
      className={cn('flex', isRow ? 'flex-row' : 'flex-col', className)}
      style={style}
    >
      <MiniCanvas
        node={node.first}
        style={{ flex: node.ratio }}
        className="min-w-0 min-h-0"
      />
      <div
        className="bg-zinc-400 dark:bg-zinc-500 shrink-0"
        style={isRow ? { width: 1 } : { height: 1 }}
      />
      <MiniCanvas
        node={node.second}
        style={{ flex: 1 - node.ratio }}
        className="min-w-0 min-h-0"
      />
    </div>
  );
};
