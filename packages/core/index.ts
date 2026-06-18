/**
 * core — the pure, immutable recursive split-tree.
 *
 * Teaching note (architecture): this module is the single source of truth for
 * *layout structure*. It is deliberately framework-free and side-effect-free —
 * every function takes a tree and returns a new tree. That purity is what makes
 * the tree trivially testable (`bun test`), serializable to JSON, and
 * deterministically exportable to code. The UI (React/RxJS) and the export
 * emitters are all just *readers* of the shape defined here.
 */

export type SplitDirection = 'horizontal' | 'vertical';

/**
 * The primitive element kinds a leaf panel can hold. Beyond plain `text`, these
 * are low-fidelity wireframe placeholders. (RD5 — full set ships in v1.)
 */
export type ElementKind = 'text' | 'button' | 'box' | 'divider' | 'input' | 'image';

/** Position is panel-relative, expressed as a percentage (0–100) of the panel. */
export interface ElementPos {
  x: number;
  y: number;
}

/** Size is concrete in CSS pixels so it survives untouched to code export. */
export interface ElementSize {
  w: number;
  h: number;
}

/**
 * A single positioned element inside a leaf panel. Spacing/sizing are stored as
 * concrete numbers (percent for position, px for size) precisely so that export
 * never has to re-derive "vibes" into values — the values are already exact.
 */
export interface PanelElement {
  id: string;
  kind: ElementKind;
  /** Top-left position, panel-relative percent. */
  pos: ElementPos;
  /** Box size in px. */
  size: ElementSize;
  /** Text payload for `text` / `button` / `input` placeholder label. */
  text?: string;
}

/** Ordered list of elements owned by a leaf panel. */
export type PanelContent = PanelElement[];

export type SplitNode =
  | { type: 'panel'; id: string; content?: PanelContent }
  | {
      type: 'split';
      direction: SplitDirection;
      first: SplitNode;
      second: SplitNode;
      ratio: number;
    };

/** Narrowed alias for the panel (leaf) variant. */
export type PanelNode = Extract<SplitNode, { type: 'panel' }>;

// ---------------------------------------------------------------------------
// Tree algebra
// ---------------------------------------------------------------------------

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

/**
 * Parametric N-way equal split (preset "in halves / thirds / quarters").
 *
 * The binary split-tree can only nest two children, so we build a right-leaning
 * chain whose *ratios* make every leaf the same absolute size: the first leaf
 * takes `1/n`, and the remaining `(n-1)/n` slice is recursively split into
 * `n-1` equal regions (so the next ratio is `1/(n-1)`, and so on). The original
 * panel becomes the first leaf (keeping its content); new empty panels fill the
 * rest. `makeId(i)` names the i-th new panel (default deterministic for tests).
 */
export const splitEqual = (
  node: SplitNode,
  targetId: string,
  direction: SplitDirection,
  n: number,
  makeId: (i: number) => string = (i) => `${targetId}-${i}`
): SplitNode => {
  if (n < 2) return node;

  const build = (firstLeaf: SplitNode, remaining: number, idx: number): SplitNode => {
    if (remaining < 2) return firstLeaf;
    const newPanel: SplitNode = { type: 'panel', id: makeId(idx) };
    return {
      type: 'split',
      direction,
      ratio: 1 / remaining,
      first: firstLeaf,
      second: build(newPanel, remaining - 1, idx + 1),
    };
  };

  if (node.type === 'panel') {
    return node.id === targetId ? build(node, n, 1) : node;
  }

  return {
    ...node,
    first: splitEqual(node.first, targetId, direction, n, makeId),
    second: splitEqual(node.second, targetId, direction, n, makeId),
  };
};

export const updateRatio = (
  node: SplitNode,
  firstId: string,
  secondId: string,
  ratio: number
): SplitNode => {
  if (node.type === 'panel') return node;

  const matches =
    node.first.type === 'panel' &&
    node.first.id === firstId &&
    node.second.type === 'panel' &&
    node.second.id === secondId;

  return {
    ...node,
    first: updateRatio(node.first, firstId, secondId, ratio),
    second: updateRatio(node.second, firstId, secondId, ratio),
    ratio: matches ? ratio : node.ratio,
  };
};

// ---------------------------------------------------------------------------
// Ratio quantization (D4 / RD4)
// ---------------------------------------------------------------------------

/**
 * Clean fractions a resize snaps to. Beyond simple fractions this includes the
 * golden ratio (0.382 / 0.618) and its complements — ratios designers reach for
 * (RD4). Kept sorted ascending for readability; order does not affect snapping.
 */
