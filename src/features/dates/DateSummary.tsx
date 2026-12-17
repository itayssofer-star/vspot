import type { Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { Avatar } from '../../components/Avatar';
import { formatMmSs } from '../../hooks/useCountdown';

interface Props {
  profile: Profile;
  seconds: number;
  onReplay: () => void;
  onBack: () => void;
  onContinue: () => void;
}

/** End-of-call card: duration + continue to Messages / back to Dates / replay. */
export function DateSummary({ profile, seconds, onReplay, onBack, onContinue }: Props) {
  const { t, l } = useI18n();
  const name = l(profile.name);

  return (
    <div className="absolute inset-0 z-10 flex items-end bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full rounded-t-3xl glass-card px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-center animate-sheet-up">
        <div className="mx-auto w-fit">
          <Avatar profile={profile} size="lg" />
        </div>
        <h2 className="mt-3 text-2xl font-extrabold">{t('dateEnded')}</h2>
        <p className="mt-1 font-mono text-sm text-slate-400" dir="ltr">
          ⏱ {formatMmSs(seconds * 1000)}
        </p>
        <p className="mt-4 text-slate-200">{t('keepTalking', { name })}</p>

        <div className="mt-5 space-y-2.5">
          <button onClick={onContinue} className="w-full rounded-2xl btn-neon py-3.5 font-bold text-white">
            💬 {t('continueToMessages')}
          </button>
          <button onClick={onBack} className="w-full rounded-2xl bg-white/5 py-3 font-semibold ring-1 ring-white/15">
            {t('backToDates')}
          </button>
          <button onClick={onReplay} className="w-full py-1.5 text-sm text-slate-400 hover:text-white">
            ↺ {t('replay')}
          </button>
        </div>
      </div>
    </div>
  );
}
