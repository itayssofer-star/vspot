import { useEffect, useRef, useState } from 'react';
import type { Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { PROFILES, profileById } from '../../data/profiles';
import { InvitePickerSheet } from '../invite/InvitePickerSheet';
import { SafeImg } from '../../components/SafeImg';
import { avatarGradient } from '../../components/Avatar';
import { START_LABEL } from '../../hooks/useEveningStatus';
import { formatDuration } from '../../utils/format';
import type { DemoMode } from '../../hooks/useEveningStatus';

/** Pool of people who can be "online" tonight (all with real photos), ~12. */
const POOL: Profile[] = PROFILES.filter((p) => p.photo).slice(0, 12);
const VISIBLE = 6;
/** Every few minutes (2–4) exactly one person signs off and one new person comes online. */
const SWAP_MIN_MS = 120_000;
const SWAP_MAX_MS = 240_000;
const FADE_MS = 700;
const GLOW_MS = 2200;

const MODE_KEY = { auto: 'demoAuto', live: 'demoLive', off: 'demoOff' } as const satisfies Record<DemoMode, string>;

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
 * Online tab (default landing): a live grid of 6 people from a pool of ~12. Every 2–4 min one card fades out
 * and a different person fades in with a soft gold glow pulse, and the nearby count drifts, so it never feels static.
 */
export function OnlineView() {
  const { t, l } = useI18n();
  const { evening, setTab, unreadTotal } = useApp();
  const [slots, setSlots] = useState<Slot[]>(() => POOL.slice(0, VISIBLE).map((p) => ({ id: p.id, phase: 'shown' })));
  const [more, setMore] = useState(27);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const slotsRef = useRef(slots);
  slotsRef.current = slots;

  useEffect(() => {
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

    let alive = true;
    // Warm the cache with every photo in the pool, so swaps are instant
    POOL.forEach((p) => p.photo && preload(p.photo));

    const swap = async () => {
      const current = slotsRef.current;
      const hidden = POOL.filter((p) => !current.some((s) => s.id === p.id));
      const next = hidden.length ? pick(hidden) : null;
      // Only swap once the incoming person's PHOTO is ready; otherwise skip this round
      if (next?.photo && (await preload(next.photo)) && alive) {
        const index = Math.floor(Math.random() * current.length);
        const incoming = next.id;
        setSlots((s) => s.map((x, i) => (i === index ? { ...x, phase: 'leaving' } : x)));
        later(() => setSlots((s) => s.map((x, i) => (i === index ? { id: incoming, phase: 'entering' } : x))), FADE_MS);
        later(() => setSlots((s) => s.map((x, i) => (i === index && x.id === incoming ? { ...x, phase: 'shown' } : x))), FADE_MS + GLOW_MS);
        setMore((n) => Math.min(34, Math.max(21, n + pick([-2, -1, 1, 1, 2]))));
      }
      schedule();
    };
    const schedule = () => later(swap, SWAP_MIN_MS + Math.random() * (SWAP_MAX_MS - SWAP_MIN_MS));
    schedule();
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="relative min-h-full">
      <div className="space-y-4 p-4">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="flex items-center gap-2 text-[22px] font-bold">
              <span className="relative flex size-2.5">
                <span className="absolute inset-0 rounded-full bg-gold animate-ping-slow" />
                <span className="relative size-2.5 rounded-full bg-gold shadow-[0_0_8px_#D4AF6A]" />
              </span>
              {t('onlineNow')}
            </h1>
            <p className="mt-1 text-sm text-ivory-soft">{t('onlineSub')}</p>
          </div>
          <button
            onClick={() => setTab('chats')}
            className="relative shrink-0 rounded-full border border-[#D4AF6A]/40 bg-black/30 px-3 py-1.5 text-xs font-semibold text-gold"
          >
            💬 {t('onlineMessages')}
            {unreadTotal > 0 && (
              <span className="absolute -end-1.5 -top-1.5 min-w-4 rounded-full border border-[#D4AF6A]/70 bg-linear-to-b from-[#7A4E24] to-[#3A2410] px-1 text-[10px] font-bold leading-4 text-white">
                {unreadTotal}
              </span>
            )}
          </button>
        </header>

        {/* LIVE pill: tonight's hours; tap cycles the demo clock (real → live → off) */}
        <button
          onClick={evening.cycleMode}
          title={t('demoHint')}
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-gold/45 bg-black/40 px-3 py-1 text-xs font-semibold tracking-wide text-ivory-dim"
          dir="ltr"
        >
          <span className={`size-2 rounded-full ${evening.isActive ? 'bg-pink shadow-[0_0_6px_#B08A55]' : 'bg-white/35'}`} />
          LIVE • 18:00 - 00:00
          {evening.mode !== 'auto' && (
            <span className="rounded-full bg-gold/15 px-1.5 text-[10px] text-gold">
              {t('demo')}: {t(MODE_KEY[evening.mode])}
            </span>
          )}
        </button>

        {/* Before 18:00: a compact notice; the grid and every photo stay fully visible 24/7 */}
        {!evening.isActive && (
          <div className="flex items-center gap-3 rounded-2xl border border-[#D4AF6A]/35 bg-[linear-gradient(180deg,rgba(122,78,36,0.3),rgba(58,36,16,0.45))] px-4 py-3 animate-fade-up">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#F3E6CC]">{t('lockedTitle', { start: START_LABEL })}</p>
              <p className="mt-0.5 text-xs text-ivory-soft">{t('opensIn', { time: START_LABEL, left: formatDuration(t, evening.minutesUntilOpen) })}</p>
            </div>
            <button
              onClick={() => setTab('places')}
              className="shrink-0 rounded-full border border-[#D4AF6A]/60 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] px-3 py-1.5 text-xs font-semibold text-[#F3E6CC]"
            >
              {t('tabPlaces')}
            </button>
          </div>
        )}

        <ul className="grid grid-cols-2 gap-3">
          {slots.map((slot, i) => {
            const p = profileById(slot.id);
            if (!p) return null;
            return (
              <li key={i}>
                <button
                  key={slot.id}
                  onClick={() => evening.isActive && setSelectedId(p.id)}
                  aria-disabled={!evening.isActive}
                  className={`group relative block aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#D4AF6A]/25 bg-ink-800 text-start transition-[opacity,transform] duration-700 ease-out ${
                    slot.phase === 'leaving' ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
                  } ${slot.phase === 'entering' ? 'online-in' : ''}`}
                >
                  <SafeImg
                    src={p.photo!}
                    alt=""
                    className="absolute inset-0 size-full object-cover transition duration-500 group-active:scale-105"
                    fallback={
                      <span className="absolute inset-0 grid place-items-center text-5xl font-bold text-ivory/80" style={{ background: avatarGradient(p.hue) }}>
                        {l(p.name).charAt(0)}
                      </span>
                    }
                  />
                  <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,4,10,0)_45%,rgba(6,4,10,0.55)_72%,rgba(6,4,10,0.92)_100%)]" />
                  {slot.phase === 'entering' && (
                    <span className="absolute start-2 top-2 rounded-full border border-[#D4AF6A]/60 bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-gold backdrop-blur">
                      ✨ {t('onlineJustIn')}
                    </span>
                  )}
                  <span className="absolute inset-x-3 bottom-2.5">
                    <span className="flex items-center gap-1.5 text-[15px] font-bold text-white">
                      <span className="size-2 shrink-0 rounded-full bg-gold shadow-[0_0_6px_#D4AF6A]" />
                      {l(p.name)}, {p.age}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-ivory-soft">{t('kmAway', { km: p.distanceKm })}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <p className="text-center text-xs text-muted">{t('onlineMore', { n: more })}</p>
      </div>

      <InvitePickerSheet profileId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
