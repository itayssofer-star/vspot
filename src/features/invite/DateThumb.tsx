import type { DateType } from '../../types';

/** Small illustrated thumbnail for a date type: gradient scene + themed shapes + emoji. */
export function DateThumb({ type, className = '' }: { type: DateType; className?: string }) {
  const [c1, c2] = type.colors;
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(160deg, ${c1}, ${c2})` }}>
      <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {type.id === 'coffee' && (
          <g fill="none" stroke="white" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round">
            <path d="M38 30 q-6 -8 0 -16 q6 -8 0 -16" />
            <path d="M52 32 q-6 -8 0 -16 q6 -8 0 -16" />
            <path d="M66 30 q-6 -8 0 -16 q6 -8 0 -16" />
          </g>
        )}
        {type.id === 'horses' && (
          <>
            <circle cx="78" cy="28" r="12" fill="#fde68a" opacity="0.8" />
            <path d="M0 72 Q25 55 50 68 T100 62 V100 H0Z" fill="#14532d" opacity="0.55" />
            <path d="M0 84 Q30 70 60 82 T100 78 V100 H0Z" fill="#052e16" opacity="0.6" />
            <path d="M10 80 V70 M20 80 V70 M30 80 V70 M8 73 H34" stroke="#fef3c7" strokeOpacity="0.6" strokeWidth="1.5" />
          </>
        )}
        {type.id === 'beach' && (
          <>
            <circle cx="50" cy="58" r="16" fill="#fde68a" opacity="0.85" />
            <path d="M0 62 H100 V100 H0Z" fill="#0c4a6e" opacity="0.55" />
            <path d="M0 72 q12 -5 25 0 t25 0 t25 0 t25 0" stroke="white" strokeOpacity="0.45" fill="none" strokeWidth="2" />
          </>
        )}
        {type.id === 'drinks' && (
          <g fill="white">
            {[[15, 20, 5], [80, 15, 7], [70, 70, 4], [25, 75, 6], [50, 30, 3]].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} opacity={0.22} />
            ))}
          </g>
        )}
      </svg>
      <span className="absolute inset-0 grid place-items-center text-4xl drop-shadow-lg">{type.emoji}</span>
    </div>
  );
}
