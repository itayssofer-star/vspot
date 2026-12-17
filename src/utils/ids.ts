export const makeId = () => Math.random().toString(36).slice(2, 10);

/** Human-friendly pass code like VS-7K2Q-91. */
export function makePassCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n: number) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `VS-${pick(4)}-${pick(2)}`;
}

/** Deterministic small hash (for mock QR patterns). */
export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
