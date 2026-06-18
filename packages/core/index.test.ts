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
  removePanel,
  extractFeatures,
  nearestFeature,
  snapPoint,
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

describe('removePanel', () => {
  test('collapses a 50/50 split into the surviving sibling', () => {
    const t = split(leaf('A'), 'A', 'horizontal', 'B');
    expect(removePanel(t, 'B')).toEqual(leaf('A'));
    expect(removePanel(t, 'A')).toEqual(leaf('B'));
  });

  test('removing a nested leaf reflows space to its neighbor', () => {
    // ((A|B) | C): remove A → (B | C)
    let t = split(leaf('A'), 'A', 'horizontal', 'C'); // (A | C)
    t = split(t, 'A', 'horizontal', 'B'); // ((A | B) | C)
    const after = removePanel(t, 'A');
    expect(panelIds(after)).toEqual(['B', 'C']);
  });

  test('the surviving sibling subtree is preserved whole', () => {
    // (C | (A|B)): remove C → (A|B) subtree intact
    let t = split(leaf('C'), 'C', 'vertical', 'A'); // (C | A)
    t = split(t, 'A', 'horizontal', 'B'); // (C | (A|B))
    const after = removePanel(t, 'C');
    expect(after.type).toBe('split');
    expect(panelIds(after)).toEqual(['A', 'B']);
  });

  test('root panel cannot be removed (board keeps ≥1 panel)', () => {
    expect(removePanel(leaf('A'), 'A')).toEqual(leaf('A'));
  });

  test('removing content-bearing sibling keeps the other intact', () => {
    let t = addElement(leaf('A'), 'A', el('e1'));
    t = split(t, 'A', 'horizontal', 'B');
    const after = removePanel(t, 'B');
    expect(findPanel(after, 'A')?.content).toEqual([el('e1')]);
  });
});

// ── Spatial snapping (B.2 / B.3) ────────────────────────────────────────────

describe('extractFeatures', () => {
  const find = (fs: ReturnType<typeof extractFeatures>, o: 'vertical' | 'horizontal') =>
    fs.filter((f) => f.orientation === o).map((f) => f.pos).sort((a, b) => a - b);

  test('single panel at real board dimensions yields edges + centers', () => {
    const rects = panelRects(leaf('A')); // one rect {0,0,1,1}
    const fs = extractFeatures(rects, [], { x: 0, y: 0 }, { w: 1000, h: 800 });
    // vertical lines: left 0, center 500, right 1000
    expect(find(fs, 'vertical')).toEqual([0, 500, 1000]);
    // horizontal lines: top 0, center 400, bottom 800
    expect(find(fs, 'horizontal')).toEqual([0, 400, 800]);
    expect(fs.find((f) => f.kind === 'center' && f.pos === 500)).toBeTruthy();
  });

  test('board origin offsets every feature into world space', () => {
    const rects = panelRects(leaf('A'));
    const fs = extractFeatures(rects, [], { x: 2000, y: 100 }, { w: 1000, h: 800 });
    expect(find(fs, 'vertical')).toEqual([2000, 2500, 3000]);
    expect(find(fs, 'horizontal')).toEqual([100, 500, 900]);
  });

  test('a 50/50 horizontal split shares the middle edge (deduped) at 500', () => {
    const tree = split(leaf('A'), 'A', 'horizontal', 'B'); // ratio 0.5
    const fs = extractFeatures(panelRects(tree), [], { x: 0, y: 0 }, { w: 1000, h: 800 });
    const verticals = find(fs, 'vertical');
    // A: 0,250,500 · B: 500,750,1000 — shared 500 collapses to one
    expect(verticals).toEqual([0, 250, 500, 750, 1000]);
  });

  test('ruler guides are included as world-space features', () => {
    const fs = extractFeatures(
      [],
      [{ id: 'g1', orientation: 'vertical', pos: 333 }],
      { x: 0, y: 0 },
      { w: 1000, h: 800 }
    );
    expect(fs).toHaveLength(1);
    expect(fs[0]).toMatchObject({ kind: 'guide', orientation: 'vertical', pos: 333 });
  });
});

describe('nearestFeature', () => {
  const fs = extractFeatures(panelRects(leaf('A')), [], { x: 0, y: 0 }, { w: 1000, h: 800 });

  test('finds the closest vertical line by x distance', () => {
    const r = nearestFeature({ x: 470, y: 0 }, fs, 'vertical');
    expect(r?.feature.pos).toBe(500);
    expect(r?.distance).toBe(30);
  });

  test('axis is independent — horizontal query ignores vertical lines', () => {
    const r = nearestFeature({ x: 470, y: 410 }, fs, 'horizontal');
    expect(r?.feature.pos).toBe(400);
    expect(r?.distance).toBe(10);
  });

  test('returns null when no feature exists on the axis', () => {
    expect(nearestFeature({ x: 0, y: 0 }, [], 'vertical')).toBeNull();
  });
});

describe('snapPoint', () => {
  const fs = extractFeatures(panelRects(leaf('A')), [], { x: 0, y: 0 }, { w: 1000, h: 800 });

  test('snaps both axes to nearest features within tolerance', () => {
    const r = snapPoint({ x: 492, y: 406 }, fs, 10);
    expect(r.x).toBe(500);
    expect(r.y).toBe(400);
    expect(r.matched).toHaveLength(2);
  });

  test('leaves a coordinate untouched when outside tolerance', () => {
    const r = snapPoint({ x: 480, y: 400 }, fs, 10); // 20px from center 500
    expect(r.x).toBe(480); // not snapped
    expect(r.y).toBe(400); // snapped exactly
    expect(r.matched).toHaveLength(1);
  });

  test('tolerance is screen-space: divided by zoom (D3)', () => {
    const p = { x: 485, y: 0 }; // 15px from center 500
    // At 100% zoom, 10px tolerance < 15px gap → no snap.
    expect(snapPoint(p, fs, 10, 1).x).toBe(485);
    // At 50% zoom, world tolerance doubles to 20px > 15px gap → snaps.
    expect(snapPoint(p, fs, 10, 0.5).x).toBe(500);
    // At 200% zoom, world tolerance halves to 5px < 15px gap → no snap.
    expect(snapPoint(p, fs, 10, 2).x).toBe(485);
  });
});
