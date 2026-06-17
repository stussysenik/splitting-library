import type { SplitNode, SplitDirection } from 'core';
import { newPanelId } from '../lib/ids';

const p = (): Extract<SplitNode, { type: 'panel' }> => ({ type: 'panel', id: newPanelId() });

/** Build a perfectly equal N-way split tree in one direction. */
const equalSplit = (n: number, dir: SplitDirection, makeLeaf: () => SplitNode): SplitNode => {
  if (n <= 1) return makeLeaf();
  return {
    type: 'split',
    direction: dir,
    ratio: 1 / n,
    first: makeLeaf(),
    second: equalSplit(n - 1, dir, makeLeaf),
  };
};

/** Build a cols × rows grid by nesting equal vertical + horizontal splits. */
export const makeGrid = (cols: number, rows: number): SplitNode =>
  equalSplit(Math.max(1, cols), 'vertical', () =>
    equalSplit(Math.max(1, rows), 'horizontal', p)
  );

export interface WireframeTemplate {
  id: string;
  name: string;
  description: string;
  /** Returns a fresh tree with newly-minted panel IDs every call. */
  makeTree: () => SplitNode;
}

export const WIREFRAME_TEMPLATES: WireframeTemplate[] = [
  {
    id: 'blank',
    name: 'Blank',
    description: 'Empty canvas',
    makeTree: () => p(),
  },
  {
    id: 'mobile-app-shell',
    name: 'Mobile App Shell',
    description: 'Header · Content · Tab Bar',
    makeTree: () => ({
      type: 'split',
      direction: 'horizontal',
      ratio: 0.1,
      first: p(),
      second: {
        type: 'split',
        direction: 'horizontal',
        ratio: 0.87,
        first: p(),
        second: p(),
      },
    }),
  },
  {
    id: 'sidebar-layout',
    name: 'Sidebar',
    description: 'Left nav · Main content',
    makeTree: () => ({
      type: 'split',
      direction: 'vertical',
      ratio: 0.22,
      first: p(),
      second: p(),
    }),
  },
  {
    id: 'dashboard',
    name: 'Dashboard',
    description: 'Header · Sidebar · Main',
    makeTree: () => ({
      type: 'split',
      direction: 'horizontal',
      ratio: 0.11,
      first: p(),
      second: {
        type: 'split',
        direction: 'vertical',
        ratio: 0.22,
        first: p(),
        second: p(),
      },
    }),
  },
  {
    id: 'article',
    name: 'Article',
    description: 'Header · Body · Sidebar',
    makeTree: () => ({
      type: 'split',
      direction: 'horizontal',
      ratio: 0.1,
      first: p(),
      second: {
        type: 'split',
        direction: 'vertical',
        ratio: 0.67,
        first: p(),
        second: p(),
      },
    }),
  },
  {
    id: 'landing-hero',
    name: 'Landing Page',
    description: 'Hero · Features · Footer',
    makeTree: () => ({
      type: 'split',
      direction: 'horizontal',
      ratio: 0.42,
      first: p(),
      second: {
        type: 'split',
        direction: 'horizontal',
        ratio: 0.72,
        first: {
          type: 'split',
          direction: 'vertical',
          ratio: 0.33,
          first: p(),
          second: {
            type: 'split',
            direction: 'vertical',
            ratio: 0.5,
            first: p(),
            second: p(),
          },
        },
        second: p(),
      },
    }),
  },
  {
    id: 'two-col',
    name: 'Two Column',
    description: 'Equal side-by-side panels',
    makeTree: () => ({
      type: 'split',
      direction: 'vertical',
      ratio: 0.5,
      first: p(),
      second: p(),
    }),
  },
  {
    id: 'three-col',
    name: 'Three Column',
    description: 'Equal thirds layout',
    makeTree: () => ({
      type: 'split',
      direction: 'vertical',
      ratio: 0.33,
      first: p(),
      second: {
        type: 'split',
        direction: 'vertical',
        ratio: 0.5,
        first: p(),
        second: p(),
      },
    }),
  },
];
