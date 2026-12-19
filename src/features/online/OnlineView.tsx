import { useEffect, useRef, useState } from 'react';
import type { Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { PROFILES, profileById } from '../../data/profiles';
import { ONLINE_FEED, type FeedEntry, type OnlineStatus } from '../../data/onlineFeed';
import { InvitePickerSheet } from '../invite/InvitePickerSheet';
import { LiveDateFlow } from '../dates/LiveDateFlow';
import { HangoutsFeed } from './HangoutsFeed';
import { SafeImg } from '../../components/SafeImg';
import { avatarGradient } from '../../components/Avatar';
import { START_LABEL, type DemoMode } from '../../hooks/useEveningStatus';
import { formatDuration } from '../../utils/format';

const FEED_SIZE = 5;
/** Every few minutes (2–4) one person from the feed pool comes online and tops the feed (the feed's own rhythm). */
const SWAP_MIN_MS = 120_000;
const SWAP_MAX_MS = 240_000;
/** The avatar row rotates much faster (demo): every 10–15 s one person leaves and a new one fades in. */
const ROW_SWAP_MIN_MS = 10_000;
const ROW_SWAP_MAX_MS = 15_000;
const FADE_MS = 700;
const GLOW_MS = 2200;

const ENTRY = Object.fromEntries(ONLINE_FEED.map((e) => [e.profileId, e])) as Record<string, FeedEntry>;
const ROW_INIT = ['noa', 'maya', 'tamar', 'omer', 'talia', 'roy', 'shira', 'alon', 'lia'];
/** Everyone with a photo can appear in the avatar row (larger pool than the feed). */
const ROW_POOL = PROFILES.filter((p) => p.photo).map((p) => p.id);
const ONLINE: OnlineStatus = { kind: 'online' };
const statusOf = (id: string) => ENTRY[id]?.status ?? ONLINE;
const FEED_INIT = ['noa', 'maya', 'talia', 'roy', 'omer'];
const MODE_KEY = { auto: 'demoAuto', live: 'demoLive', off: 'demoOff' } as const satisfies Record<DemoMode, string>;
const GREEN = '#34C759';

interface Slot {
  id: string;
  phase: 'shown' | 'leaving' | 'entering';
}

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

/** Resolves once the photo is decoded (or after a short timeout), so a swap never shows an empty frame. */
function preload(src: string, timeoutMs = 4000) {
  return new Promise<boolean>((resolve) => {
    const img = new Image();
    const done = (ok: boolean) => {
      clearTimeout(timer);
      resolve(ok);
    };
    const timer = window.setTimeout(() => done(false), timeoutMs);
    img.onload = () => done(true);
    img.onerror = () => done(false);
    img.src = src;
  });
}

/**
 * Online tab (default landing), after the owner's reference "גג": a row of round gold-ringed avatars with status,
 * a golden "someone new just came online" divider, and a feed of dark glass check-in cards with a quick video-date
 * button. Photos are visible 24/7; every few minutes one new person (a real photo) rotates in.
 */
export function OnlineView() {
  const { t, l } = useI18n();
  const { evening, openChat, setTab, unreadTotal } = useApp();
  const [row, setRow] = useState<Slot[]>(() => ROW_INIT.map((id) => ({ id, phase: 'shown' })));
  const [feed, setFeed] = useState<string[]>(FEED_INIT);
  const [justJoined, setJustJoined] = useState<string | null>(null);
  const [bannerTick, setBannerTick] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** Tapped avatar in the top row → enlarged photo preview. */
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [calling, setCalling] = useState<Profile | null>(null);
  /** Sub-tab under the avatar row: live people vs. tonight's hangouts & guestlists. */
  const [sub, setSub] = useState<'online' | 'hangouts'>('online');
  const rowRef = useRef(row);
  rowRef.current = row;
  const feedRef = useRef(feed);
  feedRef.current = feed;

  useEffect(() => {
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    let alive = true;
    // Warm the cache with every photo in the pool, so swaps are instant
    ROW_POOL.forEach((id) => {
      const src = profileById(id)?.photo;
      if (src) preload(src);
    });

    // Avatar row: one person out, one new person in (only once the newcomer's photo is ready)
    const swapRow = async () => {
      const current = rowRef.current;
      const hidden = ROW_POOL.filter((id) => !current.some((x) => x.id === id));
      const next = hidden.length ? profileById(pick(hidden)) : undefined;
      if (next?.photo && (await preload(next.photo)) && alive) {
        const index = Math.floor(Math.random() * current.length);
        const id = next.id;
        setRow((r) => r.map((x, i) => (i === index ? { ...x, phase: 'leaving' } : x)));
        later(() => setRow((r) => r.map((x, i) => (i === index ? { id, phase: 'entering' } : x))), FADE_MS);
        later(() => setRow((r) => r.map((x, i) => (i === index && x.id === id ? { ...x, phase: 'shown' } : x))), FADE_MS + GLOW_MS);
      }
      later(swapRow, ROW_SWAP_MIN_MS + Math.random() * (ROW_SWAP_MAX_MS - ROW_SWAP_MIN_MS));
    };

    // Feed: unchanged rhythm, every 2–4 minutes someone new tops the feed and the divider flares
    const swapFeed = async () => {
      const hidden = ONLINE_FEED.filter((e) => !feedRef.current.includes(e.profileId));
      const next = hidden.length ? profileById(pick(hidden).profileId) : undefined;
      if (next?.photo && (await preload(next.photo)) && alive) {
        const id = next.id;
        setFeed((f) => [id, ...f.filter((x) => x !== id)].slice(0, FEED_SIZE));
        setJustJoined(id);
        setBannerTick((n) => n + 1);
        later(() => setJustJoined((j) => (j === id ? null : j)), GLOW_MS);
      }
      later(swapFeed, SWAP_MIN_MS + Math.random() * (SWAP_MAX_MS - SWAP_MIN_MS));
    };

    later(swapRow, ROW_SWAP_MIN_MS + Math.random() * (ROW_SWAP_MAX_MS - ROW_SWAP_MIN_MS));
    later(swapFeed, SWAP_MIN_MS + Math.random() * (SWAP_MAX_MS - SWAP_MIN_MS));
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, []);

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

  const statusText = (p: Profile, s: OnlineStatus) =>
    s.kind === 'online' ? t(`onlineStatus_${p.gender}`) : s.kind === 'at' ? t('onlineAt', { venue: s.venue }) : t('onlineOnTheWay');

  return (
    <div className="relative min-h-full pb-5">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgba(122,78,36,0.22),transparent_70%)]" />

      {/* LIVE pill: tonight's hours; tap cycles the demo clock (real → live → off) */}
      <div className="relative flex justify-center pt-3">
        <button
          onClick={evening.cycleMode}
          title={t('demoHint')}
          className="flex items-center gap-2 rounded-full border border-[#D4AF6A]/50 bg-[linear-gradient(180deg,rgba(122,78,36,0.45),rgba(58,36,16,0.55))] px-3.5 py-1 text-[13px] font-semibold tracking-wide text-[#F0DDB4] shadow-[0_0_14px_-4px_rgba(212,175,106,0.5)]"
          dir="ltr"
        >
          <span className={`size-2 rounded-full ${evening.isActive ? 'bg-[#D4AF6A] shadow-[0_0_6px_#D4AF6A]' : 'bg-white/35'}`} />
          LIVE • {START_LABEL} - 00:00
          {evening.mode !== 'auto' && (
            <span className="rounded-full bg-gold/15 px-1.5 text-[10px] text-gold">
              {t('demo')}: {t(MODE_KEY[evening.mode])}
            </span>
          )}
        </button>
      </div>

      {/* Title */}
      <header className="relative px-5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-[27px] font-extrabold leading-tight tracking-tight text-white">{t('onlineNow')} ✨</h1>
          {/* Inbox (unread badge) */}
          <button
            onClick={() => setTab('chats')}
            aria-label={t('onlineMessages')}
            className="relative mt-1 grid size-9 shrink-0 place-items-center rounded-full border border-[#D4AF6A]/40 bg-black/30 text-gold"
          >
            <ChatIcon />
            {unreadTotal > 0 && (
              <span className="absolute -end-1 -top-1 min-w-4 rounded-full border border-[#D4AF6A]/70 bg-linear-to-b from-[#7A4E24] to-[#3A2410] px-1 text-[10px] font-bold leading-4 text-white">
                {unreadTotal}
              </span>
            )}
          </button>
        </div>
        <p className="mt-1 text-[15px] text-ivory-soft">{t('onlineAreaSub', { area: t('area') })}</p>
        {!evening.isActive && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF6A]/30 bg-[#3A2410]/40 px-3 py-1 text-xs text-[#F0DDB4]">
            🕕 {t('opensAtShort', { start: START_LABEL })} · {formatDuration(t, evening.minutesUntilOpen)}
          </p>
        )}
      </header>

      {/* Row of small round avatars (Messenger-style active row); tap → enlarged preview */}
      <ul className="no-scrollbar relative mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {row.map((slot, i) => {
          const p = profileById(slot.id);
          if (!p) return null;
          return (
            <li
              key={i}
              className={`w-[60px] shrink-0 transition-[opacity,transform] duration-700 ease-out ${slot.phase === 'leaving' ? 'scale-75 opacity-0' : 'scale-100 opacity-100'}`}
            >
              <button
                key={slot.id}
                onClick={() => setPreviewId(p.id)}
                aria-label={`${l(p.name)}, ${p.age}`}
                className={`flex w-full flex-col items-center ${slot.phase === 'entering' ? 'row-pop-in' : ''}`}
              >
                <span
                  className={`relative block size-[52px] rounded-full bg-[linear-gradient(145deg,#F4E6CB,#D4AF6A_45%,#7A4E24)] p-[1.5px] ${slot.phase === 'entering' ? 'online-in' : ''}`}
                >
                  <span className="block size-full overflow-hidden rounded-full bg-ink-800 ring-[1.5px] ring-ink-950">
                    <Photo profile={p} className="size-full object-cover" />
                  </span>
                  <span className="absolute bottom-0 end-0 size-[13px] rounded-full ring-2 ring-ink-950" style={{ background: GREEN }} />
                </span>
                <span className="mt-1 w-full truncate text-center text-[11.5px] font-semibold leading-tight text-ivory-dim">
                  {l(p.name)}, {p.age}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Segmented sub-tabs */}
      <div role="tablist" className="relative mx-4 mt-4 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-ink-900/80 p-1 text-[14px] font-semibold">
        {(['online', 'hangouts'] as const).map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={sub === v}
            onClick={() => setSub(v)}
            className={`rounded-full py-2 transition ${
              sub === v
                ? 'border border-[#D4AF6A]/60 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-[#F3E6CC] shadow-[0_0_14px_-4px_rgba(212,175,106,0.6)]'
                : 'border border-transparent text-muted hover:text-ivory-dim'
            }`}
          >
            {v === 'online' ? t('subOnline') : `🎉 ${t('subHangouts')}`}
          </button>
        ))}
      </div>

      {sub === 'hangouts' ? (
        <HangoutsFeed />
      ) : (
        <>
          {/* Golden divider: someone new just came online */}
          <div
            key={bannerTick}
            className={`relative mx-4 mt-5 flex h-10 items-center justify-center gap-2 text-[14.5px] font-bold text-[#F3E6CC] ${bannerTick ? 'online-banner-pulse' : ''}`}
          >
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(122,78,36,0.55)_25%,rgba(122,78,36,0.55)_75%,transparent)]" />
            <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(212,175,106,0.7),transparent)]" />
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,rgba(212,175,106,0.7),transparent)]" />
            <span className="relative text-[#E5C17B]">✨</span>
            <span className="relative">{t('onlineNewBanner')}</span>
            <span className="relative text-[#E5C17B]">✨</span>
          </div>

          {/* Check-in feed */}
          <ul className="mt-4 space-y-3 px-4">
            {feed.map((id, i) => {
              const p = profileById(id);
              const e = ENTRY[id];
              if (!p || !e) return null;
              const round = i === 1;
              const online = e.status.kind === 'online';
              return (
                <li key={id} className={`animate-fade-up ${justJoined === id ? 'online-in rounded-2xl' : ''}`}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedId(p.id)}
                    onKeyDown={(ev) => ev.key === 'Enter' && setSelectedId(p.id)}
                    className="flex cursor-pointer items-stretch gap-3.5 rounded-2xl border border-white/[0.09] bg-[linear-gradient(180deg,rgba(30,24,32,0.9),rgba(16,12,20,0.95))] p-3.5 shadow-[0_10px_28px_-18px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.04)]"
                  >
                    {/* Photo (start side: right in Hebrew / Arabic) */}
                    <span className="relative shrink-0">
                      <span
                        className={`block size-[86px] overflow-hidden bg-ink-800 ${
                          round
                            ? 'rounded-full border-2 border-[#D4AF6A] p-[2px] shadow-[0_0_16px_-4px_rgba(212,175,106,0.7)]'
                            : 'rounded-xl'
                        }`}
                      >
                        <Photo profile={p} className={`size-full object-cover ${round ? 'rounded-full' : ''}`} />
                      </span>
                      <span className="absolute -bottom-0.5 -end-0.5 size-[15px] rounded-full ring-[2.5px] ring-[#15101A]" style={{ background: GREEN }} />
                    </span>

                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex min-w-0 items-center gap-1.5 text-[16.5px] font-bold leading-tight text-white">
                        <span className="shrink-0">{l(p.name)}</span>
                        <span className="text-muted">•</span>
                        <span className={`truncate ${online ? 'text-[#4ADE80]' : 'font-semibold text-ivory-dim'}`}>{statusText(p, e.status)}</span>
                        {online && i === 0 && <span className="shrink-0 text-[#E5C17B]">✨</span>}
                        {online && i > 0 && <span className="size-2 shrink-0 rounded-full" style={{ background: GREEN }} />}
                        {e.status.kind === 'at' && <span className="shrink-0">{e.status.emoji}</span>}
                      </span>
                      <span className="mt-1 truncate text-[14px] text-ivory-dim">{l(e.message)}</span>

                      <span className="mt-auto flex items-center justify-between gap-2 pt-2.5">
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation();
                            if (evening.isActive) setCalling(p);
                          }}
                          disabled={!evening.isActive}
                          title={evening.isActive ? undefined : t('opensAtShort', { start: START_LABEL })}
                          className="flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 text-[12.5px] font-bold text-white transition hover:border-[#D4AF6A]/60 active:scale-95 disabled:opacity-50"
                        >
                          {e.status.kind === 'at' ? <ChatIcon /> : <CameraIcon />}
                          {t('quickVideoDate')}
                        </button>
                        <span className="truncate text-[12px] text-muted">
                          {i === 0 ? t('contactedAgo') : e.status.kind === 'at' ? t(`onlineStatus_${p.gender}`) : ''}
                        </span>
                      </span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <InvitePickerSheet profileId={selectedId} onClose={() => setSelectedId(null)} />
      {previewId && (
        <AvatarPreview
          profile={profileById(previewId)!}
          statusText={statusText(profileById(previewId)!, statusOf(previewId))}
          status={statusOf(previewId)}
          message={ENTRY[previewId] ? l(ENTRY[previewId].message) : undefined}
          canCall={evening.isActive}
          onClose={() => setPreviewId(null)}
          onCall={(p) => {
            setPreviewId(null);
            setCalling(p);
          }}
          onInvite={(p) => {
            setPreviewId(null);
            setSelectedId(p.id);
          }}
        />
      )}
    </div>
  );
}

