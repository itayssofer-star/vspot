import type { Venue } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { spotById } from '../../data/spots';
import { PAYMENTS_ENABLED } from '../../config';

interface Props {
  venue: Venue;
  hasPass: boolean;
  onGetPass: () => void;
  onShowPass: () => void;
}

export function VenueCard({ venue, hasPass, onGetPass, onShowPass }: Props) {
  const { t, l } = useI18n();
  const spot = spotById(venue.spotId);

  return (
    <article className="animate-fade-up overflow-hidden rounded-2xl glass-card">
      <div className="flex gap-3 p-4">
        <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-night-600 to-night-700 text-3xl">
          {venue.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold leading-tight">{l(venue.name)}</h3>
            <span className="shrink-0 text-xs text-glow-gold">★ {venue.rating}</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            {spot?.emoji} {spot && l(spot.name)} · {t('kmAway', { km: venue.distanceKm })} · <span dir="ltr">{venue.hours}</span>
          </p>
          <p className="mt-2 text-xs text-slate-400">{l(venue.details)}</p>
        </div>
      </div>

      <div className="mx-4 rounded-xl border border-dashed border-glow-gold/40 bg-glow-gold/5 px-3 py-2">
        <p className="text-sm font-bold text-glow-gold">🎟️ {l(venue.perk)}</p>
        <p className="text-[11px] text-slate-400">{t('validTonight')}</p>
      </div>

      <div className="p-4 pt-3">
        {hasPass ? (
          <button
            onClick={onShowPass}
            className="w-full rounded-xl bg-emerald-400/15 py-2.5 text-sm font-semibold text-emerald-300 ring-1 ring-emerald-400/40"
          >
            ✓ {t('passOwned')} · {t('showPass')}
          </button>
        ) : (
          <button onClick={onGetPass} className="w-full rounded-xl btn-neon py-2.5 text-sm font-bold">
            {PAYMENTS_ENABLED ? t('getPass', { price: venue.passPrice }) : t('getPassFree')}
          </button>
        )}
      </div>
    </article>
  );
}
