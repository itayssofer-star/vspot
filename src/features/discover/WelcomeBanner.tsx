import { LogoIcon } from '../../components/Logo';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { START_LABEL } from '../../hooks/useEveningStatus';
import { PROFILES } from '../../data/profiles';
import { SPOTS } from '../../data/spots';

export function WelcomeBanner() {
  const { t } = useI18n();
  const { evening } = useApp();
  const live = evening.isActive;

  return (
    <section
      className={`relative overflow-hidden rounded-3xl p-4 ${
        live
          ? 'border border-[rgb(var(--c-line)/0.21)] bg-linear-to-br from-pink/35 via-pink/20 to-gold/15 shadow-[0_8px_24px_rgb(var(--c-pink)/0.25)]'
          : 'glass-card'
      }`}
    >
      <div className="pointer-events-none absolute -top-6 end-[-10px] opacity-30">
        <LogoIcon size={110} />
      </div>
      <div className="relative flex items-center gap-3">
        <LogoIcon size={40} animated={live} />
        <div className="min-w-0">
          <h1 className="text-lg font-bold">{live ? t('bannerLiveTitle') : t('bannerOffTitle')}</h1>
          <p className="text-sm text-ivory-soft">
            {live
              ? t('bannerLiveBody', { count: PROFILES.length * 9 + 20, spots: SPOTS.length })
              : t('bannerOffBody', { start: START_LABEL })}
          </p>
        </div>
      </div>
    </section>
  );
}
