/** Animated evening-lighting backdrop: drifting colored glows + twinkling specks. */
export function EveningGlow({ intensity = 1 }: { intensity?: number }) {
  const specks = Array.from({ length: 22 }, (_, i) => ({
    left: (i * 37) % 100,
    top: (i * 53) % 100,
    delay: (i % 7) * 0.4,
    size: i % 5 === 0 ? 3 : 2,
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity: intensity }} aria-hidden>
      <div className="absolute -left-1/4 -top-1/4 size-[80%] rounded-full bg-glow-violet/40 blur-[90px] animate-drift" />
      <div
        className="absolute -right-1/4 top-1/4 size-[70%] rounded-full bg-glow-pink/35 blur-[90px] animate-drift"
        style={{ animationDelay: '-3s' }}
      />
      <div
        className="absolute -bottom-1/4 left-1/5 size-[70%] rounded-full bg-glow-gold/25 blur-[100px] animate-drift"
        style={{ animationDelay: '-6s' }}
      />
      {specks.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white animate-twinkle"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
        />
      ))}
    </div>
  );
}
