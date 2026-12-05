import type { Plugin } from 'vite';
import { hash, scramble } from './src/lib/hash.ts';

// Build-time half of src/lib/secret.ts: replaces code`...` with its
// fingerprint and secret`...` with scrambled text, so neither the cheat codes
// nor the copy that would hint at them appear in the bundle as plain text.
// Only plain templates are supported (no ${...} or backslashes).
const CODE = /\bcode`((?:[^`$\\]|\$(?!\{))*)`/g;
const SECRET = /\bsecret`((?:[^`$\\]|\$(?!\{))*)`/g;

export function secretStrings(): Plugin {
  return {
    name: 'secret-strings',
    apply: 'build',
    enforce: 'pre',
    transform(src, id) {
      const file = id.replace(/\\/g, '/');
      if (!/\/src\/.*\.tsx?$/.test(file) || file.endsWith('/lib/secret.ts')) return;
      if (!/\b(code|secret)`/.test(src)) return;
      const out = src
        .replace(CODE, (_, s: string) => `({ h: ${hash(s)}, n: ${[...s].length} })`)
        .replace(SECRET, (_, s: string) => `secret.u(${JSON.stringify(scramble(s))})`);
      return { code: out, map: null };
    },
  };
}
