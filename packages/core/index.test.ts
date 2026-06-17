import { test, expect, describe } from 'bun:test';
import {
  split,
  splitEqual,
  updateRatio,
  updateRatioAt,
  snapRatio,
  addElement,
  updateElement,
  removeElement,
  findPanel,
  panelIds,
  panelRects,
  nearestPanel,
  DEFAULT_SNAP_TOLERANCE,
  type SplitNode,
  type PanelElement,
} from './index';

const leaf = (id: string): SplitNode => ({ type: 'panel', id });

const el = (id: string): PanelElement => ({
  id,
  kind: 'text',
  pos: { x: 10, y: 20 },
  size: { w: 120, h: 32 },
  text: 'hi',
});

describe('split', () => {
  test('splits the target panel into a 0.5 group', () => {
    const tree = split(leaf('A'), 'A', 'vertical', 'B');
    expect(tree.type).toBe('split');
    if (tree.type !== 'split') return;
    expect(tree.direction).toBe('vertical');
    expect(tree.ratio).toBe(0.5);
    expect(tree.first).toEqual(leaf('A'));
    expect(tree.second).toEqual(leaf('B'));
  });

  test('is immutable — original tree untouched', () => {
    const tree = leaf('A');
    split(tree, 'A', 'vertical', 'B');
    expect(tree).toEqual({ type: 'panel', id: 'A' });
  });

  test('reaches nested targets', () => {
    const t1 = split(leaf('A'), 'A', 'vertical', 'B');
    const t2 = split(t1, 'B', 'horizontal', 'C');
    expect(panelIds(t2)).toEqual(['A', 'B', 'C']);
  });
});

describe('splitEqual', () => {
  // Compute each leaf's absolute fraction of the original panel by walking the
  // ratios, so we can assert "equal regions" independent of tree shape.
  const fractions = (node: SplitNode, weight = 1): Record<string, number> => {
    if (node.type === 'panel') return { [node.id]: weight };
    return {
      ...fractions(node.first, weight * node.ratio),
      ...fractions(node.second, weight * (1 - node.ratio)),
    };
  };

  for (const n of [2, 3, 4]) {
    test(`n=${n} produces ${n} equal regions`, () => {
      const tree = splitEqual(leaf('A'), 'A', 'vertical', n);
      const ids = panelIds(tree);
      expect(ids.length).toBe(n);
      const fr = fractions(tree);
      for (const id of ids) {
        expect(fr[id]).toBeCloseTo(1 / n, 10);
      }
      // original panel is preserved as one of the leaves
      expect(ids).toContain('A');
    });
  }

  test('n<2 is a no-op', () => {
    expect(splitEqual(leaf('A'), 'A', 'vertical', 1)).toEqual(leaf('A'));
  });

  test('preserves content of the original panel', () => {
    const withContent = addElement(leaf('A'), 'A', el('e1'));
    const tree = splitEqual(withContent, 'A', 'horizontal', 3);
    const a = findPanel(tree, 'A');
    expect(a?.content).toEqual([el('e1')]);
    // the new siblings are empty
    const others = panelIds(tree).filter((id) => id !== 'A');
    for (const id of others) {
      expect(findPanel(tree, id)?.content ?? []).toEqual([]);
    }
  });
});

describe('snapRatio', () => {
  test('snaps to nearest clean fraction within tolerance', () => {
    expect(snapRatio(0.49)).toBe(0.5);
    expect(snapRatio(0.34)).toBeCloseTo(1 / 3, 10);
    expect(snapRatio(0.62)).toBe(0.618); // golden major
  });

  test('does not snap outside tolerance', () => {
    expect(snapRatio(0.45)).toBe(0.45); // 0.05 from 0.5, > 0.04
  });

  test('boundary: exactly at tolerance snaps', () => {
    expect(snapRatio(0.5 - DEFAULT_SNAP_TOLERANCE)).toBe(0.5);
  });

  test('picks the closest when two are in range', () => {
    // between 0.2 and 0.25; 0.24 is closer to 0.25
    expect(snapRatio(0.24)).toBe(0.25);
  });

  test('honors a custom set', () => {
    expect(snapRatio(0.7, [0.7], 0.01)).toBe(0.7);
    expect(snapRatio(0.5, [0.7], 0.01)).toBe(0.5); // unchanged, out of range
  });
});

describe('content helpers', () => {
  test('addElement appends immutably', () => {
    const t0 = leaf('A');
    const t1 = addElement(t0, 'A', el('e1'));
    expect(findPanel(t1, 'A')?.content).toEqual([el('e1')]);
    expect(findPanel(t0, 'A')?.content).toBeUndefined();
  });

  test('updateElement patches matching element only', () => {
    let t = addElement(leaf('A'), 'A', el('e1'));
    t = addElement(t, 'A', el('e2'));
    t = updateElement(t, 'A', 'e2', { text: 'changed' });
    const content = findPanel(t, 'A')?.content ?? [];
    expect(content.find((e) => e.id === 'e1')?.text).toBe('hi');
    expect(content.find((e) => e.id === 'e2')?.text).toBe('changed');
  });

  test('removeElement deletes by id', () => {
    let t = addElement(leaf('A'), 'A', el('e1'));
    t = addElement(t, 'A', el('e2'));
    t = removeElement(t, 'A', 'e1');
    expect((findPanel(t, 'A')?.content ?? []).map((e) => e.id)).toEqual(['e2']);
  });

  test('helpers target the right panel in a split tree', () => {
    let t = split(leaf('A'), 'A', 'vertical', 'B');
    t = addElement(t, 'B', el('e1'));
    expect(findPanel(t, 'A')?.content ?? []).toEqual([]);
    expect(findPanel(t, 'B')?.content).toEqual([el('e1')]);
  });
});

