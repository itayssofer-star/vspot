import { useState } from 'react';
import type { PerkPass, Venue, VenueCategory } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { VENUES, venueById } from '../../data/venues';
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

  const venues = VENUES.filter((v) => category === 'all' || v.category === category).sort((a, b) => a.distanceKm - b.distanceKm);
  const activePassFor = (venueId: string) => passes.find((p) => p.venueId === venueId && p.status === 'active');
  const viewedVenue = viewPass ? venueById(viewPass.venueId) : undefined;
  // Keep the open pass in sync with state (e.g. after marking used).
  const currentViewPass = viewPass ? (passes.find((p) => p.id === viewPass.id) ?? viewPass) : null;

  return (
    <div className="space-y-4 p-4">
      <header>
        <h1 className="text-xl font-bold">{t('perksTitle')}</h1>
        <p className="text-sm text-slate-400">{t('perksSubtitle')}</p>
      </header>

      {passes.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-slate-300">{t('myPasses')}</h2>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {passes.map((p) => {
              const v = venueById(p.venueId);
              if (!v) return null;
              return (
                <button
                  key={p.id}
                  onClick={() => setViewPass(p)}
                  className={`flex shrink-0 items-center gap-2 rounded-2xl px-3 py-2 text-start ring-1 ${
                    p.status === 'active' ? 'bg-glow-gold/10 ring-glow-gold/40' : 'bg-white/5 opacity-60 ring-white/10'
                  }`}
                >
                  <span className="text-xl">{v.emoji}</span>
                  <span>
                    <span className="block text-sm font-semibold">{l(v.name)}</span>
                    <span className="block font-mono text-[11px] text-slate-400" dir="ltr">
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

      <div className="space-y-3">
        {venues.map((v) => {
          const pass = activePassFor(v.id);
          return (
            <VenueCard
              key={v.id}
              venue={v}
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
            <p className="text-xs text-slate-400">{t('showAtVenue')}</p>
            {currentViewPass.status === 'active' && (
              <button
                onClick={() => markPassUsed(currentViewPass.id)}
                className="w-full rounded-xl py-2.5 text-sm text-slate-300 ring-1 ring-white/10"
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
