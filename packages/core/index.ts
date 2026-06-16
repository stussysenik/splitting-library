export type SplitDirection = 'horizontal' | 'vertical';

export type SplitNode =
  | { type: 'panel'; id: string; content?: any }
  | {
      type: 'split';
      direction: SplitDirection;
      first: SplitNode;
      second: SplitNode;
      ratio: number;
    };

export const split = (
  node: SplitNode,
  targetId: string,
  direction: SplitDirection,
  newId: string
): SplitNode => {
  if (node.type === 'panel') {
    if (node.id === targetId) {
      return {
        type: 'split',
        direction,
        ratio: 0.5,
        first: node,
        second: { type: 'panel', id: newId },
      };
    }
    return node;
  }

  return {
    ...node,
    first: split(node.first, targetId, direction, newId),
    second: split(node.second, targetId, direction, newId),
  };
};

export const updateRatio = (
  node: SplitNode,
  firstId: string,
  secondId: string,
  ratio: number
): SplitNode => {
  if (node.type === 'panel') return node;

  // This is a simplified version; in a real tree, we'd need to identify the exact split
  // but for a viral hits, we'll keep the logic lean.
  return {
    ...node,
    first: updateRatio(node.first, firstId, secondId, ratio),
    second: updateRatio(node.second, firstId, secondId, ratio),
    ratio: (node.first.type === 'panel' && node.first.id === firstId) ? ratio : node.ratio
  };
};
