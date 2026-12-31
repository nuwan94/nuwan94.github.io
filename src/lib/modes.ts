// Copy for the gilfoyle, hooli and bachmanity cheat modes: the same site, re-captioned.
// Anything not listed keeps its normal text.
import { useCheat } from './cheats';
import { secret } from './secret';

type Mode = 'anton' | 'synergy' | 'tiki';

const copy: Record<Mode, Record<string, string>> = {
  anton: {
    "Where I've worked": 'Places I tolerated',
    Background: 'Mandatory schooling',
    "Things I've built": 'Things that work. Mostly',
    'Get in touch': 'If you must',
    'What I work with': "Tools I don't hate",
    'Full-Stack Software Engineer': 'Systems architect. Not your friend',
    'Open to remote': 'Open to roles, reluctantly',
    '© 2026 Nuwan Alawatta': 'Running on Anton · Maintained by Son of Anton',
    Sleeping: 'Sleeping (finally)',
    Working: 'Working (allegedly)',
    Available: 'Available (reluctantly)',
    Weekend: 'Weekend (do not disturb)',
  },
  synergy: {
    "Where I've worked": 'Synergy history',
    Background: 'Learning journey',
    "Things I've built": 'Disruptive deliverables',
    'Get in touch': "Let's circle back",
    'What I work with': 'Core competencies',
    'Full-Stack Software Engineer': secret`Senior Vice President of Synergy, Hooli XYZ`,
    'Open to remote': 'Open to acqui-hires',
    '© 2026 Nuwan Alawatta': secret`© 2026 Hooli XYZ. All rights reserved, especially yours`,
    Sleeping: 'In a nap pod',
    Working: 'In a synergy meeting',
    Available: 'Thought-leading',
    Weekend: 'Mandatory fun',
  },
  tiki: {
    "Where I've worked": 'Companies I spiritually incubated',
    Background: 'Where my genius was first noticed',
    "Things I've built": 'Visionary ventures',
    'Get in touch': 'Request an audience',
    'What I work with': 'Tools I have personally mastered',
    'Full-Stack Software Engineer': secret`Visionary. Founder. Bachmanity co-founder`,
    'Open to remote': 'Open to board seats',
    '© 2026 Nuwan Alawatta': secret`© 2026 Bachmanity · Funded, then spent on a party`,
    Sleeping: 'Asleep in the incubator',
    Working: 'Visioning',
    Available: 'Holding court',
    Weekend: 'Throwing a luau',
  },
};

export function useMode(): Mode | null {
  const gilfoyle = useCheat('anton');
  const hooli = useCheat('synergy');
  const bachmanity = useCheat('tiki');
  return gilfoyle ? 'anton' : hooli ? 'synergy' : bachmanity ? 'tiki' : null;
}

// Returns a function that swaps a caption for the current mode's version.
export function useModeText() {
  const mode = useMode();
  return (text: string) => (mode && copy[mode][text]) || text;
}
