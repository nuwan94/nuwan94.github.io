// Visitor accessibility settings, kept in localStorage and applied as classes on
// <html>. Motion starts from the system's reduced-motion preference.
import { useSyncExternalStore } from 'react';
import { track } from './track';

export type A11y = { reduceMotion: boolean; contrast: boolean; largeText: boolean };

const KEY = 'nuwan.a11y';
const system = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

let state: A11y = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<A11y>;
    return {
      reduceMotion: saved.reduceMotion ?? system(),
      contrast: saved.contrast ?? false,
      largeText: saved.largeText ?? false,
    };
  } catch {
    return { reduceMotion: system(), contrast: false, largeText: false };
  }
})();
const listeners = new Set<() => void>();

const apply = () => {
  if (typeof document === 'undefined') return; // the build's static render
  const root = document.documentElement.classList;
  root.toggle('a11y-reduce-motion', state.reduceMotion);
  root.toggle('a11y-contrast', state.contrast);
  root.toggle('a11y-large', state.largeText);
};
apply();

export const a11y = {
  get state() {
    return state;
  },
  set(patch: Partial<A11y>) {
    state = { ...state, ...patch };
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // storage blocked: settings last until reload
    }
    apply();
    listeners.forEach((l) => l());
    track('a11y-change', Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, String(v)])));
  },
  reset() {
    a11y.set({ reduceMotion: system(), contrast: false, largeText: false });
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

export const useA11y = () =>
  useSyncExternalStore(
    a11y.subscribe,
    () => state,
    () => state,
  );
