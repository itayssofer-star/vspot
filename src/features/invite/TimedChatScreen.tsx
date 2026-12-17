import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { useDateFlow, TIMED_CHAT_MS } from '../../state/DateFlowContext';
import { useCountdown, formatMmSs } from '../../hooks/useCountdown';
import { profileById } from '../../data/profiles';
import { dateTypeById } from '../../data/dateTypes';
import { Avatar } from '../../components/Avatar';
import { MessageBubble } from '../chat/MessageBubble';
import { DecisionPrompt } from './DecisionPrompt';
import { ItsADate } from './ItsADate';

/** 1:1 chat opened after an accepted invite, limited to 15 minutes. */
export function TimedChatScreen() {
  const { t, l, dir } = useI18n();
  const { conversations, typing, sendMessage, markRead } = useApp();
  const { timedChat, closeTimedChat, endTimerNow, markTimeUp } = useDateFlow();
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const remaining = useCountdown(timedChat?.phase === 'chatting' ? timedChat.endsAt : null);
  const profileId = timedChat?.profileId ?? '';
  const messages = conversations[profileId]?.messages ?? [];
  const isTyping = typing[profileId];

  // Timer reached zero → move to the decision step.
  useEffect(() => {
    if (timedChat?.phase === 'chatting' && remaining === 0) markTimeUp();
  }, [remaining, timedChat?.phase, markTimeUp]);

  useEffect(() => {
    markRead(profileId);
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isTyping, profileId, markRead]);

  const profile = profileById(profileId);
  if (!timedChat || !profile) return null;

  const dt = dateTypeById(timedChat.dateType);
  const chatting = timedChat.phase === 'chatting';
  const canType = chatting || timedChat.phase === 'continued';
  const lastMinute = chatting && remaining <= 60_000;
  const progress = chatting ? remaining / TIMED_CHAT_MS : 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !canType) return;
    sendMessage(profileId, { text });
    setDraft('');
  };

  return (
    <div className="fixed inset-0 z-40 mx-auto flex max-w-md flex-col bg-night-900 animate-fade-in">
      {/* Header */}
      <div className="border-b border-[rgba(148,118,255,0.35)] bg-[rgba(18,22,46,0.92)] px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex items-center gap-3">
          <button onClick={closeTimedChat} className="grid size-9 place-items-center rounded-full hover:bg-white/10" aria-label={t('leave')}>
            <svg viewBox="0 0 24 24" className={`size-5 ${dir === 'rtl' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <Avatar profile={profile} size="sm" online />
          <div className="min-w-0 flex-1">
            <p className="font-semibold leading-tight">{l(profile.name)}</p>
            <p className="truncate text-xs text-slate-400">
              {isTyping ? <span className="text-glow-pink">{t('typing')}</span> : <>{dt.emoji} {l(dt.name)}</>}
            </p>
          </div>

          {/* Countdown */}
          <div
            className={`flex flex-col items-center rounded-2xl px-3 py-1 ring-1 ${
              chatting
                ? lastMinute
                  ? 'bg-rose-500/15 text-rose-300 ring-rose-500/50 animate-pulse'
                  : 'bg-glow-gold/10 text-glow-gold ring-glow-gold/40'
                : 'bg-white/5 text-slate-400 ring-white/10'
            }`}
          >
            <span className="font-mono text-xl font-bold tabular-nums leading-tight" dir="ltr">
              {chatting ? formatMmSs(remaining) : timedChat.phase === 'continued' ? '∞' : '00:00'}
            </span>
            <span className="text-[10px]">{timedChat.phase === 'continued' ? t('noLimit') : `⏱ ${t('timeLeft')}`}</span>
          </div>
        </div>

        {chatting && (
          <div className="mt-3 flex items-center gap-2">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full transition-[width] duration-300 ${lastMinute ? 'bg-rose-400' : 'bg-linear-to-r from-glow-gold to-glow-pink'}`}
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <button
              onClick={endTimerNow}
              className="shrink-0 rounded-full border border-dashed border-glow-violet/60 px-2.5 py-1 text-[11px] font-semibold text-glow-violet"
            >
              ⏩ {t('simulateEnd')}
            </button>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
        <p className="mx-auto w-fit rounded-full bg-white/5 px-3 py-1 text-center text-[11px] text-slate-400">
          ⏱ {t('timedChat')} · {dt.emoji} {l(dt.short)}
        </p>
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        {isTyping && (
          <div className="flex">
            <div className="flex gap-1 rounded-2xl rounded-es-sm bg-night-700 px-4 py-3">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
        {timedChat.phase === 'decision' && (
          <p className="py-2 text-center text-xs text-slate-400">⌛ {t('waitingDecision')}</p>
        )}
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <form onSubmit={submit} className="flex gap-2 border-t border-white/5 bg-night-900 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={!canType}
          placeholder={canType ? t('typeMessage') : t('timeUp')}
          dir="auto"
          className="min-w-0 flex-1 rounded-full glass-card px-4 py-2.5 text-sm outline-none placeholder:text-slate-500 focus:border-glow-pink focus:ring-2 focus:ring-glow-pink/60 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!canType || !draft.trim()}
          className="rounded-full btn-neon px-4 text-sm font-bold text-white disabled:opacity-40"
        >
          {t('send')}
        </button>
      </form>

      {timedChat.phase === 'decision' && <DecisionPrompt />}
      {timedChat.phase === 'date' && <ItsADate />}
    </div>
  );
}
