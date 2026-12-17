import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { Avatar } from '../../components/Avatar';
import { profileById } from '../../data/profiles';
import { spotById } from '../../data/spots';
import { venueById } from '../../data/venues';
import { formatClock } from '../../utils/format';
import type { Message } from '../../types';

export function ChatList() {
  const { t, l } = useI18n();
  const { conversations, openChat, typing, setTab } = useApp();

  const preview = (m: Message | undefined) => {
    if (!m) return '';
    if (m.venueId) {
      const v = venueById(m.venueId);
      return `${v?.emoji ?? '🎟️'} ${v ? l(v.name) : ''}`;
    }
    return m.textL ? l(m.textL) : (m.text ?? '');
  };

  const list = Object.values(conversations).sort(
    (a, b) => (b.messages.at(-1)?.at ?? 0) - (a.messages.at(-1)?.at ?? 0),
  );

  return (
    <div className="p-4">
      <h1 className="mb-3 text-xl font-bold">{t('messages')}</h1>
      {list.length === 0 ? (
        <div className="rounded-2xl glass-card p-6 text-center">
          <p className="text-sm text-slate-400">{t('noChats')}</p>
          <button onClick={() => setTab('discover')} className="mt-4 rounded-xl btn-neon px-4 py-2 text-sm font-bold">
            {t('findPeople')}
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-white/5 overflow-hidden rounded-2xl glass-card">
          {list.map((c) => {
            const p = profileById(c.profileId);
            if (!p) return null;
            const last = c.messages.at(-1);
            const spot = spotById(p.spotId);
            return (
              <li key={c.profileId}>
                <button onClick={() => openChat(p.id)} className="flex w-full items-center gap-3 p-3 text-start hover:bg-white/5">
                  <Avatar profile={p} online={p.lastActiveMin === 0} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold">{l(p.name)}</span>
                      {last && <span className="text-[11px] text-slate-500">{formatClock(last.at)}</span>}
                    </div>
                    <p className={`truncate text-sm ${c.unread ? 'font-medium text-white' : 'text-slate-400'}`}>
                      {typing[p.id] ? (
                        <span className="text-glow-pink">{t('typing')}</span>
                      ) : last ? (
                        <>
                          {last.from === 'me' && <span className="text-slate-500">{t('you')}: </span>}
                          {preview(last)}
                        </>
                      ) : (
                        <span className="text-slate-500">
                          {spot?.emoji} {spot && l(spot.name)}
                        </span>
                      )}
                    </p>
                  </div>
                  {c.unread > 0 && (
                    <span className="grid size-5 place-items-center rounded-full bg-glow-pink text-[10px] font-bold text-night-950">
                      {c.unread}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
