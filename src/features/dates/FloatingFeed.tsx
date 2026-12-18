import type { ReactNode } from 'react';

/** Both feeds share the VibeSpot neon ring (cyan → purple → pink); the halo tint differs per person. */
const NEON_RING = 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-gold) 50%, var(--color-pink) 100%)';
const RINGS = {
  pink: {
    ring: NEON_RING,
    glow: 'rgb(var(--c-pink)/0.55)',
    halo: 'rgb(var(--c-line)/0.55)',
    border: 'border-pink/80',
  },
  cyan: {
    ring: NEON_RING,
    glow: 'rgb(var(--c-line)/0.5)',
    halo: 'rgb(var(--c-line)/0.45)',
    border: 'border-gold/80',
  },
} as const;

interface Props {
  name: string;
  face: ReactNode;
  speaking: boolean;
  ring: keyof typeof RINGS;
  /** Mic muted (shows a muted icon instead of the level meter). */
  muted?: boolean;
  online?: boolean;
  /** Put the name pill above the circle (used for the lower feed). */
  labelAbove?: boolean;
}

/**
 * A participant's simulated camera feed: a circular video bubble with a glowing neon ring,
 * floating over the full-screen scene. The glow intensifies and a halo pulses while speaking.
 */
export function FloatingFeed({ name, face, speaking, ring, muted, online = true, labelAbove }: Props) {
  const r = RINGS[ring];

  const label = (
    <div className="flex max-w-[70vw] items-center gap-2 rounded-full bg-[rgb(var(--c-surface)/0.88)] px-3 py-1.5 text-xs font-semibold text-ivory ring-1 ring-[rgb(var(--c-line)/0.21)] backdrop-blur-md">
      {muted ? (
        <span aria-hidden>🔇</span>
      ) : (
        <span className="flex h-3 items-end gap-0.5" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`w-0.5 rounded-full bg-gold ${speaking ? 'animate-eq' : ''}`}
              style={{ height: speaking ? undefined : 3, animationDelay: `${i * 0.12}s` }}
            />
          ))}
        </span>
      )}
      <span className="truncate">{name}</span>
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-2.5">
      {labelAbove && label}

      <div className="relative w-[min(42vw,23dvh,190px)] animate-bob">
        {/* Ambient neon halo (always on, stronger while speaking) */}
        <span
          className="absolute -inset-5 rounded-full blur-xl transition-opacity duration-300"
          style={{ background: `radial-gradient(circle, ${r.halo}, transparent 70%)`, opacity: speaking ? 1 : 0.45 }}
        />
        {speaking && <span className={`absolute -inset-2 rounded-full border-2 ${r.border} animate-halo`} />}

        {/* Neon ring */}
        <div
          className="relative aspect-square rounded-full p-[4px] transition-shadow duration-300"
          style={{
            background: r.ring,
            boxShadow: speaking ? `0 0 36px ${r.glow}, 0 0 8px ${r.glow}` : `0 0 18px ${r.glow}`,
          }}
        >
          <div className="relative size-full overflow-hidden rounded-full border-2 border-ink-950 bg-ink-800 [container-type:size]">
            {face}
            <div className="pointer-events-none absolute inset-0 rounded-full bg-linear-to-br from-white/15 via-transparent to-black/25" />
          </div>
        </div>

        {/* Speaker badge */}
        <span
          className={`absolute end-[2%] top-[2%] grid size-8 place-items-center rounded-full text-sm ring-2 ring-ink-950 transition-all duration-300 ${
            speaking ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
          }`}
          style={{ background: r.ring }}
          aria-hidden
        >
          🔊
        </span>

        {/* Online dot */}
        {online && <span className="absolute bottom-[7%] end-[7%] size-4 rounded-full bg-gold ring-[3px] ring-ink-950" aria-label="online" />}
      </div>

      {!labelAbove && label}
    </div>
  );
}
