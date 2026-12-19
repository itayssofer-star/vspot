import { useCallback, useState } from 'react';
import type { Profile, VideoSceneId } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { PROFILES } from '../../data/profiles';
import { Avatar } from '../../components/Avatar';
import { Spotlight } from './Spotlight';
import { OffHoursLock } from '../discover/OffHoursLock';
import { ScenePicker } from './ScenePicker';
import { InviteProgress } from './InviteProgress';
import { VideoDateScreen } from './VideoDateScreen';
import { LiveDateFlow } from './LiveDateFlow';
import { unlockSpeech } from './useScriptedDialogue';
import { DEMO_PROFILE_ID } from './script';
import { usePersistentState } from '../../hooks/usePersistentState';

const ONLINE = PROFILES.filter((p) => p.lastActiveMin <= 2);

type Stage = 'sending' | 'accepted' | 'call';

/** Dates tab: online users → invite → acceptance → simulated video date. */
export function DatesView() {
  const { t, l } = useI18n();
  const { evening, openChat } = useApp();
  const [scene, setScene] = usePersistentState<VideoSceneId>('dateScene', 'cafe');
  const [selected, setSelected] = useState<Profile | null>(null);
  const [target, setTarget] = useState<Profile | null>(null);
  const [stage, setStage] = useState<Stage>('sending');
  /** Person being called in the live video date (ringing → call → confirmation). */
  const [calling, setCalling] = useState<Profile | null>(null);

  const invite = (p: Profile) => {
    setSelected(p);
    setTarget(p);
    setStage('sending');
  };
  const reset = () => setTarget(null);
  const onAccepted = useCallback(() => setStage('accepted'), []);

  if (calling) {
    return (
      <LiveDateFlow
        key={calling.id}
        profile={calling}
        onClose={() => setCalling(null)}
        onMessage={() => {
          const id = calling.id;
          setCalling(null);
          openChat(id);
        }}
      />
    );
  }

  return (
    <div className="relative min-h-full">
      <div className={`space-y-4 p-4 ${evening.isActive ? '' : 'pointer-events-none select-none'}`} aria-hidden={!evening.isActive}>
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">🎥 {t('datesTitle')}</h1>
            <p className="text-sm text-muted">{t('datesSub')}</p>
          </div>
          <button
            onClick={() => invite(ONLINE.find((p) => p.id === DEMO_PROFILE_ID) ?? ONLINE[0])}
            className="shrink-0 rounded-full border border-[rgb(var(--c-line)/0.27)] bg-[rgb(var(--c-surface)/0.8)] px-3 py-1.5 text-xs font-bold text-gold"
          >
            ⚡ {t('quickDemo')}
          </button>
        </header>

        {/* Central spotlight: the selected person joins the center */}
        <Spotlight profile={selected} />

        {/* Compact online avatars */}
        <section className="glass-card rounded-2xl px-3 pb-2 pt-3">
          <h2 className="mb-2 flex items-center gap-2 px-1 text-xs font-semibold text-ivory-soft">
            <span className="relative flex size-2">
              <span className="absolute inset-0 rounded-full bg-gold animate-ping-slow" />
              <span className="relative size-2 rounded-full bg-gold" />
            </span>
            {t('onlineNow')} ({ONLINE.length})
          </h2>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 pt-1">
            {ONLINE.map((p) => {
              const isSel = selected?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    // Tap an online person: ring them straight into a live video date
                    setSelected(p);
                    setCalling(p);
                  }}
                  aria-pressed={isSel}
                  className={`group flex w-14 shrink-0 flex-col items-center gap-1 transition ${
                    selected && !isSel ? 'opacity-55 hover:opacity-100' : ''
                  }`}
                >
                  <span
                    className={`relative rounded-full p-[2px] transition ${isSel ? 'neon-gradient -translate-y-1 shadow-[0_0_16px_rgb(var(--c-pink)/0.6)]' : 'bg-transparent group-hover:bg-[rgb(var(--c-line)/0.24)]'}`}
                  >
                    <span className="block rounded-full bg-ink-900 p-[2px]">
                      <Avatar profile={p} size="sm" />
                    </span>
                    {isSel && (
                      <span className="absolute -end-1 -top-1 grid size-4 place-items-center rounded-full border border-[#D4AF6A]/70 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-[9px] font-black text-ivory ring-2 ring-ink-800 animate-pop">
                        ✓
                      </span>
                    )}
                  </span>
                  <span className={`w-full truncate text-center text-[11px] ${isSel ? 'font-bold text-ivory' : 'text-muted'}`}>{l(p.name)}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 9 compact background tiles */}
        <section>
          <h2 className="mb-2 text-xs font-semibold text-ivory-soft">{t('dateBackground')}</h2>
          <ScenePicker value={scene} onChange={setScene} />
        </section>

        <button
          disabled={!selected}
          onClick={() => selected && invite(selected)}
          className="w-full rounded-2xl btn-neon py-3.5 font-bold"
        >
          💌 {t('sendDateInvite')}
          {selected && <span className="font-normal opacity-90"> · {l(selected.name)}</span>}
        </button>
      </div>

      {!evening.isActive && <OffHoursLock />}

      {target && stage !== 'call' && (
        <InviteProgress
          profile={target}
          stage={stage}
          scene={scene}
          onSceneChange={setScene}
          onAccepted={onAccepted}
          onStart={() => {
            unlockSpeech(); // inside the click, so the browser allows audio
            setStage('call');
          }}
          onCancel={reset}
        />
      )}

      {target && stage === 'call' && (
        <VideoDateScreen
          profile={target}
          scene={scene}
          onSceneChange={setScene}
          onClose={reset}
          onContinueToMessages={() => {
            const id = target.id;
            reset();
            openChat(id);
          }}
        />
      )}
    </div>
  );
}
