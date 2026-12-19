import { useEffect, useMemo, useState } from 'react';
import type { Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { useMe } from '../../state/MeContext';
import { profileById } from '../../data/profiles';
import { gameById, pickRound } from '../../data/games';
import { SafeImg } from '../../components/SafeImg';
import { PolishedPhoto } from '../../components/PolishedPhoto';
import { avatarGradient } from '../../components/Avatar';
import { LogoIcon } from '../../components/Logo';
import { GameIcon } from './GameIcons';

type Pick = 'a' | 'b';
/** Simulated partner: answers like you ~60% of the time, after a short "thinking" delay. */
const SAME_CHANCE = 0.6;
const THINK_MS = 1300;

/** Shared game window: both pick at the same time without seeing each other, reveal per question, score at the end. */
export function GameScreen() {
  const { activeGame, finishGame, openChat } = useApp();
  const profile = activeGame ? profileById(activeGame.profileId) : undefined;
  if (!activeGame || !profile) return null;
  return (
    <Round
      key={activeGame.messageId}
      profile={profile}
      gameId={activeGame.gameId}
      onExit={(result) => finishGame(result)}
      onChat={(result) => {
        finishGame(result);
        openChat(profile.id);
      }}
    />
  );
}

function Round({
  profile,
  gameId,
  onExit,
  onChat,
}: {
  profile: Profile;
  gameId: ReturnType<typeof gameById>['id'];
  onExit: (r?: { score: number; total: number }) => void;
  onChat: (r: { score: number; total: number }) => void;
}) {
  const { t, l, dir } = useI18n();
  const game = gameById(gameId);
  const [roundKey, setRoundKey] = useState(0);
  const questions = useMemo(() => pickRound(gameId), [gameId, roundKey]);
  const [index, setIndex] = useState(0);
  const [mine, setMine] = useState<Pick | null>(null);
  const [hers, setHers] = useState<Pick | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const name = l(profile.name);
  const total = questions.length;
  const q = questions[index];
  const revealed = mine !== null && hers !== null;

  // Her (simulated) answer arrives after yours: you never see it before choosing
  useEffect(() => {
    if (mine === null || hers !== null) return;
    const id = setTimeout(() => {
      const same = Math.random() < SAME_CHANCE;
      const h: Pick = same ? mine : mine === 'a' ? 'b' : 'a';
      setHers(h);
      if (h === mine) setScore((s) => s + 1);
    }, THINK_MS);
    return () => clearTimeout(id);
  }, [mine, hers]);

  const next = () => {
    if (index + 1 >= total) return setDone(true);
    setIndex(index + 1);
    setMine(null);
    setHers(null);
  };
  const again = () => {
    setRoundKey((k) => k + 1);
    setIndex(0);
    setMine(null);
    setHers(null);
    setScore(0);
    setDone(false);
  };
  const result = { score, total };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 mx-auto flex max-w-md flex-col overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 animate-fade-in"
      style={{ background: 'radial-gradient(ellipse 80% 40% at 50% 0%, rgba(122,78,36,0.4), transparent 70%), linear-gradient(180deg,#0B0711,#06040A)' }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onExit(done ? result : undefined)}
          aria-label={t('close')}
          className="grid size-9 place-items-center rounded-full border border-white/20 bg-white/[0.06] text-white"
        >
          ✕
        </button>
        <p className="flex items-center gap-1.5 text-[15px] font-bold text-[#F0DDB4]">
          <GameIcon id={game.id} className="size-6" /> {l(game.title)}
        </p>
        <span className="w-9" />
      </div>

      {/* Players */}
      <div className="mt-5 flex items-center justify-center gap-5">
        <Player label={t('youLabel')} me />
        <LogoIcon size={30} animated={false} />
        <Player label={name} profile={profile} />
      </div>

      {!done ? (
        <>
          {/* Progress */}
          <div className="mt-6 flex items-center gap-2">
            {questions.map((_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i < index || (i === index && revealed) ? 'bg-[#D4AF6A]' : i === index ? 'bg-[#D4AF6A]/45' : 'bg-white/10'}`} />
            ))}
          </div>
          <p className="mt-2 text-center text-[12px] font-semibold text-muted">{t('questionOf', { n: index + 1, total })}</p>

          <div key={index} className="mt-4 rounded-2xl border border-[#D4AF6A]/40 bg-[linear-gradient(180deg,rgba(58,36,16,0.5),rgba(14,10,18,0.95))] p-5 text-center shadow-[0_0_26px_-10px_rgba(212,175,106,0.7)] animate-fade-up">
            <p className="text-[20px] font-bold leading-snug text-white">{l(q.q)}</p>
            <p className="mt-1.5 text-[12px] text-muted">{t('pickSecretly', { name })}</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {(['a', 'b'] as const).map((k) => {
              const isMine = mine === k;
              const isHers = revealed && hers === k;
              return (
                <button
                  key={k}
                  disabled={mine !== null}
                  onClick={() => setMine(k)}
                  className={`relative min-h-[84px] rounded-2xl border px-3 py-4 text-[15.5px] font-bold transition ${
                    isMine
                      ? 'border-[#D4AF6A] bg-[linear-gradient(180deg,#8A5A2B,#3A2410)] text-[#F6EBD3] shadow-[0_0_18px_-4px_rgba(212,175,106,0.8)]'
                      : mine !== null
                        ? 'border-white/10 bg-white/[0.03] text-ivory-soft'
                        : 'border-white/15 bg-white/[0.06] text-white hover:border-[#D4AF6A]/60 active:scale-[0.98]'
                  }`}
                >
                  {l(q[k])}
                  {/* Who picked what: shown only after both answered */}
                  <span className="absolute inset-x-0 -bottom-2.5 flex justify-center gap-1">
                    {revealed && isMine && <Tag>{t('youLabel')}</Tag>}
                    {isHers && <Tag>{name}</Tag>}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-7 min-h-[88px] text-center">
            {mine !== null && !revealed && <p className="animate-pulse text-[14px] text-[#E5C17B]">⏳ {t('waitingFor', { name })}</p>}
            {revealed && (
              <div className="animate-fade-up">
                <p className="text-[17px] font-bold text-white">{mine === hers ? t('sameAnswer') : t('diffAnswer')}</p>
                <button
                  onClick={next}
                  className="mt-3 h-11 w-full rounded-xl border border-[#D4AF6A]/75 bg-[linear-gradient(180deg,#8A5A2B,#3A2410)] text-[15px] font-bold text-[#F6EBD3] active:scale-[0.99]"
                >
                  {index + 1 >= total ? t('seeResult') : t('nextQuestion')}
                </button>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="mt-8 flex flex-1 flex-col items-center text-center animate-fade-up">
          <div className="grid size-36 place-items-center rounded-full border-2 border-[#D4AF6A] bg-[radial-gradient(circle,rgba(212,175,106,0.25),rgba(6,4,10,0.9))] shadow-[0_0_40px_-8px_rgba(212,175,106,0.8)]">
            <span className="text-[44px] font-black text-[#F6E3B8]" dir="ltr">
              {score}/{total}
            </span>
          </div>
          <p className="mt-6 text-[24px] font-extrabold leading-tight text-white">{t('matchScore', { score, total })}</p>
          <div className="mt-auto w-full space-y-2.5 pt-8">
            <button
              onClick={() => onChat(result)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF6A] bg-[linear-gradient(180deg,#D4AF6A,#9C6B32)] text-[15px] font-bold text-[#1A0F06] shadow-[0_0_20px_-6px_rgba(212,175,106,0.85)] active:scale-[0.99]"
            >
              💬 {t('goToChat')}
            </button>
            <button onClick={again} className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.05] text-[14px] font-semibold text-white">
              🔁 {t('playAgain')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const Tag = ({ children }: { children: string }) => (
  <span className="rounded-full border border-[#D4AF6A]/70 bg-[#06040A] px-2 py-0.5 text-[10.5px] font-bold text-[#F0DDB4]">{children}</span>
);

function Player({ label, profile, me }: { label: string; profile?: Profile; me?: boolean }) {
  const { l } = useI18n();
  const { photo, preset } = useMe();
  return (
    <div className="flex w-20 flex-col items-center gap-1.5">
      <span className="block size-16 overflow-hidden rounded-full bg-[linear-gradient(145deg,#F4E6CB,#D4AF6A_45%,#7A4E24)] p-[2px]">
        <span className="block size-full overflow-hidden rounded-full bg-ink-800">
          {me ? (
            photo ? (
              <PolishedPhoto src={photo} preset={preset} className="size-full" />
            ) : (
              <span className="grid size-full place-items-center text-2xl text-[#E5C17B]">★</span>
            )
          ) : (
            profile && (
              <SafeImg
                src={profile.photo ?? ''}
                alt=""
                className="size-full object-cover"
                fallback={
                  <span className="grid size-full place-items-center text-xl font-bold text-ivory" style={{ background: avatarGradient(profile.hue) }}>
                    {l(profile.name).charAt(0)}
                  </span>
                }
              />
            )
          )}
        </span>
      </span>
      <span className="w-full truncate text-center text-[12.5px] font-semibold text-ivory-dim">{label}</span>
    </div>
  );
}
