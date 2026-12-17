import { useEffect } from 'react';
import type { Profile, VideoSceneId } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { Avatar } from '../../components/Avatar';
import { ScenePicker } from './ScenePicker';

const SENDING_MS = 2400;

interface Props {
  profile: Profile;
  stage: 'sending' | 'accepted';
  scene: VideoSceneId;
  onSceneChange: (s: VideoSceneId) => void;
  onAccepted: () => void;
  onStart: () => void;
  onCancel: () => void;
}

/** Modal: "Sending date invite to X…" → "X accepted your date invite!" → start the video date. */
export function InviteProgress({ profile, stage, scene, onSceneChange, onAccepted, onStart, onCancel }: Props) {
  const { t, l } = useI18n();
  const name = l(profile.name);

  // Simulate the other side accepting after a short wait.
  useEffect(() => {
    if (stage !== 'sending') return;
    const id = setTimeout(onAccepted, SENDING_MS);
    return () => clearTimeout(id);
  }, [stage, onAccepted]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 px-6 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm rounded-3xl glass-card p-6 text-center animate-pop">
        <div className="relative mx-auto grid size-28 place-items-center">
          {stage === 'sending' && (
            <>
              <span className="absolute inset-0 rounded-full bg-glow-pink/30 animate-ping-slow" />
              <span className="absolute inset-0 rounded-full bg-glow-violet/30 animate-ping-slow" style={{ animationDelay: '1.1s' }} />
            </>
          )}
          <Avatar profile={profile} size="lg" online />
          {stage === 'accepted' && (
            <span className="absolute -bottom-1 end-1 grid size-9 place-items-center rounded-full bg-emerald-500 text-lg font-black text-white ring-4 ring-night-800 animate-pop">
              ✓
            </span>
          )}
        </div>

        {stage === 'sending' ? (
          <>
            <p className="mt-5 text-lg font-bold">{t('sendingInvite', { name })}</p>
            <div className="mt-3 flex justify-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-2 animate-bounce rounded-full bg-glow-pink" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
            <button onClick={onCancel} className="mt-6 text-sm text-slate-400 hover:text-white">
              {t('cancel')}
            </button>
          </>
        ) : (
          <>
            <p className="mt-5 text-xl font-bold text-emerald-300 animate-fade-up">
              🎉 {t(`acceptedInvite_${profile.gender}`, { name })}
            </p>
            <p className="mb-2 mt-5 text-start text-xs font-semibold text-slate-400">{t('dateBackground')}</p>
            <ScenePicker value={scene} onChange={onSceneChange} />
            <button
              onClick={onStart}
              className="mt-5 w-full rounded-2xl btn-neon py-3.5 font-bold text-white"
            >
              🎥 {t('startVideoDate')}
            </button>
            <button onClick={onCancel} className="mt-3 text-sm text-slate-400 hover:text-white">
              {t('cancel')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
