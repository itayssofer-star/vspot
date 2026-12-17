import { useI18n } from '../../i18n/I18nProvider';
import { useDateFlow } from '../../state/DateFlowContext';
import { useMe } from '../../state/MeContext';
import { dateTypeById } from '../../data/dateTypes';
import { PolishedPhoto } from '../../components/PolishedPhoto';
import { Logo } from '../../components/Logo';
import { DateThumb } from './DateThumb';
import { DemoFrame } from './DemoFrame';

/** What the invited person sees: the sender's (polished) photo, the date type, and Green / Red answers. */
export function IncomingInviteScreen() {
  const { t, l } = useI18n();
  const { previewProfileId, invites, respond, closePreview } = useDateFlow();
  const { photo, preset, name } = useMe();

  const invite = previewProfileId ? invites[previewProfileId] : undefined;
  if (!invite) return null;
  const dt = dateTypeById(invite.dateType);
  const senderName = name.trim() || t('guest');

  return (
    <DemoFrame onClose={closePreview}>
      <div className="flex min-h-full flex-col items-center px-6 pb-8 pt-6 text-center">
        <Logo size={24} />
        <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-glow-pink animate-rise">{t('incomingTitle')}</p>

        <div className="relative mt-5 animate-rise" style={{ animationDelay: '0.1s' }}>
          {photo ? (
            <PolishedPhoto src={photo} preset={preset} className="size-32 rounded-full ring-4 ring-glow-pink/60" />
          ) : (
            <div className="grid size-32 place-items-center rounded-full bg-night-700 text-4xl ring-4 ring-glow-pink/60">🙂</div>
          )}
          <DateThumb type={dt} className="absolute -bottom-2 -end-4 size-14 rounded-2xl ring-4 ring-night-950 [&>span]:text-2xl" />
        </div>

        <p className="mt-6 text-slate-300 animate-rise" style={{ animationDelay: '0.2s' }}>
          {t('incomingBody', { name: senderName })}
        </p>
        <h2 className="mt-1 text-3xl font-extrabold animate-rise" style={{ animationDelay: '0.25s' }}>
          {dt.emoji} {l(dt.name)}
        </h2>
        <p className="mt-1 text-sm text-slate-400">{l(dt.desc)}</p>

        <div className="mt-auto grid w-full grid-cols-2 gap-3 pt-10">
          <button
            onClick={() => respond(invite.profileId, false)}
            className="flex flex-col items-center gap-1 rounded-2xl bg-rose-500/15 py-4 font-bold text-rose-300 ring-2 ring-rose-500/60 transition active:scale-95"
          >
            <span className="grid size-12 place-items-center rounded-full bg-rose-500 text-2xl text-white">✕</span>
            {t('decline')}
          </button>
          <button
            onClick={() => respond(invite.profileId, true)}
            className="flex flex-col items-center gap-1 rounded-2xl bg-emerald-500/15 py-4 font-bold text-emerald-300 ring-2 ring-emerald-500/60 transition active:scale-95"
          >
            <span className="grid size-12 place-items-center rounded-full bg-emerald-500 text-2xl text-white">✓</span>
            {t('accept')}
          </button>
        </div>
      </div>
    </DemoFrame>
  );
}
