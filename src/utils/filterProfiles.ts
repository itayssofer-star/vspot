import type { DiscoveryFilters, Profile } from '../types';

export const DEFAULT_FILTERS: DiscoveryFilters = {
  intents: [],
  show: 'everyone',
  ageMin: 21,
  ageMax: 40,
  maxKm: 5,
};

export function filterProfiles(profiles: Profile[], f: DiscoveryFilters, spotId: string | null) {
  return profiles
    .filter((p) => !spotId || p.spotId === spotId)
    .filter((p) => f.show === 'everyone' || (f.show === 'women' ? p.gender === 'woman' : p.gender === 'man'))
    .filter((p) => p.age >= f.ageMin && p.age <= f.ageMax)
    .filter((p) => p.distanceKm <= f.maxKm)
    .filter((p) => f.intents.length === 0 || f.intents.some((i) => p.intents.includes(i)))
    .sort((a, b) => a.lastActiveMin - b.lastActiveMin || a.distanceKm - b.distanceKm);
}
