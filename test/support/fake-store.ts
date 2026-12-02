// A zustand-shaped store without React: the hook form reads through its
// selector, subscribers see every set with the state before it, and a state
// creator gets set and get as the host's `create` hands them.

import type { AppStore, HistogramData } from "../../src/safelight";

type SetState<T> = (partial: Partial<T> | ((s: T) => Partial<T>)) => void;
export type FakeCreator<T> = (set: SetState<T>, get: () => T) => T;

export function fakeStore<T extends object>(init: FakeCreator<T> | T): AppStore<T> {
  let state: T;
  const listeners = new Set<(s: T, prev: T) => void>();
  const set: SetState<T> = (partial) => {
    const prev = state;
    state = { ...state, ...(typeof partial === "function" ? partial(state) : partial) };
    for (const l of listeners) l(state, prev);
  };
  const get = () => state;
  state = typeof init === "function" ? (init as FakeCreator<T>)(set, get) : init;
  const initial = state;
  const hook = ((selector?: (s: T) => unknown) => (selector ? selector(state) : state)) as AppStore<T>;
  hook.getState = get;
  hook.getInitialState = () => initial;
  hook.setState = set;
  hook.subscribe = (l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };
  return hook;
}

/** A fresh histogram: the sampler watches for a new one, not its counts. */
export function histogram(): HistogramData {
  return { r: new Uint32Array(0), g: new Uint32Array(0), b: new Uint32Array(0), luma: new Uint32Array(0) };
}
