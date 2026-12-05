// Keeps the cheat codes out of the shipped JavaScript.
//
//   code`piedpiper` -> the code's fingerprint { h: hash, n: length }
//   secret`Some text` -> the text, for copy that would give a cheat away
//
// In development these run as written. The production build
// (secret-strings.ts) swaps each one for its result ahead of time: codes
// become bare fingerprints and copy becomes scrambled text, so searching the
// bundle finds neither.
import { hash, unscramble } from './hash';

export type Code = { h: number; n: number };

export const code = (s: TemplateStringsArray): Code => ({ h: hash(s[0]), n: [...s[0]].length });

export const secret = Object.assign((s: TemplateStringsArray) => s[0], { u: unscramble });
