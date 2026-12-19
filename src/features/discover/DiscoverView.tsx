import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { HeroImage } from '../../components/HeroImage';
import type { DemoMode } from '../../hooks/useEveningStatus';

const MODE_KEY = { auto: 'demoAuto', live: 'demoLive', off: 'demoOff' } as const satisfies Record<DemoMode, string>;

/**
 * Spots tab (Obsidian & Amber): full-bleed rooftop hero (public/images/spots-rooftop.jpg) with a location pill,
 * the LIVE hours pill (tap to cycle the demo clock) and one amber CTA into tonight's dates.
 */
export function DiscoverView() {
  const { t } = useI18n();
  const { evening, setTab } = useApp();

  return (
    <div className="relative flex h-full min-h-[480px] flex-col overflow-hidden bg-ink-950 text-white">
      <HeroImage src="/images/spots-rooftop-amber.jpg" position="40% center" />
      {/* Espresso grade: a brown-black wash (stronger over the sky) mutes the leftover pink/purple tint */}
      <div className="absolute inset-0 mix-blend-color bg-[linear-gradient(180deg,rgba(58,36,16,0.55)_0%,rgba(58,36,16,0.35)_50%,rgba(58,36,16,0.15)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,12,6,0.45)_0%,rgba(20,12,6,0.2)_45%,rgba(20,12,6,0.1)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,4,10,0.55)_0%,rgba(6,4,10,0)_18%,rgba(6,4,10,0)_55%,rgba(6,4,10,0.85)_82%,#06040A_100%)]" />

      {/* Location pill */}
      <div className="relative mx-4 mt-3 flex">
        <span className="flex items-center gap-1.5 rounded-full border border-white/12 bg-black/45 px-3 py-1 text-xs font-medium text-ivory-dim backdrop-blur-md">
          <svg viewBox="0 0 24 24" className="size-3.5 text-gold" fill="currentColor" aria-hidden>
            <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2Z" />
          </svg>
          {t('area')}
        </span>
      </div>

      <div className="relative mt-auto px-4 pb-5">
        {/* LIVE pill: shows tonight's hours; tap cycles the demo clock (real → live → off) */}
        <button
          onClick={evening.cycleMode}
          title={t('demoHint')}
          className="flex items-center gap-2 rounded-full border border-gold/45 bg-black/50 px-3 py-1 text-xs font-semibold tracking-wide text-ivory-dim backdrop-blur-md"
          dir="ltr"
        >
          <span className="relative flex size-2">
            {evening.isActive && <span className="absolute inset-0 rounded-full bg-pink animate-ping-slow" />}
            <span className={`relative size-2 rounded-full ${evening.isActive ? 'bg-pink shadow-[0_0_6px_#B08A55]' : 'bg-white/35'}`} />
          </span>
          LIVE • 18:00 - 00:00
          {evening.mode !== 'auto' && (
            <span className="rounded-full bg-gold/15 px-1.5 text-[10px] text-gold">
              {t('demo')}: {t(MODE_KEY[evening.mode])}
            </span>
          )}
        </button>

        {/* Main CTA: slim, dark translucent bronze with a thin champagne edge */}
        <button
          onClick={() => setTab('dates')}
          className="mt-3 w-full rounded-xl border border-[#D4AF6A]/55 bg-[linear-gradient(180deg,rgba(122,78,36,0.78)_0%,rgba(58,36,16,0.85)_100%)] py-2.5 text-[15px] font-semibold text-[#F3E6CC] shadow-[0_0_18px_-6px_rgba(160,112,58,0.6),inset_0_1px_0_rgba(255,236,200,0.12)] backdrop-blur-md transition active:scale-[0.99]"
        >
          {t('quickEntry')}
        </button>
      </div>
    </div>
  );
}
