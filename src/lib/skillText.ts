// Whole-word matching for technology names, so "Java" doesn't match "JavaScript".
export const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const wordPattern = (term: string) => `(?<![A-Za-z0-9])(${escapeRegExp(term)})(?![A-Za-z0-9])`;

export const mentions = (text: string, term: string) => new RegExp(wordPattern(term), 'i').test(text);

// Suggestions for what was typed: an exact name first, then names that start
// with it, then names that merely contain it.
export function rankSkills(all: string[], query: string, max = 8) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const score = (t: string) => {
    const l = t.toLowerCase();
    return l === q ? 0 : l.startsWith(q) ? 1 : 2;
  };
  return all
    .filter((t) => t.toLowerCase().includes(q))
    .sort((a, b) => score(a) - score(b))
    .slice(0, max);
}
