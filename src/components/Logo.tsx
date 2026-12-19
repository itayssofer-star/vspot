import { useId } from 'react';

/** Geometry shared with the launch splash (index.html) and the icon renders: keep them in sync. */
export const MARK = {
  /** Thin geometric V: left arm → tip → up into the pin's point. */
  v: 'M18 19.5 32 46 43 30.5',
  /** Hairline inner V, parallel to the main strokes (the "outlined" geometric look). */
  inner: 'M22.4 19.5 32 37.7 39.6 27.1',
  /** Geolocation pin crowning the right arm (its point is the V's right end). */
  pin: 'M43 30.5C40.5 27.8 38 25.4 38 22a5 5 0 0 1 10 0c0 3.4-2.5 5.8-5 8.5Z',
  /** The pin's location point. */
  dot: { cx: 43, cy: 22, r: 1.7 },
  /** Four-point diamond sparkle inside the V's bottom tip. */
  sparkle: 'M32 28.2c.33 2.1 1.1 2.92 3 3.3-1.9.38-2.67 1.2-3 3.3-.33-2.1-1.1-2.92-3-3.3 1.9-.38 2.67-1.2 3-3.3Z',
};

/**
 * VibeSpot emblem: thin geometric V-pin inside a delicate double ring,
 * frosted white → champagne gold with a soft blurred white halo.
 */
export function LogoIcon({ size = 32, animated = true }: { size?: number; animated?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const grad = `vs-pearl-${uid}`;
  const glow = `vs-frost-${uid}`;
  const tw = animated ? 'animate-twinkle origin-center [transform-box:fill-box]' : '';

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0 overflow-visible">
      <defs>
        <linearGradient id={grad} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.4" stopColor="#FBF3E2" />
          <stop offset="0.7" stopColor="#EBD3A4" />
          <stop offset="1" stopColor="#CFA862" />
        </linearGradient>
        {/* Frosted finish: a soft white blur under the crisp strokes */}
        <filter id={glow} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.3" result="blur" />
          <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0.14  0 1 0 0 0.12  0 0 1 0 0.08  0 0 0 0.8 0" result="soft" />
          <feMerge>
            <feMergeNode in="soft" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${glow})`} fill="none" stroke={`url(#${grad})`} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="29" strokeWidth="1.1" />
        <circle cx="32" cy="32" r="26.4" strokeWidth="0.45" opacity="0.5" />
        <path d={MARK.v} strokeWidth="1.15" />
        <path d={MARK.inner} strokeWidth="0.5" opacity="0.6" />
        <path d={MARK.pin} strokeWidth="1.05" />
        <circle {...MARK.dot} fill={`url(#${grad})`} stroke="none" />
      </g>
      <path d={MARK.sparkle} fill="#FFF8EA" className={tw} />
    </svg>
  );
}

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2" dir="ltr">
      <LogoIcon size={size} />
      <span className="lux-wordmark font-lux text-[23px] font-medium leading-none tracking-[0.03em]">VibeSpot</span>
    </div>
  );
}
