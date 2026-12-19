/** Two sagging strands of warm glowing bulbs hung from the top corners, plus soft bokeh (decorative). */
function strand(x0: number, x1: number, sag: number, n: number) {
  // Quadratic curve from (x0, 0) to (x1, 4) through a low point; returns path + bulb positions.
  const cx = (x0 + x1) / 2;
  const cy = sag * 2;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
    const y = (1 - t) ** 2 * 0 + 2 * (1 - t) * t * cy + t ** 2 * 4;
    return { x, y };
  });
  return { d: `M${x0} 0 Q${cx} ${cy} ${x1} 4`, pts };
}

const STRANDS = [strand(-2, 46, 30, 9), strand(54, 102, 26, 9)];
const BOKEH = [
  { x: 12, y: 62, r: 22, o: 0.18 },
  { x: 80, y: 48, r: 28, o: 0.16 },
  { x: 62, y: 78, r: 16, o: 0.2 },
  { x: 30, y: 40, r: 12, o: 0.22 },
  { x: 92, y: 82, r: 14, o: 0.18 },
];

export function StringLights() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {BOKEH.map((b, i) => (
        <span
          key={i}
          className="absolute rounded-full blur-md"
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            width: b.r * 2,
            height: b.r * 2,
            background: i % 2 ? 'rgba(160,112,58,1)' : 'rgba(229,193,123,1)',
            opacity: b.o,
          }}
        />
      ))}
      <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[70%] w-full">
        {STRANDS.map((s, i) => (
          <path key={i} d={s.d} fill="none" stroke="rgba(40,28,20,0.9)" strokeWidth="0.35" />
        ))}
      </svg>
      {STRANDS.flatMap((s, i) =>
        s.pts.map((p, j) => (
          <span
            key={`${i}-${j}`}
            className="absolute size-2 -translate-x-1/2 rounded-full bg-[#FBE7B8] animate-twinkle"
            style={{
              left: `${p.x}%`,
              top: `calc(${(p.y / 60) * 70}% + 3px)`,
              boxShadow: '0 0 6px 2px rgba(245,200,120,0.9), 0 0 16px 6px rgba(229,193,123,0.35)',
              animationDelay: `${((i * 9 + j) % 7) * 0.4}s`,
            }}
          />
        )),
      )}
    </div>
  );
}
