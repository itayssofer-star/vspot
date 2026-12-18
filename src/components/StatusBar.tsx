import { useI18n } from '../i18n/I18nProvider';
import { useApp } from '../state/AppContext';
import { START_LABEL, type DemoMode } from '../hooks/useEveningStatus';
import { formatClock, formatDuration } from '../utils/format';
import { Logo } from './Logo';
import { PolishedPhoto } from './PolishedPhoto';
import { useMe } from '../state/MeContext';

const MODE_KEY = { auto: 'demoAuto', live: 'demoLive', off: 'demoOff' } as const satisfies Record<DemoMode, string>;

export function StatusBar() {
  const { t, toggleLang } = useI18n();
  const { evening } = useApp();
  const { isActive, mode, minutesUntilOpen, now, cycleMode } = evening;
  const { photo, preset, restartOnboarding } = useMe();

  return (
    <header className="sticky top-0 z-30 border-b border-[rgb(var(--c-line)/0.21)] bg-[rgb(var(--c-surface)/0.92)] px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-2">
          <span className="text-xs tabular-nums text-muted">{formatClock(now)}</span>
          {photo && (
            <button onClick={restartOnboarding} title={t('redoOnboarding')} aria-label={t('redoOnboarding')} className="rounded-full">
              <PolishedPhoto src={photo} preset={preset} className="size-8 rounded-full ring-2 ring-pink/50" />
            </button>
          )}
          <button
            onClick={toggleLang}
            className="rounded-full border border-ivory/10 px-3 py-1 text-xs font-medium text-ivory-dim hover:bg-ivory/10"
          >
            {t('language')}
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs">
        {/* Evening status */}
        <div
          className={`flex min-w-0 flex-1 items-center gap-2 rounded-full px-3 py-1.5 ${
            isActive ? 'bg-gold/10 text-gold ring-1 ring-gold/30' : 'bg-muted-dim/10 text-ivory-soft ring-1 ring-ivory/10'
          }`}
        >
          <span className="relative flex size-2 shrink-0">
            {isActive && <span className="absolute inset-0 rounded-full bg-gold animate-ping-slow" />}
            <span className={`relative size-2 rounded-full ${isActive ? 'bg-gold' : 'bg-muted-dim'}`} />
          </span>
          <span className="truncate font-medium">
            {isActive
              ? `${t('live')} · ${START_LABEL}–00:00`
              : `${t('offHours')} · ${t('opensIn', { time: START_LABEL, left: formatDuration(t, minutesUntilOpen) })}`}
          </span>
        </div>

        {/* Demo toggle */}
        <button
          onClick={cycleMode}
          title={t('demoHint')}
          className={`shrink-0 rounded-full px-3 py-1.5 font-semibold ring-1 transition ${
            mode === 'auto'
              ? 'bg-ivory/5 text-ivory-soft ring-ivory/10'
              : 'bg-gold/15 text-gold ring-gold/40'
          }`}
        >
          {t('demo')}: {t(MODE_KEY[mode])}
        </button>
      </div>

      <div className="mt-2 flex items-center gap-1 text-xs text-muted">
        <span aria-hidden>📍</span>
        {t('area')}
      </div>
    </header>
  );
}