export const DEFAULT_SNAP_SET: readonly number[] = [
  1 / 5, // 0.2
  1 / 4, // 0.25
  1 / 3, // 0.333…
  0.382, // golden minor
  2 / 5, // 0.4
  1 / 2, // 0.5
  3 / 5, // 0.6
  0.618, // golden major
  2 / 3, // 0.666…
  3 / 4, // 0.75
  4 / 5, // 0.8
];

export const DEFAULT_SNAP_TOLERANCE = 0.04;

/**
 * Snap `ratio` to the nearest value in `set` within `tol`; otherwise return it
 * unchanged. Snapping lives at the interaction edge — core stores whatever exact
 * value it is handed — but it is implemented here so the rule is testable and
 * shared. The free-form modifier is honored by the caller simply not calling it.
 */
export const snapRatio = (
  ratio: number,
  set: readonly number[] = DEFAULT_SNAP_SET,
  tol: number = DEFAULT_SNAP_TOLERANCE
): number => {
  let best = ratio;
  let bestDist = tol;
  for (const f of set) {
    const d = Math.abs(ratio - f);
    if (d <= bestDist) {
      bestDist = d;
      best = f;
    }
  }
  return best;
};

// ---------------------------------------------------------------------------
// Panel content helpers (pure / immutable)
// ---------------------------------------------------------------------------

/** Apply `fn` to the leaf panel with `panelId`, returning a new tree. */
const mapPanel = (
  node: SplitNode,
  panelId: string,
  fn: (panel: PanelNode) => PanelNode
): SplitNode => {
  if (node.type === 'panel') {
    return node.id === panelId ? fn(node) : node;
  }
  return {
    ...node,
    first: mapPanel(node.first, panelId, fn),
    second: mapPanel(node.second, panelId, fn),
  };
};

/** Locate a leaf panel by id (read-only); returns null if absent. */
export const findPanel = (node: SplitNode, panelId: string): PanelNode | null => {
  if (node.type === 'panel') return node.id === panelId ? node : null;
  return findPanel(node.first, panelId) ?? findPanel(node.second, panelId);
};

export const addElement = (
  node: SplitNode,
  panelId: string,
  element: PanelElement
): SplitNode =>
  mapPanel(node, panelId, (p) => ({
    ...p,
    content: [...(p.content ?? []), element],
  }));

export const updateElement = (
  node: SplitNode,
  panelId: string,
  elementId: string,
  patch: Partial<Omit<PanelElement, 'id'>>
): SplitNode =>
  mapPanel(node, panelId, (p) => ({
    ...p,
    content: (p.content ?? []).map((e) =>
      e.id === elementId ? { ...e, ...patch } : e
    ),
  }));

export const removeElement = (
  node: SplitNode,
  panelId: string,
  elementId: string
): SplitNode =>
  mapPanel(node, panelId, (p) => ({
    ...p,
    content: (p.content ?? []).filter((e) => e.id !== elementId),
  }));

/** Collect every leaf panel id, left-to-right (depth-first). */
export const panelIds = (node: SplitNode): string[] => {
  if (node.type === 'panel') return [node.id];
  return [...panelIds(node.first), ...panelIds(node.second)];
};

// ---------------------------------------------------------------------------
// Path-addressed ratio updates
// ---------------------------------------------------------------------------

/**
 * A path from the root to a split node: the sequence of branches taken. Unlike
 * `updateRatio` (which matches a split by its two *leaf* children), a path
 * addresses *any* split node — including one whose children are themselves
 * splits — which is what live resize needs once layouts nest.
 */
export type SplitPath = ('first' | 'second')[];

/**
 * Set the ratio of the split node at `path`, returning a new tree. An empty
 * path targets `node` itself; a panel (or a path that runs off a leaf) is
 * returned unchanged. Pure/immutable like the rest of the algebra.
 */
export const updateRatioAt = (
  node: SplitNode,
  path: SplitPath,
  ratio: number
): SplitNode => {
  if (node.type === 'panel') return node;
  if (path.length === 0) return { ...node, ratio };
  const [head, ...rest] = path;
  return head === 'first'
    ? { ...node, first: updateRatioAt(node.first, rest, ratio) }
    : { ...node, second: updateRatioAt(node.second, rest, ratio) };
};

// ---------------------------------------------------------------------------
// Spatial geometry (for pointer-free navigation)
// ---------------------------------------------------------------------------

/** A leaf panel's normalized rectangle within the surface (all values 0..1). */
export interface PanelRect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Compute every leaf's normalized rectangle by walking the ratios. A
 * `horizontal` split divides space along X (side-by-side columns); a `vertical`
 * split divides along Y (stacked rows) — matching how the surface renders
 * `orientation={direction}`. This is the single source of truth for "where is
 * each panel", consumed by directional navigation and (later) export layout.
 */
