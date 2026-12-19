import { LogoIcon } from '../../components/Logo';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { START_LABEL } from '../../hooks/useEveningStatus';
import { formatDuration } from '../../utils/format';

/** Overlay shown on top of the discovery content outside evening hours. */
export function OffHoursLock() {
  const { t } = useI18n();
  const { evening, setTab } = useApp();

  return (
    <div className="absolute inset-0 z-10 flex items-start justify-center bg-ink-950/60 px-6 pt-16 backdrop-blur-[6px]">
      <div className="w-full max-w-sm animate-fade-up rounded-3xl glass-card p-6 text-center shadow-2xl">
        <div className="mx-auto mb-3 grid size-16 place-items-center rounded-full bg-ink-700">
          <LogoIcon size={36} animated={false} />
        </div>
        <h2 className="text-xl font-bold">{t('lockedTitle', { start: START_LABEL })}</h2>
        <p className="mt-2 text-sm text-muted">
          {t('lockedBody', { left: formatDuration(t, evening.minutesUntilOpen) })}
        </p>
        <button
          onClick={() => setTab('places')}
          className="mt-5 w-full rounded-xl btn-neon py-3 text-sm font-bold"
        >
          {t('lockedCta')}
        </button>
        <button onClick={evening.cycleMode} className="mt-3 text-[11px] text-muted-dim underline decoration-white/20 underline-offset-2">
          {t('demoHint')}
        </button>
      </div>
    </div>
  );
}
