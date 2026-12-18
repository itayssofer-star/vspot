import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { HeroImage } from '../../components/HeroImage';
import { Sparkles } from '../../components/Sparkles';

/** Shooting-star streaks across the night sky (decorative). */
const STREAKS = [
  { top: '14%', left: '58%', w: 120, d: 0 },
  { top: '24%', left: '70%', w: 90, d: 1.4 },
  { top: '8%', left: '18%', w: 70, d: 2.6 },
];

/** Spots tab: full-bleed hero (public/images/spots-rooftop.jpg), LIVE pill, one CTA into tonight's dates. */
export function DiscoverView() {
  const { t } = useI18n();
  const { evening, setTab } = useApp();

  return (
    <div className="relative flex h-full min-h-[480px] flex-col items-center overflow-hidden bg-[#0B0B0F] text-center text-white">
      <HeroImage src="/images/spots-rooftop.jpg" position="38% center" />
      {/* Light pink grade, then a fade to black at the top and bottom */}
      <div
        className="absolute inset-0 mix-blend-color"
        style={{ background: 'linear-gradient(180deg, rgba(60,0,35,0.25) 0%, rgba(40,0,25,0.1) 45%, rgba(255,92,173,0.1) 80%)' }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,15,0.5)_0%,rgba(11,11,15,0)_20%,rgba(11,11,15,0)_48%,rgba(11,11,15,0.88)_80%,#0B0B0F_100%)]" />
      <Sparkles />
      {STREAKS.map((s, i) => (
        <span
          key={i}
          aria-hidden
          className="absolute h-px -rotate-[18deg] animate-twinkle bg-[linear-gradient(90deg,transparent,rgba(255,92,173,0.9),transparent)]"
          style={{ top: s.top, left: s.left, width: s.w, animationDelay: `${s.d}s` }}
        />
      ))}

      {/* Top pill badge: neon-pink glowing edge */}
      <div className="relative mt-8 rounded-full bg-[linear-gradient(90deg,#FF1493_0%,#FF3FA4_55%,#E0218A_100%)] p-px shadow-[0_0_18px_rgba(255,20,147,0.45)]">
        <div className="flex items-center gap-2 rounded-full bg-[#16161C]/90 px-4 py-1.5 text-sm font-bold tracking-wide text-white backdrop-blur-md" dir="ltr">
          <span className="relative flex size-2">
            {evening.isActive && <span className="absolute inset-0 rounded-full bg-[#FF1493] animate-ping-slow" />}
            <span className={`relative size-2 rounded-full ${evening.isActive ? 'bg-[#FF1493] shadow-[0_0_6px_#FF1493]' : 'bg-white/40'}`} />
          </span>
          LIVE • 19:00 - 00:00
        </div>
      </div>

      {/* Main CTA with sparkle accents, centered near the bottom */}
      <div className="relative mt-auto flex w-full flex-col items-center px-6 pb-7">
        <button
          onClick={() => setTab('dates')}
          className="w-full max-w-sm rounded-full bg-[linear-gradient(90deg,#FF1493_0%,#FF3FA4_55%,#E0218A_100%)] py-4 text-base font-bold text-white shadow-[0_10px_30px_rgba(255,20,147,0.4)] transition active:scale-[0.98]"
        >
          {t('quickEntry')}
        </button>
        <p className="mt-3 text-sm text-white/80">{t('spotsFilling')}</p>
      </div>
    </div>
  );
}
