import type { TechIconName } from '@/components/site/tech-icons';

// The hours I can work, on Colombo's 24-hour clock. The facts below and the
// hours-in-common panel both follow this.
export const workHours = { from: 9, to: 23 };

const clock = (h: number) => `${h % 12 || 12} ${h % 24 < 12 ? 'AM' : 'PM'}`;

// What a recruiter screens for; shared by the Contact card and the one-page summary.
export const hireFacts: [string, string][] = [
  ['Looking for', 'Software Engineer · Full-Stack or Backend'],
  ['Where', 'Remote from Sri Lanka · open to Singapore'],
  ['Hours', `Flexible, ${clock(workHours.from)} – ${clock(workHours.to)} Sri Lanka time`],
  ['Contract', 'Contractor or employer of record'],
  ['Work pass', 'Not needed for remote · EP for Singapore'],
  ['Available', 'Now'],
  ['Experience', '5+ yrs full-time · 10+ building for the web'],
];
export const hireStack: TechIconName[] = ['java', 'springBoot', 'react', 'typescript', 'aws'];
