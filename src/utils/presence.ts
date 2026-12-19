import type { Presence, Profile } from '../types';

const ONLINE_MAX_MIN = 5;
const RECENT_MAX_MIN = 3 * 24 * 60;

/** Three-state presence from minutes since last activity. */
export function presenceOf(p: Pick<Profile, 'lastActiveMin'>): Presence {
  if (p.lastActiveMin <= ONLINE_MAX_MIN) return 'online';
  if (p.lastActiveMin <= RECENT_MAX_MIN) return 'recent';
  return 'inactive';
}
