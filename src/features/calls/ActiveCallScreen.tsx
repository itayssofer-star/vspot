import { useEffect, useRef, useState } from 'react';
import type { Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { profileById } from '../../data/profiles';
import { LiveDateFlow, CONNECT_MS, RING_MS } from '../dates/LiveDateFlow';
import { SafeImg } from '../../components/SafeImg';
import { avatarGradient } from '../../components/Avatar';
import { LogoIcon } from '../../components/Logo';

/** Renders the approved call that is in progress: video → the existing live video date; voice → a voice call. */
export function ActiveCallScreen() {
  const { activeCall, finishCall, openChat } = useApp();
  const startedAt = useRef(Date.now());
  useEffect(() => {
    startedAt.current = Date.now();
  }, [activeCall]);

  const profile = activeCall ? profileById(activeCall.profileId) : undefined;
  if (!activeCall || !profile) return null;

  if (activeCall.kind === 'video') {
    // Talk time = time on screen minus ringing + "connecting"
    const talked = () => Math.max(0, (Date.now() - startedAt.current - RING_MS - CONNECT_MS) / 1000);
    return (
      <div className="fixed inset-0 z-50 mx-auto max-w-md overflow-y-auto bg-ink-950">
        <LiveDateFlow
          key={activeCall.messageId}
          profile={profile}
          onClose={() => finishCall(talked())}
          onMessage={() => {
            finishCall(talked());
            openChat(profile.id);
          }}
        />
      </div>
    );
  }
  return <VoiceCall key={activeCall.messageId} profile={profile} onEnd={finishCall} />;
}

const RING_VOICE_MS = 2600;

function VoiceCall({ profile, onEnd }: { profile: Profile; onEnd: (durationSec: number) => void }) {
  const { t, l, dir } = useI18n();
  const [connected, setConnected] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setConnected(true), RING_VOICE_MS);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!connected) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [connected]);

  const mmss = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <div
      dir={dir}
      style={{ background: 'radial-gradient(ellipse 80% 55% at 50% 30%, rgba(122,78,36,0.45), transparent 70%), #06040A' }}
      className="fixed inset-0 z-50 mx-auto flex max-w-md flex-col items-center px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-16 animate-fade-in"
    >
      <LogoIcon size={34} />
      <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#D4AF6A]">{t('voiceCall')}</p>

      <div className="relative mt-14 grid place-items-center">
        {!connected && (
          <>
            <span className="absolute size-44 rounded-full border border-[#D4AF6A]/40 animate-ping-slow" />
            <span className="absolute size-52 rounded-full border border-[#D4AF6A]/20 animate-ping-slow [animation-delay:0.6s]" />
          </>
        )}
        <span className="relative block size-36 overflow-hidden rounded-full bg-[linear-gradient(145deg,#F4E6CB,#D4AF6A_45%,#7A4E24)] p-[3px] shadow-[0_0_40px_-8px_rgba(212,175,106,0.8)]">
          <SafeImg
            src={profile.photo ?? ''}
            alt=""
            className="size-full rounded-full object-cover"
            fallback={
              <span className="grid size-full place-items-center rounded-full text-5xl font-bold text-ivory" style={{ background: avatarGradient(profile.hue) }}>
                {l(profile.name).charAt(0)}
              </span>
            }
          />
        </span>
      </div>

      <h2 className="mt-8 text-[28px] font-bold text-white">{l(profile.name)}</h2>
      <p className="mt-1 text-[16px] tabular-nums text-[#F0DDB4]" dir="ltr">
        {connected ? mmss : t('callConnecting')}
      </p>

      <div className="mt-auto flex w-full items-center justify-center gap-10">
        <button
          onClick={() => setMuted((m) => !m)}
          aria-pressed={muted}
          className="flex flex-col items-center gap-2 text-[12px] text-ivory-soft"
        >
          <span className={`grid size-16 place-items-center rounded-full border transition ${muted ? 'border-white bg-white text-ink-950' : 'border-white/20 bg-white/[0.07] text-white'}`}>
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" aria-hidden>
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
              {muted && <path d="M4 4l16 16" />}
            </svg>
          </span>
          {muted ? t('callUnmute') : t('callMute')}
        </button>
        <button onClick={() => onEnd(seconds)} className="flex flex-col items-center gap-2 text-[12px] font-semibold text-[#F0DDB4]">
          <span className="grid size-16 place-items-center rounded-full border border-[#D4AF6A]/80 bg-[linear-gradient(180deg,#D4AF6A,#9C6B32)] text-[#1A0F06] shadow-[0_0_22px_-4px_rgba(212,175,106,0.8)] active:scale-95">
            <svg viewBox="0 0 24 24" className="size-7 rotate-[135deg]" fill="currentColor" aria-hidden>
              <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" />
            </svg>
          </span>
          {t('callEnd')}
        </button>
      </div>
    </div>
  );
}
