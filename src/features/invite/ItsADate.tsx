import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { useDateFlow } from '../../state/DateFlowContext';
import { profileById } from '../../data/profiles';
import { dateTypeById } from '../../data/dateTypes';
import { EveningGlow } from '../../components/EveningGlow';
import { DateThumb } from './DateThumb';

/** Celebration after "go on a date now". */
export function ItsADate() {
  const { t, l } = useI18n();
  const { setTab } = useApp();
  const { timedChat, decide, closeTimedChat } = useDateFlow();
  if (!timedChat) return null;

  const profile = profileById(timedChat.profileId);
  const dt = dateTypeById(timedChat.dateType);

  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-ink-950/95 px-8 text-center animate-fade-in">
      <EveningGlow />
      <DateThumb type={dt} className="relative size-32 rounded-3xl shadow-2xl animate-pop [&>span]:text-6xl" />
      <h2 className="relative mt-6 text-4xl font-extrabold text-glow">{t('itsADate')}</h2>
      <p className="relative mt-2 text-ivory-soft">
        {t('itsADateBody', { date: l(dt.name), name: profile ? l(profile.name) : '' })}
      </p>
      <div className="relative mt-8 w-full space-y-3">
        <button
          onClick={() => {
            closeTimedChat();
            setTab('places');
          }}
          className="w-full rounded-2xl btn-neon py-3.5 font-bold"
        >
          🎟️ {t('findPerk')}
        </button>
        <button onClick={() => decide('continue')} className="w-full rounded-2xl py-3 text-sm text-ivory-soft ring-1 ring-ivory/15">
          {t('backToChat')}
        </button>
      </div>
    </div>
  );
}
