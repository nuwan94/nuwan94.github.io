import { rates } from '@/data/workPassRates';

// A rough version of MOM's Self-Assessment Tool: the Employment Pass salary
// minimum plus COMPASS points, and the S Pass salary minimum.

export type Nationality = 'under5' | 'under25' | 'underThird' | 'third';
export type LocalShare = 'top' | 'middle' | 'low';

export type Input = {
  age: number;
  salary: number;
  financial: boolean;
  // Shortage Occupation List; software engineer is on it from 1 Jan 2027.
  listed: boolean;
  degree: boolean;
  // Both score 10 points by default at a company with fewer than 25 PMETs.
  company: 'small' | { nationality: Nationality; local: LocalShare; sep: boolean };
};

export const PASS_MARK = 40;
export const MAX_POINTS = 100;
const EXEMPT = 22_500;

export function check(i: Input) {
  const at = Math.min(Math.max(i.age, 23), 45) - 23;
  const row = rates[i.financial ? 'financial' : 'general'];
  const [epMin, sMin, for10, for20] = [row.epMin[at], row.sPassMin[at], row.for10[at], row.for20[at]];

  const big = i.company === 'small' ? null : i.company;
  const rest = [
    { label: 'Degree', points: i.degree ? 10 : 0 },
    { label: 'Shortage occupation', points: i.listed ? (big?.nationality === 'third' ? 10 : 20) : 0 },
    {
      label: 'Nationality mix',
      points: big ? { under5: 20, under25: 10, underThird: 0, third: 0 }[big.nationality] : 10,
    },
    { label: 'Local hiring', points: big ? { top: 20, middle: 10, low: 0 }[big.local] : 10 },
    { label: 'Economic priorities', points: big?.sep ? 10 : 0 },
  ];
  const others = rest.reduce((sum, c) => sum + c.points, 0);
  const c1 = i.salary >= for20 ? 20 : i.salary >= for10 ? 10 : 0;
  const points = others + c1;
  const exempt = i.salary >= EXEMPT;

  // The lowest salary that clears both stages with everything else unchanged.
  const short = PASS_MARK - others;
  const compassMin = short <= 0 ? 0 : short <= 10 ? for10 : short <= 20 ? for20 : EXEMPT;

  return {
    epMin,
    sMin,
    points,
    exempt,
    criteria: [...rest, { label: 'Salary', points: c1 }],
    epNeeds: Math.min(EXEMPT, Math.max(epMin, compassMin)),
    ep: i.salary >= epMin && (exempt || points >= PASS_MARK),
    sPass: i.salary >= sMin,
  };
}
