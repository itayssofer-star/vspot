import { themedHue } from '../../components/Avatar';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Profile, VideoSceneId } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useMe } from '../../state/MeContext';
import { PolishedPhoto } from '../../components/PolishedPhoto';
import { formatMmSs } from '../../hooks/useCountdown';
import { usePersistentState } from '../../hooks/usePersistentState';
import { spotById } from '../../data/spots';
import { buildScript, DEMO_ME_NAME } from './script';
import { speechSupported } from './speech';
import { useScriptedDialogue } from './useScriptedDialogue';
import { SCENES, SCENE_EMOJI, SceneBackground } from './SceneBackground';
import { FloatingFeed } from './FloatingFeed';
import { DateSummary } from './DateSummary';

interface Props {
  profile: Profile;
  scene: VideoSceneId;
  onSceneChange: (s: VideoSceneId) => void;
  onClose: () => void;
  onContinueToMessages: () => void;
}

/**
 * Scripted, simulated video date. One continuous scene fills the whole screen; both participants
 * float in it as circular video bubbles side by side, with spoken dialogue as captions below.
 */
export function VideoDateScreen({ profile, scene, onSceneChange, onClose, onContinueToMessages }: Props) {
  const { t, l, lang } = useI18n();
  const { photo, preset, name } = useMe();
  const myName = name.trim() || l(DEMO_ME_NAME);
  const themName = l(profile.name);

  const [speakerMuted, setSpeakerMuted] = usePersistentState('speakerMuted', false);
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [userEnded, setUserEnded] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [elapsed, setElapsed] = useState(0);

  const spot = spotById(profile.spotId);
  const script = useMemo(
    () => buildScript(profile, myName, spot?.name ?? { en: 'Rothschild', he: 'רוטשילד' }),
    [profile, myName, spot],
  );

  const { shown, speaking, finished } = useScriptedDialogue({
    lines: script,
    lang,
    themGender: profile.gender,
    muted: speakerMuted,
    active: !userEnded,
    epoch,
  });
  const ended = userEnded || finished;

  useEffect(() => {
    if (ended) return;
    const id = setInterval(() => setElapsed((Date.now() - startedAt) / 1000), 250);
    return () => clearInterval(id);
  }, [startedAt, ended]);

  // Stop any speech when leaving the screen.
  useEffect(() => () => (speechSupported ? window.speechSynthesis.cancel() : undefined), []);

  const toggleSpeaker = () => {
    // Muting cuts the current line; the script keeps going silently on a reading-time timer.
    if (!speakerMuted && speechSupported) window.speechSynthesis.cancel();
    setSpeakerMuted(!speakerMuted);
  };
  const cycleScene = () => onSceneChange(SCENES[(SCENES.indexOf(scene) + 1) % SCENES.length]);
  const replay = () => {
    setUserEnded(false);
    setStartedAt(Date.now());
    setElapsed(0);
    setEpoch((e) => e + 1);
  };

  const visible = script.slice(0, shown);
  const connecting = shown === 0 && !ended;
  const progress = Math.min(shown, script.length) / script.length;

  const themFace = profile.photo ? (
    <img src={profile.photo} alt="" className="size-full object-cover" />
  ) : (
    <div
      className="grid size-full place-items-center"
      style={{
        background: `radial-gradient(circle at 34% 28%, hsl(${themedHue(profile.hue)} 90% 78%) 0%, hsl(${themedHue(profile.hue)} 70% 52%) 42%, hsl(${themedHue(profile.hue, 0.12)} 65% 24%) 100%)`,
      }}
    >
      <span className="font-light text-ivory drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)]" style={{ fontSize: '44cqw' }}>
        {themName.charAt(0)}
      </span>
    </div>
  );

  const myFace = camOff ? (
    <div className="grid size-full place-items-center bg-ink-800 text-muted" style={{ fontSize: '24cqw' }}>
      📷
    </div>
  ) : photo ? (
    <PolishedPhoto src={photo} preset={preset} className="size-full" />
  ) : (
    <div className="grid size-full place-items-center bg-[linear-gradient(135deg,var(--color-pink),var(--color-gold))] font-light text-ivory" style={{ fontSize: '40cqw' }}>
      {myName.charAt(0)}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 mx-auto max-w-md overflow-hidden bg-ink-950 text-ivory animate-fade-in">
      {/* One continuous panoramic scene behind everything */}
      <SceneBackground scene={scene} variant="wide" dim={0.3} animated />
      {/* Dark readability overlay + ambient neon glows (purple / pink / cyan) */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(var(--c-base)/0.7)_0%,rgb(var(--c-base)/0.35)_25%,rgb(var(--c-base)/0.5)_55%,rgb(var(--c-base)/0.88)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_40%_at_50%_18%,rgb(var(--c-line)/0.28),transparent_70%),radial-gradient(ellipse_60%_35%_at_100%_60%,rgb(var(--c-pink)/0.16),transparent_70%),radial-gradient(ellipse_70%_40%_at_50%_92%,rgb(var(--c-line)/0.2),transparent_70%)]" />

      <div className="relative flex h-full flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-[max(0.9rem,env(safe-area-inset-top))] text-xs">
          <span className="flex items-center gap-1.5 rounded-full bg-[rgb(var(--c-surface)/0.75)] px-2.5 py-1 font-bold uppercase tracking-wide text-ivory ring-1 ring-[rgb(var(--c-line)/0.21)] backdrop-blur-md">
            <span className="size-1.5 animate-pulse rounded-full bg-pink" />
            {t('simulated')}
          </span>
          <span className="rounded-full bg-[rgb(var(--c-surface)/0.75)] px-3 py-1 font-mono text-sm font-bold tabular-nums ring-1 ring-[rgb(var(--c-line)/0.21)] backdrop-blur-md" dir="ltr">
            {formatMmSs(elapsed * 1000)}
            <span className="ms-2 text-xs font-normal text-muted">
              {Math.min(shown, script.length)}/{script.length}
            </span>
          </span>
          <button
            onClick={cycleScene}
            className="rounded-full bg-[rgb(var(--c-surface)/0.75)] px-2.5 py-1 font-semibold ring-1 ring-[rgb(var(--c-line)/0.21)] backdrop-blur-md"
          >
            {SCENE_EMOJI[scene]} {t(`scene_${scene}`)} ⟳
          </button>
        </div>

        {/* Script progress */}
        <div className="mx-4 h-[3px] overflow-hidden rounded-full bg-ivory/10">
          <div
            className="h-full bg-[linear-gradient(90deg,#FF2E93_0%,#F5C542_100%)] transition-[width] duration-500"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        {/* Other person: upper area */}
        <div className="mt-[2.5dvh] flex shrink-0 justify-center">
          <FloatingFeed name={themName} face={themFace} speaking={speaking === 'them'} ring="pink" />
        </div>

        {/* Captions between the two circles (last 2 lines).
            Theirs: dark glass + white text. Yours: soft lavender + dark text. */}
        <div className="flex min-h-0 flex-1 flex-col justify-center gap-2 overflow-hidden px-5 py-3">
          {visible.slice(-2).map((line, i, arr) => {
            const mine = line.from === 'me';
            const isLatest = i === arr.length - 1;
            return (
              <div
                key={`${epoch}-${shown - arr.length + i}`}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[15px] font-medium leading-snug shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-opacity animate-fade-up ${
                  mine
                    ? 'self-end rounded-ee-sm bg-ivory text-ink-950'
                    : 'self-start rounded-es-sm bg-[rgb(var(--c-surface)/0.88)] text-ivory ring-1 ring-[rgb(var(--c-line)/0.21)] backdrop-blur-md'
                } ${isLatest ? 'opacity-100' : 'opacity-75'}`}
              >
                <span className={`block text-[11px] font-bold ${mine ? 'text-pink-deep' : 'text-gold'}`}>
                  {mine ? myName : themName}
                  {isLatest && speaking === line.from && !speakerMuted && <span className="ms-1">🔊</span>}
                </span>
                {l(line.text)}
              </div>
            );
          })}
        </div>

        {/* You: lower area, name above the circle */}
        <div className="flex shrink-0 justify-center pb-3">
          <FloatingFeed
            name={`${myName} (${t('you')})`}
            face={myFace}
            speaking={speaking === 'me' && !micMuted}
            muted={micMuted}
            ring="cyan"
            labelAbove
          />
        </div>

        {/* Controls on a glass bar */}
        <div className="mx-3 mb-[max(0.9rem,env(safe-area-inset-bottom))] flex items-center justify-center gap-3 rounded-full bg-[rgb(var(--c-surface)/0.78)] px-3 py-2.5 ring-1 ring-[rgb(var(--c-line)/0.21)] backdrop-blur-xl">
          <ControlButton active={speakerMuted} onClick={toggleSpeaker} label={speakerMuted ? t('unmuteSpeaker') : t('muteSpeaker')}>
            {speakerMuted ? '🔈' : '🔊'}
          </ControlButton>
          <ControlButton active={micMuted} onClick={() => setMicMuted((m) => !m)} label="Mic">
            {micMuted ? '🔇' : '🎙️'}
          </ControlButton>
          <ControlButton active={camOff} onClick={() => setCamOff((c) => !c)} label="Camera">
            {camOff ? '🚫' : '📹'}
          </ControlButton>
          <ControlButton onClick={cycleScene} label={t('changeBg')}>
            🖼️
          </ControlButton>
          <button
            onClick={() => setUserEnded(true)}
            className="flex h-11 items-center gap-2 rounded-full bg-danger px-5 font-bold text-ivory shadow-lg shadow-danger/30 active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="size-5 rotate-[135deg]" fill="currentColor" aria-hidden>
              <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8Z" />
            </svg>
            {t('endCall')}
          </button>
        </div>

        {!speechSupported && <p className="pb-2 text-center text-[11px] text-muted">{t('speechUnsupported')}</p>}
      </div>

      {connecting && (
        <div className="absolute inset-0 grid place-items-center bg-[rgb(var(--c-base)/0.55)] backdrop-blur-sm">
          <p className="flex items-center gap-2 font-semibold">
            <span className="size-4 animate-spin rounded-full border-2 border-ivory/30 border-t-gold" />
            {t('connecting')}
          </p>
        </div>
      )}

      {ended && (
        <DateSummary profile={profile} seconds={elapsed} onReplay={replay} onBack={onClose} onContinue={onContinueToMessages} />
      )}
    </div>
  );
}

function ControlButton({ children, onClick, active, label }: { children: ReactNode; onClick: () => void; active?: boolean; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`grid size-11 place-items-center rounded-full text-lg transition active:scale-95 ${
        active ? 'bg-ivory text-ink-950' : 'bg-ivory/10 hover:bg-ivory/20'
      }`}
    >
      {children}
    </button>
  );
}
