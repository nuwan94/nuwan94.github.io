// Trophies for what a visitor has explored. Nothing is stored here: each one is
// worked out from the progress store (cheats found, one-off flags).
import type { Saved } from './progress';

export const CHEATS_TOTAL = 11;

export type Trophy = { id: string; group: string; title: string; hint: string; done: (s: Saved) => boolean };

const flag = (f: string) => (s: Saved) => s.shown.includes(f);

export const TROPHIES: Trophy[] = [
  { id: 'mission', group: 'Explore', title: 'Mission passed', hint: 'Visit every screen', done: flag('mission') },
  { id: 'cases', group: 'Explore', title: 'Case closed', hint: 'Read every case study', done: flag('case-studies') },
  {
    id: 'first',
    group: 'Cheats',
    title: 'Cheater',
    hint: 'Find your first cheat code',
    done: (s) => s.found.length >= 1,
  },
  {
    id: 'half',
    group: 'Cheats',
    title: 'Cheat hunter',
    hint: `Find 6 of the ${CHEATS_TOTAL} cheats`,
    done: (s) => s.found.length >= 6,
  },
  { id: 'all', group: 'Cheats', title: '100% completion', hint: 'Find every cheat', done: flag('all-cheats') },
  {
    id: 'fit',
    group: 'Try the features',
    title: 'Is it a fit?',
    hint: 'Finish the fit check on Contact',
    done: flag('ach-fit'),
  },
  {
    id: 'drive',
    group: 'Try the features',
    title: 'Road trip',
    hint: 'Ride the career map to the end',
    done: flag('ach-drive'),
  },
  {
    id: 'skill',
    group: 'Try the features',
    title: 'Ask away',
    hint: 'Look up a technology on Skills',
    done: flag('ach-skill'),
  },
  {
    id: 'gallery',
    group: 'Try the features',
    title: 'Picture perfect',
    hint: 'Browse a project’s screenshots',
    done: flag('ach-gallery'),
  },
  {
    id: 'platinum',
    group: 'Platinum',
    title: 'Platinum',
    hint: 'Earn every other trophy',
    done: (s) => TROPHIES.filter((t) => t.id !== 'platinum').every((t) => t.done(s)),
  },
];

// Trophies whose own banner already celebrates them, so no extra toast.
export const HAS_BANNER = new Set(['mission', 'cases', 'all']);

export const unlockedIds = (s: Saved) => TROPHIES.filter((t) => t.done(s)).map((t) => t.id);
