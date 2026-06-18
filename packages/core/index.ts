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
  /**
   * Image source for `image` elements — a data URL (base64, inlined for JSON
   * portability per D10) or a remote URL. Undefined for non-image kinds.
   */
  src?: string;
  /** How an image fills its box. Defaults to `cover`. */
  fit?: 'cover' | 'contain' | 'fill';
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

/**
 * Remove a leaf panel, collapsing its parent split into the surviving sibling
 * (the sibling — subtree and all — takes the parent's place). This is the
 * inverse of `split`: deleting a grid cell reflows its space back to its
 * neighbor. The **root** panel cannot be removed — a board always has at least
 * one panel — so removing it (or an absent id) returns the tree unchanged.
 * Pure/immutable.
 */
export const removePanel = (node: SplitNode, panelId: string): SplitNode => {
  if (node.type === 'panel') return node; // root leaf (or not found) — unchanged
  if (node.first.type === 'panel' && node.first.id === panelId) return node.second;
  if (node.second.type === 'panel' && node.second.id === panelId) return node.first;
  return {
    ...node,
    first: removePanel(node.first, panelId),
    second: removePanel(node.second, panelId),
  };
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

/**
 * A snappable feature in **world coordinates**. `orientation` names the line's
 * axis: a `'vertical'` feature is a vertical line (fixed `x`), so it constrains
 * the *x* coordinate of a snapped point; a `'horizontal'` feature is a
 * horizontal line (fixed `y`). `pos` is that fixed coordinate in world px.
 */
export interface SnapFeature {
  id: string;
  kind: 'edge' | 'center' | 'guide';
  orientation: 'horizontal' | 'vertical';
  pos: number; // world coordinate (px)
}

/**
 * Build the snap feature set for one board from its normalized panel rects.
 *
 * `panelRects()` returns rectangles in a normalized 0..1 space (resolution
 * independent). To snap in the shared world canvas we scale each into world px
 * using the board's pixel `size` and translate by its `origin`. Every panel
 * contributes four **edges** (left/right vertical, top/bottom horizontal) and
 * two **centers** (vertical/horizontal). Ruler `guides` are already world-space
 * and pass through unchanged. Duplicate lines (adjacent panels share an edge)
 * are collapsed so the feature set stays small (D2 — analytic, not rasterized).
 */
export const extractFeatures = (
  rects: PanelRect[],
  guides: { id?: string; orientation: 'horizontal' | 'vertical'; pos: number }[],
  boardOrigin: { x: number; y: number },
  boardSize: { w: number; h: number }
): SnapFeature[] => {
  const seen = new Set<string>();
  const features: SnapFeature[] = [];

  const push = (
    id: string,
    kind: SnapFeature['kind'],
    orientation: SnapFeature['orientation'],
    pos: number
  ) => {
    // Collapse near-identical lines (shared edges) to one feature. Round to a
    // hundredth of a px so floating-point drift never duplicates a line.
    const key = `${orientation}:${Math.round(pos * 100)}`;
    if (seen.has(key)) return;
    seen.add(key);
    features.push({ id, kind, orientation, pos });
  };

  // Guides first so a user guide "wins" the id slot on a shared coordinate.
  guides.forEach((g, i) => push(g.id ?? `guide-${i}`, 'guide', g.orientation, g.pos));

  rects.forEach((r) => {
    const x0 = boardOrigin.x + r.x * boardSize.w;
    const x1 = boardOrigin.x + (r.x + r.w) * boardSize.w;
    const y0 = boardOrigin.y + r.y * boardSize.h;
    const y1 = boardOrigin.y + (r.y + r.h) * boardSize.h;
    push(`${r.id}-l`, 'edge', 'vertical', x0);
    push(`${r.id}-r`, 'edge', 'vertical', x1);
    push(`${r.id}-t`, 'edge', 'horizontal', y0);
    push(`${r.id}-b`, 'edge', 'horizontal', y1);
    push(`${r.id}-cx`, 'center', 'vertical', (x0 + x1) / 2);
    push(`${r.id}-cy`, 'center', 'horizontal', (y0 + y1) / 2);
  });

  return features;
};

/**
 * Nearest feature to `point` along one axis. A `'vertical'` query compares the
 * point's *x* against vertical lines; `'horizontal'` compares *y*. Returns the
 * matched feature and its absolute world-space distance, or `null` if no
 * feature exists on that axis. The signed distance field (D2) is sampled here
 * lazily — no grid is rasterized.
 */
export const nearestFeature = (
  point: { x: number; y: number },
  features: SnapFeature[],
  orientation: 'horizontal' | 'vertical'
): { feature: SnapFeature; distance: number } | null => {
  const v = orientation === 'vertical' ? point.x : point.y;
  let best: SnapFeature | null = null;
  let bestDist = Infinity;
  for (const f of features) {
    if (f.orientation !== orientation) continue;
    const d = Math.abs(v - f.pos);
    if (d < bestDist) {
      bestDist = d;
      best = f;
    }
  }
  return best ? { feature: best, distance: bestDist } : null;
};

/**
 * Snap a world `point` to the nearest features within a **screen-space**
 * tolerance. Tolerance is given in screen px and divided by `zoom` (D3) so
 * magnetism feels constant to the hand at any zoom: at 200% zoom the world-space
 * pull radius halves, at 50% it doubles. Each axis snaps independently, so a
 * point can latch onto a vertical guide and a horizontal edge at once. Returns
 * the snapped point and the matched features (to draw alignment guides).
 */
export const snapPoint = (
  point: { x: number; y: number },
  features: SnapFeature[],
  tolPx: number,
  zoom: number = 1
): { x: number; y: number; matched: SnapFeature[] } => {
  const worldTol = tolPx / zoom;
  const matched: SnapFeature[] = [];
  let x = point.x;
  let y = point.y;

  const v = nearestFeature(point, features, 'vertical');
  if (v && v.distance <= worldTol) {
    x = v.feature.pos;
    matched.push(v.feature);
  }
  const h = nearestFeature(point, features, 'horizontal');
  if (h && h.distance <= worldTol) {
    y = h.feature.pos;
    matched.push(h.feature);
  }

  return { x, y, matched };
};
