import type { Venue } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { spotById } from '../../data/spots';
import { venuePhotoUrl } from '../../data/venues';
import { PAYMENTS_ENABLED } from '../../config';

interface Props {
  venue: Venue;
  hasPass: boolean;
  onGetPass: () => void;
  onShowPass: () => void;
  /** Hero layout: taller photo, gold frame, "Featured tonight" badge. */
  featured?: boolean;
}

export function VenueCard({ venue, hasPass, onGetPass, onShowPass, featured }: Props) {
  const { t, l } = useI18n();
  const spot = spotById(venue.spotId);

  return (
    <article
      className={`group animate-fade-up overflow-hidden rounded-2xl border bg-ink-900 ${
        featured ? 'border-gold/45 shadow-[0_18px_50px_-20px_rgba(160,112,58,0.35)]' : 'border-ivory/[0.08]'
      }`}
    >
      {/* Banner photo with the venue facts laid over a bottom gradient */}
      <div className={`relative overflow-hidden bg-ink-800 ${featured ? 'aspect-[4/3.6]' : 'aspect-[16/10]'}`}>
        <img
          src={venuePhotoUrl(venue.photo, featured ? 1000 : 800)}
          alt=""
          loading={featured ? 'eager' : 'lazy'}
          className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-linear-to-t from-ink-900 via-ink-900/55 to-ink-900/0" />
        <div className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-ink-950/60 to-transparent" />

        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          {featured ? (
            <span className="rounded-full bg-gold px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-950">
              {t('featuredVenue')}
            </span>
          ) : (
            <span />
          )}
          <span className="rounded-full border border-ivory/15 bg-ink-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory backdrop-blur-md">
            {t(`cat_${venue.category}`)}
          </span>
        </div>

        <div className="absolute inset-x-4 bottom-3.5">
          <h3 className={`font-display font-bold leading-tight text-ivory ${featured ? 'text-[28px]' : 'text-[22px]'}`}>
            {l(venue.name)}
          </h3>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[13px] text-ivory-dim">
            <span className="font-bold text-gold">★ {venue.rating.toFixed(1)}</span>
            <span className="text-ivory/30">|</span>
            <span>{t('kmAway', { km: venue.distanceKm })}</span>
            <span className="text-ivory/30">|</span>
            <span dir="ltr">{venue.hours}</span>
          </p>
        </div>
      </div>

      <div className="space-y-3.5 p-4">
        <p className="text-[13px] leading-relaxed text-muted">
          {spot && <span className="font-medium text-ivory-dim">{l(spot.name)} · </span>}
          {l(venue.details)}
        </p>

        <div className="rounded-xl border border-gold/30 bg-gold/[0.06] px-3.5 py-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold">{t('tonightsPerk')}</p>
          <p className="mt-1 text-[15px] font-semibold text-ivory">{l(venue.perk)}</p>
          <p className="mt-0.5 text-[11px] text-muted">{t('validTonight')}</p>
        </div>

        {hasPass ? (
          <button
            onClick={onShowPass}
            className="w-full rounded-xl border border-gold bg-ink-950 py-3 text-sm font-bold text-gold transition hover:bg-gold hover:text-ink-950"
          >
            ✓ {t('passOwned')} · {t('showPass')}
          </button>
        ) : (
          <button onClick={onGetPass} className="w-full rounded-xl btn-neon py-3 text-sm font-bold tracking-wide">
            {PAYMENTS_ENABLED ? t('getPass', { price: venue.passPrice }) : t('getPassFree')}
          </button>
        )}
      </div>
    </article>
  );
}
