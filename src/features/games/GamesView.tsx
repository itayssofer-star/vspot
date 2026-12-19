import { useEffect, useState } from 'react';
import type { Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { PROFILES } from '../../data/profiles';
import { GAMES, gameById, type GameDef, type GameId } from '../../data/games';
import { BottomSheet } from '../../components/BottomSheet';
import { SafeImg } from '../../components/SafeImg';
import { avatarGradient } from '../../components/Avatar';
import { PresenceDot } from '../../components/PresenceDot';
import { presenceOf } from '../../utils/presence';
import { GameIcon, ChipIcon } from './GameIcons';

/** Who can be invited: people online right now. */
const ONLINE = PROFILES.filter((p) => presenceOf(p) === 'online');

/**
 * Games tab (reference "משחקים"): icebreaker game cards. Tapping a card or "Send game invite" opens a sheet with
 * the people online; sending drops a game invite (chip emoji) into the chat with her.
 */
export function GamesView() {
  const { t, l } = useI18n();
  const [game, setGame] = useState<GameId | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(id);
  }, [toast]);

  const [wide, ...rest] = [GAMES.find((g) => g.id === 'never')!, ...GAMES.filter((g) => g.id !== 'never')];

  return (
    <div className="relative min-h-full px-4 pb-5 pt-3">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgba(122,78,36,0.25),transparent_70%)]" />

      <header className="relative">
        <h1 className="flex items-center gap-2 text-[26px] font-extrabold leading-tight tracking-tight text-white">
          <span aria-hidden>🎲</span> {t('gamesTitle')}
        </h1>
        <p className="mt-1 text-[14px] leading-snug text-ivory-soft">{t('gamesSub')}</p>
      </header>

      <div className="relative mt-4 grid grid-cols-2 gap-3">
        {rest.map((g) => (
          <GameCard key={g.id} game={g} onOpen={() => setGame(g.id)} />
        ))}
      </div>
      <GameCard game={wide} wide onOpen={() => setGame(wide.id)} />

      <p className="relative mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF6A]/35 bg-[linear-gradient(180deg,rgba(122,78,36,0.35),rgba(58,36,16,0.35))] px-3 py-2 text-center text-[12.5px] font-semibold text-[#F0DDB4]">
        <span aria-hidden>⚡</span> {t('gamesHint')} <span aria-hidden>⚡</span>
      </p>

      {game && (
        <InvitePlayerSheet
          game={gameById(game)}
          onClose={() => setGame(null)}
          onSent={(p) => {
            const g = gameById(game);
            setToast(t('gameInviteSent', { game: l(g.title), name: l(p.name), emoji: g.emoji }));
          }}
        />
      )}

      {toast && (
        <div role="status" className="fixed inset-x-0 top-16 z-[60] mx-auto w-fit max-w-[90%] rounded-full border border-[#D4AF6A]/70 bg-[linear-gradient(180deg,#3A2410,#1A0F06)] px-4 py-2 text-center text-[13.5px] font-semibold text-[#F6EBD3] shadow-[0_8px_30px_-8px_rgba(212,175,106,0.6)] animate-fade-up">
          ✓ {toast}
        </div>
      )}
    </div>
  );
}

function GameCard({ game: g, wide, onOpen }: { game: GameDef; wide?: boolean; onOpen: () => void }) {
  const { t, l } = useI18n();
  const shell = `relative rounded-2xl border p-3.5 text-center transition active:scale-[0.99] ${
    g.featured
      ? 'border-[#D4AF6A]/75 bg-[linear-gradient(180deg,rgba(58,36,16,0.55),rgba(14,10,18,0.95))] shadow-[0_0_22px_-8px_rgba(212,175,106,0.75)]'
      : 'border-white/10 bg-[linear-gradient(180deg,rgba(30,22,26,0.85),rgba(12,9,15,0.95))]'
  }`;
  const button = (
    <span className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] text-[12.5px] font-bold text-white">
      <ChipIcon className="size-[18px]" /> {t('sendGameInvite')}
    </span>
  );
  const tag = (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF6A]/35 bg-[#3A2410]/70 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#E5C17B]">
      <span aria-hidden>{g.tag.emoji}</span> {l(g.tag.label)}
    </span>
  );

  if (wide) {
    return (
      <button onClick={onOpen} className={`${shell} mt-3 flex w-full items-start gap-3 text-start`}>
        <GameIcon id={g.id} className="size-14 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] font-bold leading-tight text-white">{l(g.title)}</span>
          <span className="mt-0.5 block text-[13px] leading-snug text-ivory-soft">{l(g.desc)}</span>
          <span className="mt-2 flex items-center gap-2">
            {tag}
            <span className="flex-1">{button}</span>
          </span>
        </span>
      </button>
    );
  }
  return (
    <button onClick={onOpen} className={`${shell} flex flex-col items-center`}>
      <GameIcon id={g.id} />
      <span className="mt-1.5 text-[17px] font-bold leading-tight text-white">{l(g.title)}</span>
      <span className="mt-1 line-clamp-2 min-h-[2.6em] text-[12.5px] leading-snug text-ivory-soft">{l(g.desc)}</span>
      <span className="mt-2">{tag}</span>
      {button}
    </button>
  );
}

