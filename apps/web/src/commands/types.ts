import type { AppState, Action } from '../state/types';

/**
 * The context handed to every command at invocation time: a read-only snapshot
 * of state plus the dispatch function. Commands are pure intent — they decide
 * *what* to do from `state` and express it as `dispatch(action)`.
 */
export interface CommandContext {
  state: AppState;
  dispatch: (action: Action) => void;
}

/**
 * A single command record (D1 — the command bus). Deliberately flat data, no
 * class hierarchy: the palette renders this list, the shortcut layer binds
 * `shortcut`, and the help overlay enumerates it — all from one registry, which
 * makes "every action reachable by palette AND shortcut" structural.
 */
export interface Command {
  id: string;
  title: string;
  keywords: string[];
  group: string;
  /** Human-readable accelerator, e.g. "⌘0" or "v". Bound by the shortcut layer. */
  shortcut?: string;
  /** Whether the command applies in the current context (default: always). */
  enabled?: (ctx: CommandContext) => boolean;
  run: (ctx: CommandContext) => void;
}
