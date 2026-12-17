import { useI18n } from '../../i18n/I18nProvider';
import { useDateFlow } from '../../state/DateFlowContext';
import { useMe } from '../../state/MeContext';
import { PolishedPhoto } from '../../components/PolishedPhoto';

/** Shown on the invited person's side when the 15 minutes end: date now, or keep chatting. */
export function DecisionPrompt() {
  const { t } = useI18n();
  const { decide } = useDateFlow();
  const { photo, preset, name } = useMe();
  const senderName = name.trim() || t('guest');

  return (
    <div className="absolute inset-0 z-10 flex items-end bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full rounded-t-3xl glass-card px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 animate-sheet-up">
        <p className="mb-3 w-fit rounded-full bg-glow-violet/20 px-3 py-1 text-[11px] font-semibold text-glow-violet">
          👀 {t('demoTheirView')}
        </p>
        <div className="flex items-center gap-3">
          {photo && <PolishedPhoto src={photo} preset={preset} className="size-14 shrink-0 rounded-full ring-2 ring-glow-pink/60" />}
          <div>
            <h2 className="text-2xl font-extrabold">⏰ {t('timeUp')}</h2>
          </div>
        </div>
        <p className="mt-3 text-slate-200">{t('decisionQ', { name: senderName })}</p>

        <div className="mt-5 space-y-3">
          <button
            onClick={() => decide('date')}
            className="w-full rounded-2xl btn-neon py-4 text-lg font-bold text-white active:scale-[0.98]"
          >
            💘 {t('goOnDate')}
          </button>
          <button
            onClick={() => decide('continue')}
            className="w-full rounded-2xl bg-white/5 py-4 font-semibold text-slate-100 ring-1 ring-white/15 active:scale-[0.98]"
          >
            💬 {t('keepChatting')}
          </button>
        </div>
      </div>
    </div>
  );
}
