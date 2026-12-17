import type { Spot } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';

export function SpotDetail({ spot, count }: { spot: Spot; count: number }) {
  const { t, l } = useI18n();
  const { checkedInSpotId, toggleCheckIn } = useApp();
  const here = checkedInSpotId === spot.id;

  return (
    <div className="animate-fade-up rounded-2xl glass-card p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink-700 text-2xl">{spot.emoji}</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold">{l(spot.name)}</h3>
          <p className="text-sm text-muted">{l(spot.vibe)}</p>
          <p className="mt-1 text-xs font-medium text-pink">{t('peopleHere', { count })}</p>
        </div>
      </div>
      <button
        onClick={() => toggleCheckIn(spot.id)}
        className={`mt-3 w-full rounded-xl py-2.5 text-sm font-semibold transition ${
          here
            ? 'bg-gold/15 text-gold ring-1 ring-gold/40'
            : 'btn-neon'
        }`}
      >
        {here ? t('checkedIn') : t('checkIn')}
      </button>
      {!here && <p className="mt-1.5 text-center text-[11px] text-muted-dim">{t('checkInHint')}</p>}
    </div>
  );
}
