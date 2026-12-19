import { LANGS, LANG_NAMES, useI18n } from '../i18n/I18nProvider';
import { Logo } from './Logo';
import { PolishedPhoto } from './PolishedPhoto';
import { useMe } from '../state/MeContext';

/**
 * App header (Obsidian & Amber): gold VibeSpot mark on the left, language pill and your photo on the right.
 * Evening status, demo toggle and location live on the Spots hero card.
 */
export function StatusBar() {
  const { t, lang, cycleLang } = useI18n();
  const next = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length];
  const { photo, preset, restartOnboarding } = useMe();

  return (
    <header className="sticky top-0 z-30 border-b border-[rgb(var(--c-line)/0.12)] bg-[rgb(var(--c-base)/0.92)] px-4 pb-2.5 pt-[max(0.7rem,env(safe-area-inset-top))] backdrop-blur-xl">
      <div className="flex items-center justify-between" dir="ltr">
        <Logo />
        <div className="flex items-center gap-2">
          {/* Shows the ACTIVE language; each tap cycles English → עברית → العربية → Русский → English */}
          <button
            onClick={cycleLang}
            aria-label={`${LANG_NAMES[lang]} → ${LANG_NAMES[next]}`}
            title={`→ ${LANG_NAMES[next]}`}
            className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs font-medium text-ivory-dim transition hover:border-gold/40 active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="size-3.5 text-gold/80" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3Z" />
            </svg>
            <span lang={lang}>{LANG_NAMES[lang]}</span>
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
