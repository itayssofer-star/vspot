import type { Message } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { venueById } from '../../data/venues';
import { formatClock } from '../../utils/format';

export function MessageBubble({ message }: { message: Message }) {
  const { t, l } = useI18n();
  const { setTab } = useApp();
  const mine = message.from === 'me';
  const venue = message.venueId ? venueById(message.venueId) : undefined;

  return (
    <div className={`flex animate-fade-up ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
          mine
            ? 'rounded-ee-sm bg-[#f5e6ff] text-[#161029]'
            : 'rounded-es-sm bg-[rgba(15,20,42,0.88)] text-white ring-1 ring-[rgba(148,118,255,0.3)]'
        }`}
      >
        {venue ? (
          <div>
            <p>{t('perkInvite', { venue: l(venue.name), perk: l(venue.perk) })}</p>
            <button
              onClick={() => setTab('perks')}
              className={`mt-2 flex w-full items-center gap-2 rounded-xl p-2 text-start ${mine ? 'bg-[#161029]/8' : 'bg-white/8'}`}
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
        <p className={`mt-0.5 text-end text-[10px] ${mine ? 'text-[#161029]/60' : 'text-slate-400'}`}>{formatClock(message.at)}</p>
      </div>
    </div>
  );
}