/** Sleek dark lightbox: the tapped avatar's photo large, with name, age, status, bio and quick actions. */
function AvatarPreview({
  profile: p,
  status,
  statusText,
  message,
  canCall,
  onClose,
  onCall,
  onInvite,
}: {
  profile: Profile;
  status: OnlineStatus;
  statusText: string;
  message?: string;
  canCall: boolean;
  onClose: () => void;
  onCall: (p: Profile) => void;
  onInvite: (p: Profile) => void;
}) {
  const { t, l, dir } = useI18n();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-50 mx-auto grid max-w-md place-items-center bg-black/75 px-6 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      dir={dir}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${l(p.name)}, ${p.age}`}
        onClick={(e) => e.stopPropagation()}
        className="preview-pop w-full max-w-[340px] overflow-hidden rounded-3xl border border-[#D4AF6A]/45 bg-[linear-gradient(180deg,#160F1C,#0B0711)] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9),0_0_40px_-12px_rgba(212,175,106,0.45)]"
      >
        <div className="relative aspect-[4/5] w-full bg-ink-800">
          <Photo profile={p} className="size-full object-cover" />
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(0deg,#0B0711,transparent)]" />
          <button
            onClick={onClose}
            aria-label={t('close')}
            className="absolute end-3 top-3 grid size-9 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm"
          >
            ✕
          </button>
          <div className="absolute inset-x-0 bottom-0 px-5 pb-3">
            <p className="text-[24px] font-bold leading-tight text-white">
              {l(p.name)}, {p.age}
            </p>
            <p className={`mt-1 flex items-center gap-1.5 text-[13.5px] font-semibold ${status.kind === 'online' ? 'text-[#4ADE80]' : 'text-ivory-dim'}`}>
              <StatusMark status={status} />
              {statusText}
            </p>
          </div>
        </div>
        <div className="px-5 pb-5 pt-2">
          <p className="text-[14px] leading-snug text-ivory-soft">{message ?? l(p.bio)}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              onClick={() => canCall && onCall(p)}
              disabled={!canCall}
              title={canCall ? undefined : t('opensAtShort', { start: START_LABEL })}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#D4AF6A]/60 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-[13px] font-bold text-[#F3E6CC] transition active:scale-[0.98] disabled:opacity-50"
            >
              <CameraIcon /> {t('quickVideoDate')}
            </button>
            <button
              onClick={() => onInvite(p)}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] text-[13px] font-bold text-white transition active:scale-[0.98]"
            >
              ✨ {t('previewInvite')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Photo({ profile, className }: { profile: Profile; className: string }) {
  const { l } = useI18n();
  return (
    <SafeImg
      src={profile.photo ?? ''}
      alt=""
      className={className}
      fallback={
        <span className="grid size-full place-items-center text-3xl font-bold text-ivory/85" style={{ background: avatarGradient(profile.hue) }}>
          {l(profile.name).charAt(0)}
        </span>
      }
    />
  );
}

function StatusMark({ status }: { status: OnlineStatus }) {
  if (status.kind === 'online') return <span className="size-[7px] shrink-0 rounded-full" style={{ background: GREEN }} />;
  if (status.kind === 'at') return <span className="shrink-0 text-[10px]">📍</span>;
  return <span className="shrink-0 text-[10px] text-[#E5C17B]">➜</span>;
}

const CameraIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4 text-ivory-dim" fill="currentColor" aria-hidden>
    <rect x="2.5" y="6.5" width="13" height="11" rx="2.5" />
    <path d="m16.5 10.5 5-3v9l-5-3Z" />
  </svg>
);
const ChatIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4 text-ivory-dim" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <path d="M12 4.5c4.7 0 8 3 8 6.8s-3.3 6.8-8 6.8c-.9 0-1.8-.1-2.6-.3L5 19.5l1.2-3.3C4.8 14.9 4 13.2 4 11.3 4 7.5 7.3 4.5 12 4.5Z" strokeLinejoin="round" />
  </svg>
);
