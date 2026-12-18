import { useI18n } from '../../i18n/I18nProvider';
import { SPOTS } from '../../data/spots';

interface Props {
  counts: Record<string, number>;
  selectedId: string | null;
  checkedInId: string | null;
  live: boolean;
  onSelect: (id: string | null) => void;
}

/** Stylized evening map of the area with interactive spot pins. Always LTR (geography doesn't flip). */
export function SpotMap({ counts, selectedId, checkedInId, live, onSelect }: Props) {
  const { l } = useI18n();

  return (
    <div dir="ltr" className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl glass-card">
      {/* Background: sea on the west, streets, parks */}
      <svg className="absolute inset-0 size-full" viewBox="0 0 100 75" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="sea" x1="0" x2="1">
            <stop offset="0" style={{ stopColor: 'var(--color-ink-700)' }} stopOpacity="0.55" />
            <stop offset="1" style={{ stopColor: 'var(--color-ink-700)' }} stopOpacity="0.15" />
          </linearGradient>
          <radialGradient id="cityglow" cx="0.55" cy="0.5" r="0.6">
            <stop offset="0" style={{ stopColor: 'var(--color-pink)' }} stopOpacity="0.12" />
            <stop offset="1" style={{ stopColor: 'var(--color-pink)' }} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100" height="75" fill="url(#cityglow)" />
        <path d="M0 0 H16 Q20 15 15 30 Q11 45 17 58 Q20 66 14 75 H0Z" fill="url(#sea)" />
        <path d="M16 0 Q20 15 15 30 Q11 45 17 58 Q20 66 14 75" fill="none" style={{ stroke: 'var(--color-gold)' }} strokeOpacity="0.35" strokeWidth="0.5" />
        <g stroke="#ffffff" strokeOpacity="0.07" strokeWidth="0.6" fill="none">
          <path d="M22 5 L90 12" />
          <path d="M20 22 L95 30" />
          <path d="M18 40 L98 44" />
          <path d="M20 58 L92 60" />
          <path d="M35 0 L40 75" />
          <path d="M55 0 L52 75" />
          <path d="M72 0 L78 75" />
          <path d="M25 70 Q50 50 90 20" strokeOpacity="0.1" strokeWidth="1" />
        </g>
        <ellipse cx="80" cy="25" rx="7" ry="4" style={{ fill: 'var(--color-gold)' }} fillOpacity="0.08" />
        <ellipse cx="45" cy="12" rx="5" ry="3" style={{ fill: 'var(--color-gold)' }} fillOpacity="0.07" />
      </svg>

      {/* Pins */}
      {SPOTS.map((spot) => {
        const selected = selectedId === spot.id;
        const count = counts[spot.id] ?? 0;
        const mine = checkedInId === spot.id;
        return (
          <button
            key={spot.id}
            onClick={() => onSelect(selected ? null : spot.id)}
            className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            aria-pressed={selected}
            aria-label={l(spot.name)}
          >
            <span className="relative grid place-items-center">
              {live && count > 0 && (
                <span className="absolute inset-0 rounded-full bg-pink/40 animate-ping-slow" />
              )}
              <span
                className={`relative grid size-10 place-items-center rounded-full text-lg shadow-lg transition ${
                  selected
                    ? 'scale-110 neon-gradient'
                    : 'bg-ink-700 ring-1 ring-ivory/20 group-hover:ring-pink/60'
                } ${mine ? 'ring-2 ring-gold' : ''}`}
              >
                {spot.emoji}
              </span>
              {live && count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 min-w-5 rounded-full bg-ivory px-1 text-center text-[10px] font-bold leading-5 text-ink-950">
                  {count}
                </span>
              )}
            </span>
            <span
              className={`mt-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                selected ? 'btn-neon' : 'bg-ink-950/70 text-ivory-dim'
              }`}
            >
              {l(spot.name)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
