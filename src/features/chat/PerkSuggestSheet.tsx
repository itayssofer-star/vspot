import { useI18n } from '../../i18n/I18nProvider';
import { BottomSheet } from '../../components/BottomSheet';
import { VENUES } from '../../data/venues';

interface Props {
  open: boolean;
  nearSpotId: string;
  onClose: () => void;
  onPick: (venueId: string) => void;
}

/** Lets the user drop a partner-venue perk into the chat, venues at the other person's spot first. */
export function PerkSuggestSheet({ open, nearSpotId, onClose, onPick }: Props) {
  const { t, l } = useI18n();
  const sorted = [...VENUES].sort(
    (a, b) => Number(b.spotId === nearSpotId) - Number(a.spotId === nearSpotId) || a.distanceKm - b.distanceKm,
  );

  return (
    <BottomSheet open={open} onClose={onClose} title={t('suggestPerkTitle')}>
      <ul className="space-y-2">
        {sorted.map((v) => (
          <li key={v.id}>
            <button
              onClick={() => onPick(v.id)}
              className="flex w-full items-center gap-3 rounded-xl bg-white/5 p-3 text-start ring-1 ring-white/10 hover:bg-white/10"
            >
              <span className="text-2xl">{v.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{l(v.name)}</span>
                <span className="block truncate text-xs text-glow-gold">{l(v.perk)}</span>
              </span>
              <span className="text-xs text-slate-500">{t('kmAway', { km: v.distanceKm })}</span>
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
