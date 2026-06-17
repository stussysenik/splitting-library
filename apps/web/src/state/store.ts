import { BehaviorSubject } from 'rxjs';
import { useSyncExternalStore } from 'react';
import { reducer, initialState } from './reducer';
import type { AppState, Action } from './types';

/**
 * The reactive store (RD1). A single RxJS `BehaviorSubject` holds `AppState`.
 *
 * Teaching note (reactivity): a BehaviorSubject is an observable that (a) always
 * has a current value and (b) replays it to new subscribers. That makes it an
 * ideal app store — `getValue()` is the synchronous snapshot React needs, while
 * `.subscribe()` is the change stream. Derived concerns (the active panel, the
 * theme, a future undo log) can be expressed as RxJS operators off this subject
 * without React ever being involved.
 */
const state$ = new BehaviorSubject<AppState>(initialState);

/** The raw observable, for derived streams / debugging. */
export const appState$ = state$.asObservable();

/** Dispatch an action: compute the next state purely, then push it. */
export const dispatch = (action: Action): void => {
  state$.next(reducer(state$.getValue(), action));
};

export const getState = (): AppState => state$.getValue();

/**
 * Bridge the observable into React via `useSyncExternalStore`. We expose the
 * whole `AppState` (a stable reference between dispatches), so components read
 * the fields they need without risking the snapshot-identity loop that a
 * derived-object selector would cause.
 */
const subscribe = (onChange: () => void): (() => void) => {
  const sub = state$.subscribe(() => onChange());
  return () => sub.unsubscribe();
};

export const useAppState = (): AppState =>
  useSyncExternalStore(subscribe, getState, getState);
