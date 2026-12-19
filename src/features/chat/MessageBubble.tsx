import type { Message } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { venueById } from '../../data/venues';
import { profileById } from '../../data/profiles';
import { PhoneIcon, VideoIcon } from '../../components/CallIcons';
import { formatClock } from '../../utils/format';

export function MessageBubble({ message, profileId }: { message: Message; profileId: string }) {
  const { t, l } = useI18n();
  const { setTab, startCall } = useApp();
  if (message.call) {
    const { kind, status } = message.call;
    const p = profileById(profileId);
    const name = p ? l(p.name) : '';
    return (
      <div className="flex justify-end animate-fade-up">
        <div
          className={`w-[78%] rounded-2xl rounded-ee-sm border p-3 transition-colors duration-700 ${
            status === 'approved'
              ? 'border-[#D4AF6A]/70 bg-[linear-gradient(180deg,rgba(122,78,36,0.55),rgba(58,36,16,0.75))] shadow-[0_0_18px_-6px_rgba(212,175,106,0.7)]'
              : 'border-white/12 bg-[rgb(var(--c-surface)/0.88)]'
          }`}
        >
          <p className="flex items-center gap-2 text-sm font-bold text-white">
            <span className={`grid size-8 place-items-center rounded-lg ${status === 'approved' ? 'bg-[#D4AF6A]/25 text-[#F6E3B8]' : 'bg-white/10 text-white/70'}`}>
              {kind === 'voice' ? <PhoneIcon className="size-4" /> : <VideoIcon className="size-4" />}
            </span>
            {t(kind === 'voice' ? 'callReqTitle_voice' : 'callReqTitle_video')}
          </p>
          <p className={`mt-2 text-[13px] ${status === 'approved' ? 'font-semibold text-[#F0DDB4]' : 'text-muted'}`}>
            {status === 'pending' ? t('callReqPending', { name }) : status === 'approved' ? t('callReqApproved', { name }) : `✓ ${t('callReqDone')}`}
          </p>
          {status === 'approved' && (
            <button
              onClick={() => startCall({ profileId, kind, messageId: message.id })}
              className="mt-2.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#D4AF6A]/80 bg-[linear-gradient(180deg,#D4AF6A,#9C6B32)] text-[13px] font-bold text-[#1A0F06] active:scale-[0.98]"
            >
              {kind === 'voice' ? <PhoneIcon className="size-4" /> : <VideoIcon className="size-4" />} {t('startCall')}
            </button>
          )}
          <p className="mt-1 text-end text-[10px] text-muted">{formatClock(message.at)}</p>
        </div>
      </div>
    );
  }
  const mine = message.from === 'me';
  const venue = message.venueId ? venueById(message.venueId) : undefined;

  return (
    <div className={`flex animate-fade-up ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
          mine
            ? 'rounded-ee-sm bg-ivory text-ink-950'
            : 'rounded-es-sm bg-[rgb(var(--c-surface)/0.88)] text-ivory ring-1 ring-[rgb(var(--c-line)/0.18)]'
        }`}
      >
        {venue ? (
          <div>
            <p>{t('perkInvite', { venue: l(venue.name), perk: l(venue.perk) })}</p>
            <button
              onClick={() => setTab('places')}
              className={`mt-2 flex w-full items-center gap-2 rounded-xl p-2 text-start ${mine ? 'bg-ink-950/8' : 'bg-ivory/8'}`}
            >
              <span className="text-2xl">{venue.emoji}</span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{l(venue.name)}</span>
                <span className="block truncate text-xs opacity-80">🎟️ {l(venue.perk)}</span>
              </span>
            </button>
          </div>
        ) : (
          <p dir="auto" className="whitespace-pre-wrap break-words">
            {message.textL ? l(message.textL) : message.text}
          </p>
        )}
        <p className={`mt-0.5 text-end text-[10px] ${mine ? 'text-ink-950/60' : 'text-muted'}`}>{formatClock(message.at)}</p>
      </div>
    </div>
  );
}
