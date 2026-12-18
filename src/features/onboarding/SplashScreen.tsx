import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { START_LABEL } from '../../hooks/useEveningStatus';

const AUTO_ADVANCE_MS = 8000;
const EXIT_MS = 500;

/**
 * Welcome screen: black night, neon-pink logo, Tel Aviv skyline hero (public/hero.jpg, Unsplash),
 * LIVE pill and a neon-pink CTA. Shown after the 2 s launch splash in index.html.
 */
export function SplashScreen({ onDone }: { onDone: () => void }) {
  const { t, toggleLang } = useI18n();
  const { evening } = useApp();
  const [leaving, setLeaving] = useState(false);

  const leave = () => setLeaving(true);

  useEffect(() => {
    const id = setTimeout(leave, AUTO_ADVANCE_MS);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const id = setTimeout(onDone, EXIT_MS);
    return () => clearTimeout(id);
  }, [leaving, onDone]);

  return (
    <div
      className={`relative flex h-full flex-col items-center overflow-hidden bg-ink-950 text-center transition-all duration-500 ${
        leaving ? 'scale-105 opacity-0 blur-sm' : 'opacity-100'
      }`}
    >
      {/* Soft neon-pink glow behind the logo */}
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 75% 38% at 50% 14%, rgba(255,20,147,0.22), transparent 70%)' }}
      />

      <button
        onClick={toggleLang}
        className="absolute end-4 top-4 z-10 rounded-full border border-pink/30 bg-ink-900/70 px-3 py-1 text-xs text-ivory-dim backdrop-blur"
      >
        {t('language')}
      </button>

      {/* Logo + wordmark */}
      <img
        src="/icon-512x512.png"
        alt=""
        width={512}
        height={512}
        className="relative mt-[8dvh] size-20 rounded-full shadow-[0_0_28px_rgba(255,20,147,0.5)]"
      />
      <h1
        className="relative mt-4 text-5xl font-extrabold tracking-tight text-white drop-shadow-[0_0_18px_rgba(255,20,147,0.55)] animate-rise"
        style={{ animationDelay: '0.08s' }}
        dir="ltr"
      >
        VibeSpot
      </h1>

      {/* LIVE pill */}
      <div
        className={`relative mt-4 flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold tracking-wide backdrop-blur animate-rise ${
          evening.isActive
            ? 'border-pink/70 bg-pink/10 text-white shadow-[0_0_14px_rgba(255,20,147,0.45)]'
            : 'border-ivory/15 bg-ivory/5 text-ivory-soft'
        }`}
        style={{ animationDelay: '0.15s' }}
      >
        <span className="relative flex size-2">
          {evening.isActive && <span className="absolute inset-0 rounded-full bg-pink animate-ping-slow" />}
          <span className={`relative size-2 rounded-full ${evening.isActive ? 'bg-pink' : 'bg-muted-dim'}`} />
        </span>
        {evening.isActive ? 'LIVE' : t('offHours')} · <span dir="ltr">{START_LABEL}–00:00</span>
      </div>

      {/* Skyline hero, feathered into the black at the top and bottom */}
      <div
        className="relative mt-6 w-full flex-1 isolate animate-fade-in"
        style={{
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 28%, #000 74%, transparent 100%)',
          maskImage: 'linear-gradient(180deg, transparent 0%, #000 28%, #000 74%, transparent 100%)',
        }}
      >
        <img
          src="/hero.jpg"
          alt=""
          className="absolute inset-0 size-full object-cover object-[60%_center]"
          style={{ filter: 'saturate(0.85) contrast(1.1) brightness(0.8)' }}
        />
        {/* Neon-pink city-light tint */}
        <div
          className="absolute inset-0 mix-blend-color"
          style={{ background: 'linear-gradient(180deg, rgba(70,0,40,0.6) 0%, rgba(255,20,147,0.45) 60%, rgba(255,20,147,0.3) 100%)' }}
        />
      </div>

      {/* CTA */}
      <div className="relative w-full px-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <button onClick={leave} className="w-full rounded-full btn-neon py-3.5 text-base font-bold animate-rise" style={{ animationDelay: '0.45s' }}>
          {t('enter')}
        </button>
        <p className="mt-3 text-sm text-ivory-soft animate-rise" style={{ animationDelay: '0.55s' }}>
          {t('splashSub')}
        </p>
      </div>
    </div>
  );
}
