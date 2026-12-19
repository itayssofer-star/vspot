import type { CallKind } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { profileById } from '../../data/profiles';
import { Avatar } from '../../components/Avatar';
import { PhoneIcon, VideoIcon } from '../../components/CallIcons';
import { formatClock } from '../../utils/format';

const LOCALE = { en: 'en-GB', he: 'he-IL', ar: 'ar', ru: 'ru-RU' } as const;

const KindIcon = ({ kind, className }: { kind: CallKind; className?: string }) =>
  kind === 'voice' ? <PhoneIcon className={className} /> : <VideoIcon className={className} />;

/** Dates tab = Calls: approved call invites ready to start, then the log of completed voice / video calls. */
export function CallsView() {
  const { t, l, lang } = useI18n();
  const { approvedCalls, callHistory, startCall, setTab } = useApp();

  const when = (ts: number) =>
    new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).format(ts);
  const dur = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;

  return (
    <div className="relative min-h-full px-4 pb-6 pt-5">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgba(122,78,36,0.22),transparent_70%)]" />
      <header className="relative">
        <h1 className="text-[24px] font-bold text-white">{t('callsTitle')}</h1>
        <p className="mt-0.5 text-[14px] text-ivory-soft">{t('callsSub')}</p>
      </header>

      {/* Approved invites */}
      <section className="relative mt-5">
        <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#F0DDB4]">
          <span className="size-2 rounded-full bg-[#D4AF6A] shadow-[0_0_8px_rgba(212,175,106,0.9)]" />
          {t('approvedInvites')}
        </h2>
        {approvedCalls.length === 0 ? (
          <div className="mt-2.5 rounded-2xl border border-white/[0.08] bg-[rgb(var(--c-surface)/0.6)] p-4 text-center">
            <p className="text-[13.5px] leading-snug text-muted">{t('approvedEmpty')}</p>
            <button
              onClick={() => setTab('online')}
              className="mt-3 rounded-xl border border-[#D4AF6A]/60 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] px-4 py-2 text-[13px] font-bold text-[#F3E6CC]"
            >
              💬 {t('tabOnline')}
            </button>
          </div>
        ) : (
          <ul className="mt-2.5 space-y-2.5">
            {approvedCalls.map((c) => {
              const p = profileById(c.profileId);
              if (!p) return null;
              return (
                <li
                  key={c.messageId}
                  className="flex items-center gap-3 rounded-2xl border border-[#D4AF6A]/45 bg-[linear-gradient(180deg,rgba(122,78,36,0.35),rgba(20,14,22,0.9))] p-3 shadow-[0_0_20px_-10px_rgba(212,175,106,0.8)]"
                >
                  <Avatar profile={p} size="md" status />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-white">{l(p.name)}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-[#F0DDB4]">
                      <KindIcon kind={c.kind} className="size-3.5" />
                      {t(c.kind === 'voice' ? 'voiceCall' : 'videoCall')} · {t('approvedAt', { time: formatClock(c.at) })}
                    </p>
                  </div>
                  <button
                    onClick={() => startCall({ profileId: c.profileId, kind: c.kind, messageId: c.messageId })}
                    className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#D4AF6A]/80 bg-[linear-gradient(180deg,#D4AF6A,#9C6B32)] px-3 text-[13px] font-bold text-[#1A0F06] active:scale-95"
                  >
                    <KindIcon kind={c.kind} className="size-4" /> {t('startCall')}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* History */}
      <section className="relative mt-7">
        <h2 className="text-[15px] font-bold text-white">{t('callHistory')}</h2>
        {callHistory.length === 0 ? (
          <p className="mt-2.5 text-[13px] text-muted">{t('historyEmpty')}</p>
        ) : (
          <ul className="mt-2.5 divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--c-surface)/0.6)]">
            {callHistory.map((h) => {
              const p = profileById(h.profileId);
              if (!p) return null;
              return (
                <li key={h.id} className="flex items-center gap-3 px-3.5 py-3">
                  <Avatar profile={p} size="sm" status />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">{l(p.name)}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-muted">
                      <KindIcon kind={h.kind} className="size-3.5 text-[#D4AF6A]" />
                      {t(h.kind === 'voice' ? 'voiceCall' : 'videoCall')} · {when(h.startedAt)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-white/10 bg-black/30 px-2.5 py-0.5 text-[12px] tabular-nums text-ivory-soft" dir="ltr">
                    {dur(h.durationSec)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
