/**
 * Id minting for the UI layer. `core` stays deterministic and id-agnostic; the
 * non-determinism (randomness) lives here at the edge so the pure tree algebra
 * remains trivially testable.
 */

let panelCounter = 0;

/** A short, human-scannable panel id, e.g. `PX-07`. */
export const newPanelId = (): string => {
  panelCounter += 1;
  const rand = Math.floor(Math.random() * 90 + 10);
  return `PX-${rand}-${panelCounter}`;
};

/** A unique element id. */
export const newElementId = (): string =>
  `el-${Math.random().toString(36).slice(2, 9)}`;