describe('split preserves content', () => {
  test('original keeps content, sibling starts empty', () => {
    const withContent = addElement(leaf('A'), 'A', el('e1'));
    const tree = split(withContent, 'A', 'vertical', 'B');
    expect(findPanel(tree, 'A')?.content).toEqual([el('e1')]);
    expect(findPanel(tree, 'B')?.content).toBeUndefined();
  });
});

describe('updateRatio', () => {
  test('updates only the matching split pair', () => {
    const tree = split(leaf('A'), 'A', 'vertical', 'B');
    const next = updateRatio(tree, 'A', 'B', 0.7);
    expect(next.type === 'split' && next.ratio).toBe(0.7);
  });
});

describe('updateRatioAt', () => {
  test('empty path targets the node itself', () => {
    const tree = split(leaf('A'), 'A', 'vertical', 'B');
    const next = updateRatioAt(tree, [], 0.3);
    expect(next.type === 'split' && next.ratio).toBe(0.3);
  });

  test('reaches a nested split a leaf-pair match cannot', () => {
    // root split whose `second` is itself a split — updateRatio(firstId,secondId)
    // cannot address the root because `second` is not a leaf.
    let t = split(leaf('A'), 'A', 'vertical', 'B');
    t = split(t, 'B', 'horizontal', 'C'); // B becomes a nested split
    const next = updateRatioAt(t, [], 0.8);
    expect(next.type === 'split' && next.ratio).toBe(0.8);
    // descend into the nested split via path
    const nested = updateRatioAt(t, ['second'], 0.25);
    if (nested.type !== 'split' || nested.second.type !== 'split') throw new Error('shape');
    expect(nested.second.ratio).toBe(0.25);
    expect(nested.ratio).toBe(0.5); // root untouched
  });

  test('is immutable and a no-op on a panel', () => {
    const p = leaf('A');
    expect(updateRatioAt(p, ['first'], 0.9)).toEqual(p);
  });
});

describe('panelRects', () => {
  test('single panel fills the unit square', () => {
    expect(panelRects(leaf('A'))).toEqual([{ id: 'A', x: 0, y: 0, w: 1, h: 1 }]);
  });

  test('horizontal split lays children side by side along X', () => {
    const tree = split(leaf('A'), 'A', 'horizontal', 'B'); // ratio 0.5
    const rects = panelRects(tree);
    expect(rects).toEqual([
      { id: 'A', x: 0, y: 0, w: 0.5, h: 1 },
      { id: 'B', x: 0.5, y: 0, w: 0.5, h: 1 },
    ]);
  });

  test('vertical split stacks children along Y', () => {
    const tree = split(leaf('A'), 'A', 'vertical', 'B');
    const rects = panelRects(tree);
    expect(rects).toEqual([
      { id: 'A', x: 0, y: 0, w: 1, h: 0.5 },
      { id: 'B', x: 0, y: 0.5, w: 1, h: 0.5 },
    ]);
  });
});

describe('nearestPanel', () => {
  // a 2x2-ish grid: columns A|B, each split into rows
  const grid = (() => {
    let t = split(leaf('A'), 'A', 'horizontal', 'B'); // A left, B right
    t = split(t, 'A', 'vertical', 'C'); // A top-left, C bottom-left
    t = split(t, 'B', 'vertical', 'D'); // B top-right, D bottom-right
    return t;
  })();

  test('moves right across the column boundary', () => {
    expect(nearestPanel(grid, 'A', 'right')).toBe('B');
    expect(nearestPanel(grid, 'C', 'right')).toBe('D');
  });

  test('moves down within a column', () => {
    expect(nearestPanel(grid, 'A', 'down')).toBe('C');
    expect(nearestPanel(grid, 'B', 'down')).toBe('D');
  });

  test('stays put when no panel lies that way', () => {
    expect(nearestPanel(grid, 'A', 'left')).toBe('A');
    expect(nearestPanel(grid, 'A', 'up')).toBe('A');
  });
});

describe('JSON round-trip', () => {
  test('typed content survives serialize/parse', () => {
    let t = addElement(leaf('A'), 'A', el('e1'));
    t = split(t, 'A', 'horizontal', 'B');
    const round = JSON.parse(JSON.stringify(t)) as SplitNode;
    expect(round).toEqual(t);
    expect(findPanel(round, 'A')?.content).toEqual([el('e1')]);
  });
});
