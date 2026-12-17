import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { START_LABEL } from '../../hooks/useEveningStatus';
import { Avatar } from '../../components/Avatar';
import { profileById } from '../../data/profiles';
import { spotById } from '../../data/spots';
import { ICEBREAKERS } from '../../data/chat';
import { MessageBubble } from './MessageBubble';
import { PerkSuggestSheet } from './PerkSuggestSheet';

export function ChatThread({ profileId }: { profileId: string }) {
  const { t, l, dir } = useI18n();
  const { conversations, typing, sendMessage, closeChat, evening } = useApp();
  const [draft, setDraft] = useState('');
  const [suggestOpen, setSuggestOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const profile = profileById(profileId);
  const conv = conversations[profileId];
  const messages = conv?.messages ?? [];
  const isTyping = typing[profileId];
  const canSend = evening.isActive;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isTyping]);

  if (!profile) return null;
  const spot = spotById(profile.spotId);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !canSend) return;
    sendMessage(profileId, { text });
    setDraft('');
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-[rgba(148,118,255,0.35)] bg-[rgba(18,22,46,0.92)] px-3 py-2.5">
        <button onClick={closeChat} className="grid size-9 place-items-center rounded-full hover:bg-white/10" aria-label={t('back')}>
          <svg viewBox="0 0 24 24" className={`size-5 ${dir === 'rtl' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <Avatar profile={profile} size="sm" online={profile.lastActiveMin === 0} />
        <div className="min-w-0">
          <p className="font-semibold leading-tight">
            {l(profile.name)}, {profile.age}
          </p>
          <p className="truncate text-xs text-slate-400">
            {isTyping ? <span className="text-glow-pink">{t('typing')}</span> : <>{spot?.emoji} {spot && l(spot.name)}</>}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
        {messages.length === 0 && (
          <div className="py-6 text-center">
            <p className="text-sm text-slate-400">{t('startConvo', { spot: spot ? l(spot.name) : '' })}</p>
            {canSend && (
              <div className="mt-4 flex flex-col gap-2">
                {ICEBREAKERS.map((ib, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(profileId, { textL: ib })}
                    className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10 hover:bg-white/10"
                  >
                    {l(ib)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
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
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <div className="border-t border-[rgba(148,118,255,0.35)] bg-[rgba(18,22,46,0.92)] p-3">
        {canSend ? (
          <>
            <button
              onClick={() => setSuggestOpen(true)}
              className="mb-2 rounded-full bg-glow-gold/10 px-3 py-1 text-xs font-medium text-glow-gold ring-1 ring-glow-gold/30"
            >
              🎟️ {t('suggestPerk')}
            </button>
            <form onSubmit={submit} className="flex gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t('typeMessage')}
                dir="auto"
                className="min-w-0 flex-1 rounded-full glass-card px-4 py-2.5 text-sm outline-none placeholder:text-slate-500 focus:border-glow-pink focus:ring-2 focus:ring-glow-pink/60"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="rounded-full btn-neon px-4 text-sm font-bold text-white disabled:opacity-40"
              >
                {t('send')}
              </button>
            </form>
          </>
        ) : (
          <p className="rounded-xl bg-white/5 px-3 py-3 text-center text-xs text-slate-400">
            🔒 {t('chatLocked', { start: START_LABEL })}
          </p>
        )}
      </div>

      <PerkSuggestSheet
        open={suggestOpen}
        nearSpotId={profile.spotId}
        onClose={() => setSuggestOpen(false)}
        onPick={(venueId) => {
          sendMessage(profileId, { venueId });
          setSuggestOpen(false);
        }}
      />
    </div>
  );
}
