import { useI18n } from '../i18n/I18nProvider';
import { Logo } from './Logo';
import { PolishedPhoto } from './PolishedPhoto';
import { useMe } from '../state/MeContext';

/**
 * App header (Obsidian & Amber): gold VibeSpot mark on the left, language pill and your photo on the right.
 * Evening status, demo toggle and location live on the Spots hero card.
 */
export function StatusBar() {
  const { t, toggleLang } = useI18n();
  const { photo, preset, restartOnboarding } = useMe();

  return (
    <header className="sticky top-0 z-30 border-b border-[rgb(var(--c-line)/0.12)] bg-[rgb(var(--c-base)/0.92)] px-4 pb-2.5 pt-[max(0.7rem,env(safe-area-inset-top))] backdrop-blur-xl">
      <div className="flex items-center justify-between" dir="ltr">
        <Logo />
        <div className="flex items-center gap-2">
          <button
            onClick={toggleLang}
            className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs font-medium text-ivory-dim transition hover:border-gold/40"
          >
            {t('language')}
          </button>
          {photo && (
            <button onClick={restartOnboarding} title={t('redoOnboarding')} aria-label={t('redoOnboarding')} className="rounded-full">
              <PolishedPhoto src={photo} preset={preset} className="size-8 rounded-full ring-1 ring-gold/60" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
