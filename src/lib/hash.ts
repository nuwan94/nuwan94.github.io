// cyrb53: a small, fast 53-bit string hash. Shared by the site and the build
// (secret-strings.ts), so both agree on a cheat's fingerprint.
export function hash(text: string, seed = 0x6e75) {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

// XOR-scrambles text to base64 and back, for strings that would give a
// cheat away if someone searched the shipped JavaScript.
const KEY = 0x5a;
export const scramble = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text).map((b) => b ^ KEY)));
export const unscramble = (b64: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0) ^ KEY));
