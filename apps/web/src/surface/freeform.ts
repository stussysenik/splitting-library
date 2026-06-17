/**
 * Free-form resize modifier (D4 / RD4). Holding Alt/Option while dragging a
 * split handle defeats ratio snapping for that resize. The handle's commit runs
 * inside react-resizable-panels' `onLayoutChanged`, which hands us no event — so
 * we track the modifier globally here and read it at commit time.
 *
 * A module-level flag + listeners installed once keeps this O(1) regardless of
 * how many split nodes are on screen.
 */
export const freeForm = { active: false };

let installed = false;

export const installFreeFormTracker = (): void => {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const sync = (e: KeyboardEvent) => {
    freeForm.active = e.altKey;
  };
  window.addEventListener('keydown', sync);
  window.addEventListener('keyup', sync);
  window.addEventListener('blur', () => {
    freeForm.active = false;
  });
};
