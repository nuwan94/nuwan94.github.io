// Shared state for the easter-egg cheats: toggles that last for the browser
// session (piedpiper, gilfoyle, hooli, bachmanity) and short-lived ones (motherload, trescomas).
// Components read them with useCheat().
import { useSyncExternalStore } from 'react';

export type Flag = 'middleout' | 'anton' | 'synergy' | 'tiki' | 'maxed' | 'rich';
const PERSIST: Flag[] = ['middleout', 'anton', 'synergy', 'tiki'];
const key = (f: Flag) => `nuwan.cheat.${f}`;

const state = new Map<Flag, boolean>();
const listeners = new Set<() => void>();

const read = (f: Flag) => {
  if (!state.has(f)) {
    let on = false;
    try {
      on = PERSIST.includes(f) && sessionStorage.getItem(key(f)) === 'on';
    } catch {
      // storage blocked: start off
    }
    state.set(f, on);
  }
  return state.get(f)!;
};

export const cheats = {
  get: read,
  set(f: Flag, on: boolean) {
    // The colour modes replace each other rather than stacking.
    if (on && PERSIST.includes(f)) PERSIST.filter((o) => o !== f && read(o)).forEach((o) => cheats.set(o, false));
    state.set(f, on);
    // Root classes (html.cheat-<flag>) let CSS restyle the whole site. The
    // prefix keeps them from also matching component classes like .anton.
    document.documentElement.classList.toggle(`cheat-${f}`, on);
    if (PERSIST.includes(f)) {
      try {
        sessionStorage.setItem(key(f), on ? 'on' : 'off');
      } catch {
        // keep it in memory only
      }
    }
    listeners.forEach((l) => l());
  },
  // The colour mode that's on, if any.
  active: (): Flag | undefined => PERSIST.find((f) => read(f)),
  // Turns every mode and effect off; returns how many were on.
  clear() {
    const on = ([...PERSIST, 'maxed', 'rich'] as Flag[]).filter((f) => read(f));
    on.forEach((f) => cheats.set(f, false));
    return on.length;
  },
  // Re-apply saved toggles after a reload.
  restore() {
    PERSIST.forEach((f) => document.documentElement.classList.toggle(`cheat-${f}`, read(f)));
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

export const useCheat = (f: Flag) =>
  useSyncExternalStore(
    cheats.subscribe,
    () => cheats.get(f),
    () => false,
  );
