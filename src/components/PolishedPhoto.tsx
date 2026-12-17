import type { PolishPreset } from '../types';

interface PresetDef {
  /** Base tone / light correction. */
  filter: string;
  /** Color wash blended with soft-light. */
  tint: string;
}

export const POLISH_PRESETS: Record<PolishPreset, PresetDef> = {
  natural: { filter: 'brightness(1.08) contrast(1.06) saturate(1.18)', tint: 'rgba(255, 190, 160, 0.35)' },
  golden: { filter: 'brightness(1.1) contrast(1.05) saturate(1.25) sepia(0.2) hue-rotate(-6deg)', tint: 'rgba(253, 186, 116, 0.55)' },
  neon: { filter: 'brightness(1.06) contrast(1.14) saturate(1.4) hue-rotate(6deg)', tint: 'rgba(217, 70, 239, 0.45)' },
};

interface Props {
  src: string;
  preset: PolishPreset;
  /** false = show the original ("before"). */
  enhanced?: boolean;
  className?: string;
  alt?: string;
}

/**
 * Simulated client-side "beauty / lighting" polish built from stacked CSS layers:
 * tone filter + blurred soft-light layer (skin smoothing) + color wash + vignette + top glow.
 * All layers cross-fade, so toggling before/after is smooth.
 */
export function PolishedPhoto({ src, preset, enhanced = true, className = '', alt = '' }: Props) {
  const p = POLISH_PRESETS[preset];
  const fade = `transition-all duration-500 ${enhanced ? 'opacity-100' : 'opacity-0'}`;

  return (
    <div className={`relative overflow-hidden bg-night-700 ${className}`}>
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="absolute inset-0 size-full object-cover transition-[filter] duration-500"
        style={{ filter: enhanced ? p.filter : 'none' }}
      />
      {/* Soft-skin: blurred copy blended on top */}
      <img
        src={src}
        alt=""
        aria-hidden
        draggable={false}
        className={`absolute inset-0 size-full object-cover mix-blend-soft-light ${fade}`}
        style={{ filter: `blur(5px) ${p.filter}`, opacity: enhanced ? 0.55 : 0 }}
      />
      <div className={`absolute inset-0 mix-blend-soft-light ${fade}`} style={{ background: p.tint }} />
      <div
        className={`absolute inset-0 ${fade}`}
        style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 35%, rgba(255,255,255,0.18), transparent 60%), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4))' }}
      />
    </div>
  );
}
