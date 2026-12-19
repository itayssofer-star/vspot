/** Scattered twinkling champagne-gold four-point stars (decorative). Positions are fixed so the layout is stable. */
const STARS = [
  { x: 6, y: 12, s: 10, d: 0 },
  { x: 92, y: 8, s: 14, d: 0.6 },
  { x: 84, y: 30, s: 8, d: 1.2 },
  { x: 4, y: 46, s: 12, d: 1.8 },
  { x: 95, y: 58, s: 10, d: 0.3 },
  { x: 10, y: 74, s: 8, d: 2.1 },
  { x: 88, y: 84, s: 12, d: 0.9 },
  { x: 50, y: 95, s: 9, d: 1.5 },
];

export function Sparkles({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {STARS.map((st, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="absolute animate-twinkle drop-shadow-[0_0_6px_rgba(160,112,58,0.9)]"
          style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, animationDelay: `${st.d}s` }}
        >
          <path d="M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z" fill="#E5C17B" />
        </svg>
      ))}
    </div>
  );
}