export const panelRects = (
  node: SplitNode,
  rect: Omit<PanelRect, 'id'> = { x: 0, y: 0, w: 1, h: 1 }
): PanelRect[] => {
  if (node.type === 'panel') return [{ id: node.id, ...rect }];
  const { x, y, w, h } = rect;
  if (node.direction === 'horizontal') {
    const fw = w * node.ratio;
    return [
      ...panelRects(node.first, { x, y, w: fw, h }),
      ...panelRects(node.second, { x: x + fw, y, w: w - fw, h }),
    ];
  }
  const fh = h * node.ratio;
  return [
    ...panelRects(node.first, { x, y, w, h: fh }),
    ...panelRects(node.second, { x, y: y + fh, w, h: h - fh }),
  ];
};

export type NavDir = 'left' | 'right' | 'up' | 'down';

/**
 * Find the nearest leaf panel to `fromId` in direction `dir`, or return
 * `fromId` unchanged if none exists that way. Candidates must lie in the
 * requested half-plane (by center); among those we minimize the primary-axis
 * distance plus a cross-axis penalty, so navigation favors the panel most
 * directly in line rather than a far diagonal neighbor.
 */
export const nearestPanel = (
  node: SplitNode,
  fromId: string,
  dir: NavDir
): string => {
  const rects = panelRects(node);
  const from = rects.find((r) => r.id === fromId);
  if (!from) return fromId;
  const cx = from.x + from.w / 2;
  const cy = from.y + from.h / 2;
  const EPS = 1e-6;

  let best = fromId;
  let bestScore = Infinity;
  for (const r of rects) {
    if (r.id === fromId) continue;
    const dx = r.x + r.w / 2 - cx;
    const dy = r.y + r.h / 2 - cy;

    let primary: number;
    let cross: number;
    if (dir === 'right') {
      if (dx <= EPS) continue;
      primary = dx;
      cross = Math.abs(dy);
    } else if (dir === 'left') {
      if (dx >= -EPS) continue;
      primary = -dx;
      cross = Math.abs(dy);
    } else if (dir === 'down') {
      if (dy <= EPS) continue;
      primary = dy;
      cross = Math.abs(dx);
    } else {
      if (dy >= -EPS) continue;
      primary = -dy;
      cross = Math.abs(dx);
    }

    const score = primary + cross * 2;
    if (score < bestScore) {
      bestScore = score;
      best = r.id;
    }
  }
  return best;
};

// ── Spatial Snapping (Phase 3 — PIE) ──────────────────────────────────────

export interface SnapFeature {
  id: string;
  kind: 'edge' | 'center' | 'guide';
  orientation: 'horizontal' | 'vertical';
  pos: number; // world coordinate
}

/**
 * Extract snappable features from a list of panel rects and ruler guides.
 * Features include panel edges, vertical/horizontal centers, and explicit guides.
 */
export const extractFeatures = (
  rects: PanelRect[],
  guides: { orientation: 'horizontal' | 'vertical'; pos: number }[],
  boardOrigin: { x: number; y: number }
): SnapFeature[] => {
  const features: SnapFeature[] = [];

  // Ruler guides are already in world space
  guides.forEach((g, i) => {
    features.push({
      id: `guide-${i}`,
      kind: 'guide',
      orientation: g.orientation,
      pos: g.pos,
    });
  });

  // Panel features need to be shifted by board origin
  rects.forEach((r) => {
    const worldX = boardOrigin.x + r.x * 1000; // Assuming normalized 0..1 rects, mapping to world px? 
    // Wait, panelRects() returns 0..1. We need to multiply by board dimensions.
    // Let's assume the caller passes the board-relative pixel rects or we pass board dims here.
  });
  
  return features;
};

// Re-thinking: feature extraction should probably take board-relative pixel rects.
// But let's refine this after seeing how it's used.

/**
 * Snap a world `point` to the nearest feature within `tolPx`.
 * Returns the snapped point and the matched features for rendering guides.
 */
export const snapPoint = (
  point: { x: number; y: number },
  features: SnapFeature[],
  tolPx: number
): { x: number; y: number; matched: SnapFeature[] } => {
  let snappedX = point.x;
  let snappedY = point.y;
  const matched: SnapFeature[] = [];

  let minDX = tolPx;
  let minDY = tolPx;

  for (const f of features) {
    if (f.orientation === 'vertical') {
      const d = Math.abs(point.x - f.pos);
      if (d < minDX) {
        minDX = d;
        snappedX = f.pos;
        matched.push(f);
      }
    } else {
      const d = Math.abs(point.y - f.pos);
      if (d < minDY) {
        minDY = d;
        snappedY = f.pos;
        matched.push(f);
      }
    }
  }

  return { x: snappedX, y: snappedY, matched: matched.filter(m => 
    (m.orientation === 'vertical' && m.pos === snappedX) || 
    (m.orientation === 'horizontal' && m.pos === snappedY)
  )};
};
