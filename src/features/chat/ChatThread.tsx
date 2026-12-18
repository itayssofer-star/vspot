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
      <div className="flex items-center gap-3 border-b border-[rgb(var(--c-line)/0.21)] bg-[rgb(var(--c-surface)/0.92)] px-3 py-2.5">
        <button onClick={closeChat} className="grid size-9 place-items-center rounded-full hover:bg-ivory/10" aria-label={t('back')}>
          <svg viewBox="0 0 24 24" className={`size-5 ${dir === 'rtl' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <Avatar profile={profile} size="sm" online={profile.lastActiveMin === 0} />
        <div className="min-w-0">
          <p className="font-semibold leading-tight">
            {l(profile.name)}, {profile.age}
          </p>
          <p className="truncate text-xs text-muted">
            {isTyping ? <span className="text-pink">{t('typing')}</span> : <>{spot?.emoji} {spot && l(spot.name)}</>}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
        {messages.length === 0 && (
          <div className="py-6 text-center">
            <p className="text-sm text-muted">{t('startConvo', { spot: spot ? l(spot.name) : '' })}</p>
            {canSend && (
              <div className="mt-4 flex flex-col gap-2">
                {ICEBREAKERS.map((ib, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(profileId, { textL: ib })}
                    className="rounded-xl bg-ivory/5 px-3 py-2 text-sm ring-1 ring-ivory/10 hover:bg-ivory/10"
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
            <div className="flex gap-1 rounded-2xl rounded-es-sm bg-ink-700 px-4 py-3">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <div className="border-t border-[rgb(var(--c-line)/0.21)] bg-[rgb(var(--c-surface)/0.92)] p-3">
        {canSend ? (
          <>
            <button
              onClick={() => setSuggestOpen(true)}
              className="mb-2 rounded-full bg-gold/10 px-3 py-1 text-xs font-medium text-gold ring-1 ring-gold/30"
            >
              🎟️ {t('suggestPerk')}
            </button>
            <form onSubmit={submit} className="flex gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t('typeMessage')}
                dir="auto"
                className="min-w-0 flex-1 rounded-full glass-card px-4 py-2.5 text-sm outline-none placeholder:text-muted-dim focus:border-pink focus:ring-2 focus:ring-pink/60"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="rounded-full btn-neon px-4 text-sm font-bold text-ivory disabled:opacity-40"
              >
                {t('send')}
              </button>
            </form>
          </>
        ) : (
          <p className="rounded-xl bg-ivory/5 px-3 py-3 text-center text-xs text-muted">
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
