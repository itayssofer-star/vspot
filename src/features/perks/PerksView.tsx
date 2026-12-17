import { useState } from 'react';
import type { PerkPass, Venue, VenueCategory } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { VENUES, venueById, venuePhotoUrl } from '../../data/venues';
import { Chip } from '../../components/Chip';
import { BottomSheet } from '../../components/BottomSheet';
import { VenueCard } from './VenueCard';
import { BitPaymentSheet } from './BitPaymentSheet';
import { PAYMENTS_ENABLED } from '../../config';
import { PassCard } from './PassCard';

const CATEGORIES: (VenueCategory | 'all')[] = ['all', 'bar', 'restaurant', 'hangout'];

export function PerksView() {
  const { t, l } = useI18n();
  const { passes, markPassUsed, addPass } = useApp();
  const [category, setCategory] = useState<VenueCategory | 'all'>('all');
  const [payingVenue, setPayingVenue] = useState<Venue | null>(null);
  const [viewPass, setViewPass] = useState<PerkPass | null>(null);

  // Featured venue is pinned first; the rest are sorted by distance.
  const venues = VENUES.filter((v) => category === 'all' || v.category === category).sort(
    (a, b) => Number(!!b.featured) - Number(!!a.featured) || a.distanceKm - b.distanceKm,
  );
  const activePassFor = (venueId: string) => passes.find((p) => p.venueId === venueId && p.status === 'active');
  const viewedVenue = viewPass ? venueById(viewPass.venueId) : undefined;
  // Keep the open pass in sync with state (e.g. after marking used).
  const currentViewPass = viewPass ? (passes.find((p) => p.id === viewPass.id) ?? viewPass) : null;

  return (
    <div className="min-h-full space-y-5 bg-ink-950 px-4 pb-6 pt-5">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">VibeSpot · Tel Aviv</p>
        <h1 className="mt-1 text-[30px] font-bold leading-tight text-ivory">{t('perksTitle')}</h1>
        <p className="mt-1 text-sm text-muted">{t('perksSubtitle')}</p>
      </header>

      {passes.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-ivory-soft">{t('myPasses')}</h2>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {passes.map((p) => {
              const v = venueById(p.venueId);
              if (!v) return null;
              return (
                <button
                  key={p.id}
                  onClick={() => setViewPass(p)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl border p-1.5 pe-3.5 text-start ${
                    p.status === 'active' ? 'border-gold/50 bg-ink-900' : 'border-ivory/10 bg-ink-900 opacity-55'
                  }`}
                >
                  <img src={venuePhotoUrl(v.photo, 120)} alt="" className="size-10 rounded-lg object-cover" />
                  <span>
                    <span className="block text-sm font-semibold">{l(v.name)}</span>
                    <span className="block font-mono text-[11px] text-muted" dir="ltr">
                      {p.status === 'active' ? p.code : t('used')}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {CATEGORIES.map((c) => (
          <Chip key={c} active={category === c} onClick={() => setCategory(c)}>
            {t(`cat_${c}`)}
          </Chip>
        ))}
      </div>

      <div className="space-y-5">
        {venues.map((v) => {
          const pass = activePassFor(v.id);
          return (
            <VenueCard
              key={v.id}
              venue={v}
              featured={v.featured}
              hasPass={!!pass}
              onGetPass={() => (PAYMENTS_ENABLED ? setPayingVenue(v) : setViewPass(addPass(v.id, '')))}
              onShowPass={() => pass && setViewPass(pass)}
            />
          );
        })}
      </div>

      {PAYMENTS_ENABLED && <BitPaymentSheet venue={payingVenue} onClose={() => setPayingVenue(null)} />}

      <BottomSheet open={!!currentViewPass && !!viewedVenue} onClose={() => setViewPass(null)}>
        {currentViewPass && viewedVenue && (
          <div className="space-y-4 text-center">
            <PassCard pass={currentViewPass} venue={viewedVenue} />
            <p className="text-xs text-muted">{t('showAtVenue')}</p>
            {currentViewPass.status === 'active' && (
              <button
                onClick={() => markPassUsed(currentViewPass.id)}
                className="w-full rounded-xl py-2.5 text-sm text-ivory-soft ring-1 ring-ivory/10"
              >
                {t('markUsed')}
              </button>
            )}
            <button onClick={() => setViewPass(null)} className="w-full rounded-xl btn-neon py-3 font-bold">
              {t('close')}
            </button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
