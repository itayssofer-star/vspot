import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { Avatar } from '../../components/Avatar';
import { ScrollRow } from '../../components/ScrollRow';
import { LogoIcon } from '../../components/Logo';
import { gameById } from '../../data/games';
import { GameInviteSheet } from '../games/GamesView';
import { profileById } from '../../data/profiles';
import { spotById } from '../../data/spots';
import { venueById } from '../../data/venues';
import { formatClock } from '../../utils/format';
import type { Message } from '../../types';

/** Who appears in the "Active Matches" row, in order. */
const ACTIVE_MATCHES = ['noa', 'shir', 'talia', 'roy', 'danielle'];

/** Current time, refreshed every `ms` so the "12m left" pills count down. */
function useNow(ms: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

function TimerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 9.5v4l2.5 2M9.5 2.5h5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Messages tab: active-matches strip + glass conversation cards with live-night countdown pills. */
export function ChatList() {
  const { t, l, dir } = useI18n();
  const { conversations, openChat, typing, setTab, prevTab, openGameInvites } = useApp();
  const [inviteSheet, setInviteSheet] = useState<{ profileId: string; messageId: string } | null>(null);
  const now = useNow(15_000);

  const preview = (m: Message | undefined) => {
    if (!m) return '';
    if (m.game) return `${gameById(m.game.gameId).emoji} ${t('gameInviteTitle')} · ${l(gameById(m.game.gameId).title)}`;
    if (m.call) return `📞 ${t(m.call.kind === 'voice' ? 'callReqTitle_voice' : 'callReqTitle_video')}`;
    if (m.venueId) {
      const v = venueById(m.venueId);
      return `${v?.emoji ?? '🎟️'} ${v ? l(v.name) : ''}`;
    }
    return m.textL ? l(m.textL) : (m.text ?? '');
  };

  const list = Object.values(conversations).sort(
    (a, b) => (b.messages.at(-1)?.at ?? 0) - (a.messages.at(-1)?.at ?? 0),
  );
  const unreadChats = list.filter((c) => c.unread > 0).length;
  const matches = ACTIVE_MATCHES.map(profileById).filter((p) => !!p);

  return (
    <div className="pb-6">
      {/* Active matches */}
      <section className="pt-2">
        <div className="flex items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Back: mini V emblem with a small arrow on its outer edge → previous screen */}
            <button
              onClick={() => setTab(prevTab)}
              aria-label={t('back')}
              title={t('back')}
              className="relative grid size-10 shrink-0 place-items-center rounded-full border border-[#D4AF6A]/55 bg-[radial-gradient(circle_at_50%_35%,rgba(122,78,36,0.45),rgba(6,4,10,0.9))] shadow-[0_0_14px_-4px_rgba(212,175,106,0.6)] transition hover:border-[#D4AF6A] active:scale-95"
            >
              <LogoIcon size={26} animated={false} />
              <span
                aria-hidden
                className={`absolute top-1/2 grid size-[18px] -translate-y-1/2 place-items-center rounded-full border border-[#D4AF6A]/70 bg-[#06040A] text-white ${dir === 'rtl' ? '-right-2' : '-left-2'}`}
              >
                <svg viewBox="0 0 24 24" className={`size-3 ${dir === 'rtl' ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 5 7 7-7 7" />
                </svg>
              </span>
            </button>
            <h2 className="truncate text-xl font-bold text-white">{t('activeMatches')}</h2>
          </div>
          <span className="text-sm text-muted">{t('onlineNow')}</span>
        </div>
        <ScrollRow outerClassName="mt-2.5" className="gap-1.5 px-3.5 pb-1 pt-1" arrowTop={28}>
          {matches.map((p) => (
            <li key={p.id} className="shrink-0">
              <button onClick={() => openChat(p.id)} className="flex w-[52px] flex-col items-center gap-1 p-0.5">
                <Avatar profile={p} size="compact" glow status />
                <span className="w-full truncate text-center text-xs font-medium text-ivory-dim">{l(p.name)}</span>
              </button>
            </li>
          ))}
        </ScrollRow>
      </section>

      {/* Conversations */}
      <section className="px-4 pt-4">
        <h1 className="flex items-center gap-2.5 text-xl font-bold text-white">
          {t('messages')}
          {unreadChats > 0 && (
            <span className="grid h-6 min-w-6 place-items-center rounded-full border border-pink/60 bg-pink/15 px-1.5 text-xs font-bold text-white shadow-[0_0_10px_rgb(var(--c-pink)/0.45)]">
              {unreadChats}
            </span>
          )}
        </h1>

        {list.length === 0 ? (
          <div className="mt-3 rounded-2xl glass-card p-6 text-center">
            <p className="text-sm text-muted">{t('noChats')}</p>
            <button onClick={() => setTab('online')} className="mt-4 rounded-xl btn-neon px-4 py-2 text-sm font-bold">
              {t('findPeople')}
            </button>
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {list.map((c) => {
              const p = profileById(c.profileId);
              if (!p) return null;
              const last = c.messages.at(-1);
              const spot = spotById(p.spotId);
              const minsLeft = c.expiresAt ? Math.ceil((c.expiresAt - now) / 60_000) : 0;
              return (
                <li key={c.profileId}>
                  <button
                    onClick={() => openChat(p.id)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-white/[0.07] bg-[rgb(var(--c-surface)/0.6)] p-3.5 text-start shadow-[0_10px_30px_-20px_rgb(var(--c-pink)/0.6)] backdrop-blur-xl transition hover:border-pink/30 active:scale-[0.99]"
                  >
                    <span className="relative shrink-0">
                      <Avatar profile={p} size="ml" status />
                      {/* Game invite "chip" (like a poker chip / gift): tap to open the invite */}
                      {openGameInvites[p.id] && (
                        <span
                          role="button"
                          tabIndex={0}
                          aria-label={t('gameInviteTitle')}
                          onClick={(e) => {
                            e.stopPropagation();
                            setInviteSheet({ profileId: p.id, messageId: openGameInvites[p.id].messageId });
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.stopPropagation();
                              setInviteSheet({ profileId: p.id, messageId: openGameInvites[p.id].messageId });
                            }
                          }}
                          className="absolute -start-1.5 -top-1.5 grid size-7 place-items-center rounded-full border-2 border-dashed border-[#F6E3B8] bg-[radial-gradient(circle,#B7762F,#7A4E24)] text-[13px] shadow-[0_0_12px_rgba(212,175,106,0.8)] animate-pop"
                        >
                          {gameById(openGameInvites[p.id].gameId).emoji}
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-base font-bold text-white">{l(p.name)}</span>
                        <span className="ms-auto flex shrink-0 items-center gap-2">
                          {minsLeft > 0 && (
                            <span className="flex items-center gap-1 rounded-full border border-pink/70 bg-pink/10 px-2 py-0.5 text-[11px] font-semibold text-[#E5C17B] shadow-[0_0_10px_rgb(var(--c-pink)/0.45)]">
                              <TimerIcon />
                              {t('minLeft', { m: minsLeft })}
                            </span>
                          )}
                          {last && <span className="text-xs tabular-nums text-muted">{formatClock(last.at)}</span>}
                        </span>
                      </div>
                      <div className="mt-1 flex items-end gap-2">
                        <p className={`line-clamp-2 flex-1 text-sm leading-snug ${c.unread ? 'text-ivory' : 'text-ivory-soft'}`}>
                          {typing[p.id] ? (
                            <span className="text-pink">{t('typing')}</span>
                          ) : last ? (
                            <>
                              {last.from === 'me' && <span className="text-muted-dim">{t('you')}: </span>}
                              {preview(last)}
                            </>
                          ) : (
                            <span className="text-muted-dim">
                              {spot?.emoji} {spot && l(spot.name)}
                            </span>
                          )}
                        </p>
                        {c.unread > 0 && (
                          <span className="grid size-5 shrink-0 place-items-center rounded-full border border-[#D4AF6A]/70 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-[10px] font-bold text-[#F6EBD3] shadow-[0_0_8px_rgb(var(--c-pink)/0.7)]">
                            {c.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      {inviteSheet && <GameInviteSheet {...inviteSheet} onClose={() => setInviteSheet(null)} />}
    </div>
  );
}
