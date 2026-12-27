// What a visitor has discovered, kept across visits: cheats found and how
// they were typed (for the collectibles counter in the ? list), screens and case studies visited (for
// "Mission passed"), and which one-off banners have already been shown.
import { useSyncExternalStore } from 'react';
import { track } from './track';

const KEY = 'nuwan.progress';
export type Saved = { found: string[]; names: Record<string, string>; visited: string[]; shown: string[] };

let state: Saved = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>;
    return {
      found: saved.found ?? [],
      names: saved.names ?? {},
      visited: saved.visited ?? [],
      shown: saved.shown ?? [],
    };
  } catch {
    return { found: [], names: {}, visited: [], shown: [] };
  }
})();
const listeners = new Set<() => void>();

// Adds an item to one of the lists; true if it wasn't there yet.
function add(list: 'found' | 'visited' | 'shown', item: string, extra?: Partial<Saved>) {
  if (state[list].includes(item)) return false;
  state = { ...state, ...extra, [list]: [...state[list], item] };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage blocked: progress lasts until reload
  }
  listeners.forEach((l) => l());
  return true;
}

export const progress = {
  // id is the cheat's fingerprint; name is how it was typed, for the ? list.
  find: (id: string, name: string) => {
    const isNew = add('found', id, { names: { ...state.names, [id]: name } });
    // Only the fingerprint is sent, never the code as typed.
    if (isNew) track('cheat-found', { id, total: String(state.found.length) });
    return isNew;
  },
  visit: (path: string) => add('visited', path),
  // Marks a one-off banner as shown; true the first time only.
  once: (flag: string) => add('shown', flag),
  visited: (paths: string[]) => paths.every((p) => state.visited.includes(p)),
  get found() {
    return state.found;
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

export const useFound = () =>
  useSyncExternalStore(
    progress.subscribe,
    () => state,
    () => state,
  );
