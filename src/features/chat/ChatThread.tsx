import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { UNLOCK_MUTUAL, unlockOf, useApp } from '../../state/AppContext';
import type { CallKind } from '../../types';
import { Avatar } from '../../components/Avatar';
import { profileById } from '../../data/profiles';
import { spotById } from '../../data/spots';
import { ICEBREAKERS } from '../../data/chat';
import { MessageBubble } from './MessageBubble';
import { PhoneIcon, VideoIcon } from '../../components/CallIcons';
import { PerkSuggestSheet } from './PerkSuggestSheet';

export function ChatThread({ profileId }: { profileId: string }) {
  const { t, l, dir } = useI18n();
  const { conversations, typing, sendMessage, closeChat, evening, requestCall, setTab } = useApp();
  const [draft, setDraft] = useState('');
  const [suggestOpen, setSuggestOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const profile = profileById(profileId);
  const conv = conversations[profileId];
  const messages = conv?.messages ?? [];
  const isTyping = typing[profileId];
  // Text chat is open 24/7
  const canSend = true;
  // Gate: 8 mutual messages OR one finished icebreaker game → voice call (anytime) + tonight's venue discount (18:00–00:00)
  const gate = unlockOf(conv);
  const unlocked = gate.unlocked;
  const discountLive = unlocked && evening.isActive;
  const openRequest = messages.some((m) => m.call && m.call.status !== 'done');
  // Celebrate the moment the gate opens during this chat
  const [justUnlocked, setJustUnlocked] = useState(false);
  const wasUnlocked = useRef(unlocked);
  useEffect(() => {
    if (!wasUnlocked.current && unlocked) {
      setJustUnlocked(true);
      const id = setTimeout(() => setJustUnlocked(false), 4500);
      wasUnlocked.current = true;
      return () => clearTimeout(id);
    }
    wasUnlocked.current = unlocked;
  }, [unlocked]);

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
        <Avatar profile={profile} size="sm" status />
        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-tight">
            {l(profile.name)}, {profile.age}
          </p>
          <p className="truncate text-xs text-muted">
            {isTyping ? <span className="text-pink">{t('typing')}</span> : <>{spot?.emoji} {spot && l(spot.name)}</>}
          </p>
        </div>
        {/* Call squares: muted & locked until 8 mutual messages or one finished game, then warm gold */}
        <div className="flex shrink-0 gap-2">
          {(['voice', 'video'] as const).map((kind) => (
            <CallSquare
              key={kind}
              kind={kind}
              unlocked={unlocked}
              disabled={!unlocked || openRequest}
              title={!unlocked ? t('callLockedHint', { name: l(profile.name) }) : openRequest ? t('callPendingHint') : t(kind === 'voice' ? 'voiceCall' : 'videoCall')}
              onClick={() => requestCall(profileId, kind)}
            />
          ))}
        </div>
      </div>

      {/* Gold progress toward voice call + tonight's venue discount */}
      {!unlocked ? (
        <div className="border-b border-[#D4AF6A]/20 bg-[linear-gradient(180deg,rgba(58,36,16,0.55),rgba(20,13,9,0.55))] px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <span
                className="block h-full rounded-full bg-[linear-gradient(90deg,#7A4E24,#D4AF6A,#F3DCA6)] shadow-[0_0_8px_rgba(212,175,106,0.6)] transition-[width] duration-700"
                style={{ width: `${(gate.mutual / UNLOCK_MUTUAL) * 100}%` }}
              />
            </span>
            <span className="shrink-0 text-[11px] font-bold tabular-nums text-[#E5C17B]" dir="ltr">
              {gate.mutual}/{UNLOCK_MUTUAL}
            </span>
          </div>
          <p className="mt-1 text-[11.5px] leading-snug text-[#D9CBB0]">
            🔒 {t('unlockProgress', { n: gate.left })}{' '}
            <button onClick={() => setTab('games')} className="font-semibold text-[#E5C17B] underline decoration-[#D4AF6A]/50 underline-offset-2">
              🎲 {t('playGameLink')}
            </button>
          </p>
        </div>
      ) : discountLive ? (
        <div className="flex items-center gap-2 border-b border-[#D4AF6A]/30 bg-[linear-gradient(90deg,rgba(58,36,16,0.7),rgba(122,78,36,0.45),rgba(58,36,16,0.7))] px-4 py-2">
          <p className="min-w-0 flex-1 text-[12px] font-semibold leading-snug text-[#F6EBD3]">
            <TicketIcon className="me-1 inline size-4 -translate-y-px text-[#E5C17B]" />
            {justUnlocked ? `${t('callsUnlocked')} · ` : ''}{t('discountLive')}
          </p>
          <button
            onClick={() => setSuggestOpen(true)}
            className="shrink-0 rounded-full border border-[#F3DCA6]/70 bg-[linear-gradient(180deg,#F0D49A,#D4AF6A_45%,#9C6B32)] px-3 py-1 text-[11.5px] font-bold text-[#1C1108] shadow-[0_0_12px_-3px_rgba(212,175,106,0.8)] active:scale-95"
          >
            {t('pickDiscountPlace')}
          </button>
        </div>
      ) : (
        <div className="border-b border-[#D4AF6A]/25 bg-[#3A2410]/45 px-4 py-1.5 text-center text-[11.5px] font-medium leading-snug text-[#F0DDB4]">
          <PhoneIcon className="me-1 inline size-3.5 -translate-y-px text-[#E5C17B]" />
          {t('unlockedDaytime')}
        </div>
      )}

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
          <MessageBubble key={m.id} message={m} profileId={profileId} />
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
            {discountLive && (
              <button
                onClick={() => setSuggestOpen(true)}
                className="mb-2 rounded-full bg-gold/10 px-3 py-1 text-xs font-medium text-gold ring-1 ring-gold/30"
              >
                🎟️ {t('suggestPerk')}
              </button>
            )}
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
        ) : null}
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

function CallSquare({ kind, unlocked, disabled, title, onClick }: { kind: CallKind; unlocked: boolean; disabled: boolean; title: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      className={`relative grid size-9 place-items-center rounded-xl border transition-[background,border-color,color,box-shadow] duration-700 ${
        unlocked
          ? 'border-[#D4AF6A]/80 bg-[linear-gradient(180deg,#8A5A2B,#3A2410)] text-[#F6E3B8] shadow-[0_0_14px_-3px_rgba(212,175,106,0.7)] enabled:active:scale-95 disabled:opacity-60'
          : 'cursor-not-allowed border-white/15 bg-white/[0.05] text-white/40'
      }`}
    >
      {kind === 'voice' ? <PhoneIcon /> : <VideoIcon />}
      {!unlocked && <span className="absolute -bottom-1 -end-1 text-[9px]">🔒</span>}
    </button>
  );
}

function TicketIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path d="M3.25 7.5a1.75 1.75 0 0 1 1.75-1.75h14a1.75 1.75 0 0 1 1.75 1.75v2a2.5 2.5 0 0 0 0 5v2a1.75 1.75 0 0 1-1.75 1.75H5a1.75 1.75 0 0 1-1.75-1.75v-2a2.5 2.5 0 0 0 0-5Z" />
      <path d="m8.9 9.6 3.1 5.4 3.1-5.4" />
    </svg>
  );
}
