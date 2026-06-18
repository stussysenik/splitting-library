import { useEffect } from 'react';
import { commands } from '../commands/registry';
import { dispatch, getState, useAppState } from '../state/store';

/**
 * True when the event target is a text entry surface. We should not hijack
 * global shortcuts (like 'T' for text or 'Backspace') if the user is typing.
 */
const isTyping = (el: EventTarget | null): boolean => {
  if (!(el instanceof HTMLElement)) return false;
  return (
    el.isContentEditable ||
    el.tagName === 'INPUT' ||
    el.tagName === 'TEXTAREA'
  );
};

/**
 * The global keyboard layer (Phase 4 — keyboard-shortcuts).
 * Listens for shortcuts defined in the command registry and dispatches them.
 * Input-safe: suppressed while a text element is being edited or focused.
 */
export const useShortcuts = (): void => {
  const { editingId } = useAppState();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if we're in the command palette (which has its own logic)
      // or if we're typing in an input/textarea.
      if (isTyping(e.target) || editingId) {
        // Exception: allow Escape to exit editing mode (handled by Element component)
        return;
      }

      for (const cmd of commands) {
        if (!cmd.shortcut) continue;

        const isMod = cmd.shortcut.includes('⌘');
        const key = cmd.shortcut.replace('⌘', '').toLowerCase();
        
        const modMatch = isMod ? (e.metaKey || e.ctrlKey) : (!e.metaKey && !e.ctrlKey);
        const keyMatch = e.key.toLowerCase() === key || (key === 'backspace' && e.key === 'Backspace');

        if (modMatch && keyMatch) {
          e.preventDefault();
          cmd.run({ state: getState(), dispatch });
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingId]);
};
