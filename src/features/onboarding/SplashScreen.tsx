import { useEffect, useState } from 'react';
import { LogoIcon } from '../../components/Logo';
import { EveningGlow } from '../../components/EveningGlow';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { START_LABEL } from '../../hooks/useEveningStatus';

const AUTO_ADVANCE_MS = 4500;
const EXIT_MS = 500;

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
      className={`relative flex h-full flex-col items-center justify-center overflow-hidden px-8 text-center transition-all duration-500 ${
        leaving ? 'scale-105 opacity-0 blur-sm' : 'opacity-100'
      }`}
    >
      <EveningGlow />

      <button onClick={toggleLang} className="absolute end-4 top-4 rounded-full border border-ivory/15 px-3 py-1 text-xs text-ivory-dim">
        {t('language')}
      </button>

      <div className="relative animate-rise">
        <div className="absolute inset-0 rounded-full bg-pink/40 blur-3xl" />
        <LogoIcon size={120} />
      </div>

      <h1 className="relative mt-6 text-5xl font-extrabold tracking-tight animate-rise" style={{ animationDelay: '0.15s' }} dir="ltr">
        <span className="text-glow">Vibe</span>Spot
      </h1>
      <p className="relative mt-3 text-ivory-soft animate-rise" style={{ animationDelay: '0.3s' }}>
        {t('splashSub')}
      </p>

      <div
        className={`relative mt-6 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 animate-rise ${
          evening.isActive ? 'bg-gold/10 text-gold ring-gold/40' : 'bg-ivory/5 text-ivory-soft ring-ivory/15'
        }`}
        style={{ animationDelay: '0.45s' }}
      >
        <span className="relative flex size-2.5">
          {evening.isActive && <span className="absolute inset-0 rounded-full bg-gold animate-ping-slow" />}
          <span className={`relative size-2.5 rounded-full ${evening.isActive ? 'bg-gold' : 'bg-muted-dim'}`} />
        </span>
        {evening.isActive ? t('live') : t('offHours')} <span dir="ltr">{START_LABEL}–00:00</span>
      </div>

      <button
        onClick={leave}
        className="relative mt-10 w-full max-w-xs rounded-2xl btn-neon py-3.5 font-bold animate-rise"
        style={{ animationDelay: '0.6s' }}
      >
        {t('enter')} ✨
      </button>
    </div>
  );
}