/** Sheet: pick someone online → send; afterwards a demo button to enter the game as if she approved. */
function InvitePlayerSheet({ game, onClose, onSent }: { game: GameDef; onClose: () => void; onSent: (p: Profile) => void }) {
  const { t, l } = useI18n();
  const { sendGameInvite, acceptGame, openChat } = useApp();
  const [picked, setPicked] = useState<Profile | null>(null);
  const [sent, setSent] = useState<{ profile: Profile; messageId: string } | null>(null);

  return (
    <BottomSheet open onClose={onClose}>
      <div className="flex items-center gap-3">
        <GameIcon id={game.id} className="size-11 shrink-0" />
        <div className="min-w-0">
          <p className="text-[18px] font-bold text-white">{l(game.title)}</p>
          <p className="text-[12.5px] text-ivory-soft">{sent ? t('gameWaiting', { name: l(sent.profile.name) }) : t('pickPlayer')}</p>
        </div>
      </div>

      {!sent ? (
        <>
          <p className="mt-4 text-[12.5px] font-semibold text-[#E5C17B]">{t('onlineNowCount', { n: ONLINE.length })}</p>
          <ul className="mt-2 grid grid-cols-4 gap-x-2 gap-y-3">
            {ONLINE.map((p) => {
              const on = picked?.id === p.id;
              return (
                <li key={p.id}>
                  <button onClick={() => setPicked(p)} aria-pressed={on} className="flex w-full flex-col items-center gap-1">
                    <span
                      className={`relative block size-[52px] rounded-full p-[2px] transition ${
                        on ? 'bg-[linear-gradient(145deg,#F4E6CB,#D4AF6A_45%,#7A4E24)] shadow-[0_0_14px_-2px_rgba(212,175,106,0.85)]' : 'bg-white/10'
                      }`}
                    >
                      <span className="block size-full overflow-hidden rounded-full bg-ink-800">
                        <SafeImg
                          src={p.photo ?? ''}
                          alt=""
                          className="size-full object-cover"
                          fallback={
                            <span className="grid size-full place-items-center font-bold text-ivory" style={{ background: avatarGradient(p.hue) }}>
                              {l(p.name).charAt(0)}
                            </span>
                          }
                        />
                      </span>
                      <PresenceDot presence="online" className="bottom-0 end-0 size-3" />
                      {on && <span className="absolute -start-1 -top-1 grid size-5 place-items-center rounded-full bg-[#D4AF6A] text-[11px] font-black text-[#1A0F06]">✓</span>}
                    </span>
                    <span className={`w-full truncate text-center text-xs ${on ? 'font-bold text-white' : 'text-ivory-dim'}`}>{l(p.name)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            disabled={!picked}
            onClick={() => {
              if (!picked) return;
              const messageId = sendGameInvite(picked.id, game.id);
              setSent({ profile: picked, messageId });
              onSent(picked);
            }}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF6A]/75 bg-[linear-gradient(180deg,#8A5A2B,#3A2410)] text-[15px] font-bold text-[#F6EBD3] shadow-[0_0_18px_-6px_rgba(212,175,106,0.7)] transition active:scale-[0.99] disabled:opacity-45"
          >
            <ChipIcon /> {picked ? t('sendTo', { name: l(picked.name) }) : t('choosePerson')}
          </button>
        </>
      ) : (
        <div className="mt-4 space-y-2.5">
          <p className="rounded-xl border border-[#D4AF6A]/35 bg-[#3A2410]/50 px-3 py-2.5 text-center text-[13.5px] font-semibold text-[#F0DDB4]">
            ✓ {t('gameInviteSent', { game: l(game.title), name: l(sent.profile.name), emoji: game.emoji })}
          </p>
          <button
            onClick={() => {
              acceptGame(sent.profile.id, sent.messageId);
              onClose();
            }}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF6A] bg-[linear-gradient(180deg,#D4AF6A,#9C6B32)] text-[15px] font-bold text-[#1A0F06] shadow-[0_0_20px_-6px_rgba(212,175,106,0.85)] active:scale-[0.99]"
          >
            🎮 {t('enterGameDemo')}
          </button>
          <button
            onClick={() => {
              onClose();
              openChat(sent.profile.id);
            }}
            className="flex h-11 w-full items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-[14px] font-semibold text-white"
          >
            💬 {t('goToChat')}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}

/** Opened from the chip on her avatar / the card in chat: shows the invite and the demo "she approved" entry. */
export function GameInviteSheet({ profileId, messageId, onClose }: { profileId: string; messageId: string; onClose: () => void }) {
  const { t, l } = useI18n();
  const { conversations, acceptGame } = useApp();
  const msg = conversations[profileId]?.messages.find((m) => m.id === messageId);
  const p = PROFILES.find((x) => x.id === profileId);
  if (!msg?.game || !p) return null;
  const g = gameById(msg.game.gameId);
  return (
    <BottomSheet open onClose={onClose}>
      <div className="flex items-center gap-3">
        <GameIcon id={g.id} className="size-11 shrink-0" />
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[#D4AF6A]">{t('gameInviteTitle')}</p>
          <p className="text-[18px] font-bold text-white">
            {g.emoji} {l(g.title)}
          </p>
          <p className="text-[12.5px] text-ivory-soft">
            {msg.game.status === 'done'
              ? t('gameDone', { score: msg.game.score ?? 0, total: msg.game.total ?? 5 })
              : msg.game.status === 'accepted'
                ? t('gameAcceptedNote', { name: l(p.name) })
                : t('gameWaiting', { name: l(p.name) })}
          </p>
        </div>
      </div>
      <button
        onClick={() => {
          acceptGame(profileId, messageId);
          onClose();
        }}
        className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF6A] bg-[linear-gradient(180deg,#D4AF6A,#9C6B32)] text-[15px] font-bold text-[#1A0F06] shadow-[0_0_20px_-6px_rgba(212,175,106,0.85)] active:scale-[0.99]"
      >
        🎮 {msg.game.status === 'pending' ? t('enterGameDemo') : t('playNow')}
      </button>
    </BottomSheet>
  );
}
