import { useId } from 'react';

/** 4-point sparkle path centered at (cx, cy) with radius r. */
function sparkle(cx: number, cy: number, r: number) {
  const k = r * 0.18;
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`;
}

/** VibeSpot mark: one large glowing star with two smaller accent stars. */
export function LogoIcon({ size = 32, animated = true }: { size?: number; animated?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const grad = `vs-grad-${uid}`;
  const glow = `vs-glow-${uid}`;
  const tw = animated ? 'animate-twinkle origin-center [transform-box:fill-box]' : '';

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0 overflow-visible">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="0.55" stopColor="#ec4899" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
        <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${glow})`} fill={`url(#${grad})`}>
        <path d={sparkle(13, 19, 11.5)} />
        <path d={sparkle(24.5, 7, 4.5)} className={tw} />
        <path d={sparkle(28, 17, 3)} className={tw} style={{ animationDelay: '1.2s' }} />
      </g>
    </svg>
  );
}

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2" dir="ltr">
      <LogoIcon size={size} />
      <span className="text-xl font-extrabold tracking-tight">
        <span className="text-glow">Vibe</span>
        <span className="text-white">Spot</span>
      </span>
    </div>
  );
}
