import { useMemo, useState } from 'react';
import type { DiscoveryFilters, Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { PROFILES } from '../../data/profiles';
import { SPOTS, spotById } from '../../data/spots';
import { DEFAULT_FILTERS, filterProfiles } from '../../utils/filterProfiles';
import { Chip } from '../../components/Chip';
import { WelcomeBanner } from './WelcomeBanner';
import { SpotMap } from './SpotMap';
import { SpotDetail } from './SpotDetail';
import { FilterBar } from './FilterBar';
import { ProfileCard } from './ProfileCard';
import { ProfileSheet } from './ProfileSheet';
import { OffHoursLock } from './OffHoursLock';
export function DiscoverView() {
  const { t, l } = useI18n();
  const { evening, checkedInSpotId } = useApp();
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const [filters, setFilters] = useState<DiscoveryFilters>(DEFAULT_FILTERS);
  const [openProfile, setOpenProfile] = useState<Profile | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const p of PROFILES) c[p.spotId] = (c[p.spotId] ?? 0) + 1;
    if (checkedInSpotId) c[checkedInSpotId] = (c[checkedInSpotId] ?? 0) + 1;
    return c;
  }, [checkedInSpotId]);

  const visible = useMemo(() => filterProfiles(PROFILES, filters, selectedSpotId), [filters, selectedSpotId]);
  const selectedSpot = selectedSpotId ? spotById(selectedSpotId) : undefined;

  return (
    <div className="relative min-h-full">
      <div className={`space-y-4 p-4 ${evening.isActive ? '' : 'pointer-events-none select-none'}`} aria-hidden={!evening.isActive}>
        <WelcomeBanner />

        <SpotMap
          counts={counts}
          selectedId={selectedSpotId}
          checkedInId={checkedInSpotId}
          live={evening.isActive}
          onSelect={setSelectedSpotId}
        />

        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          <Chip active={!selectedSpotId} onClick={() => setSelectedSpotId(null)}>
            ✨ {t('allSpots')}
          </Chip>
          {SPOTS.map((s) => (
            <Chip key={s.id} active={selectedSpotId === s.id} onClick={() => setSelectedSpotId(s.id)}>
              {s.emoji} {l(s.name)}
            </Chip>
          ))}
        </div>

        {selectedSpot && <SpotDetail spot={selectedSpot} count={counts[selectedSpot.id] ?? 0} />}

        <div>
          <h2 className="mb-2 font-bold">
            {selectedSpot ? t('atSpot', { spot: l(selectedSpot.name) }) : t('nearby')}
            <span className="ms-2 text-sm font-normal text-slate-500">({visible.length})</span>
          </h2>
          <FilterBar
            filters={filters}
            onChange={setFilters}
            countFor={(f) => filterProfiles(PROFILES, f, selectedSpotId).length}
          />
        </div>

        {visible.length === 0 ? (
          <p className="rounded-2xl glass-card p-6 text-center text-sm text-slate-400">{t('noMatches')}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {visible.map((p) => (
              <ProfileCard key={p.id} profile={p} onOpen={() => setOpenProfile(p)} />
            ))}
          </div>
        )}
      </div>

      {!evening.isActive && <OffHoursLock />}
      <ProfileSheet profile={openProfile} onClose={() => setOpenProfile(null)} />
    </div>
  );
}
