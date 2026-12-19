import { useEffect, useMemo, useRef, useState } from 'react';
import type { L, Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useMe } from '../../state/MeContext';
import { START_LABEL } from '../../hooks/useEveningStatus';
import { ConnectingOverlay } from './ConnectingOverlay';

/**
 * Live video date (matches the owner's "Calling" reference):
 * ringing → live call (portrait + your camera PiP, timer, yes/no + place picker) → "you have a date" confirmation.
 */

export const RING_MS = 2800;
/** Video date length: 15:00 countdown. */
const CALL_SECONDS = 15 * 60;
/** "She answered — connecting…" overlay between ringing and the live call. */
export const CONNECT_MS = 2600;

type PlaceOption = {
  id: 'cafe' | 'wine' | 'dinner';
  emoji: string;
  kind: L;
  perk: L;
  venue: L;
  area: L;
};

const PLACES: PlaceOption[] = [
  {
    id: 'cafe', emoji: '☕',
    kind: { he: 'בית קפה', en: 'Café' }, perk: { he: '15% הנחה', en: '15% off' },
    venue: { he: 'קפה ג׳אז הכיכר', en: 'Square Jazz Café' }, area: { he: 'כיכר דיזנגוף, תל אביב', en: 'Dizengoff Square, Tel Aviv' },
  },
  {
    id: 'wine', emoji: '🍷',
    kind: { he: 'בר יין', en: 'Wine bar' }, perk: { he: 'קוקטייל שני חינם', en: 'Second cocktail free' },
    venue: { he: 'בר היין גפן', en: 'Gefen Wine Bar' }, area: { he: 'שוק לוינסקי, תל אביב', en: 'Levinsky Market, Tel Aviv' },
  },
  {
    id: 'dinner', emoji: '🍝',
    kind: { he: 'מסעדה', en: 'Restaurant' }, perk: { he: 'קינוח מתנה', en: 'Free dessert' },
    venue: { he: 'ביסטרו הגן', en: 'Garden Bistro' }, area: { he: 'שרונה, תל אביב', en: 'Sarona, Tel Aviv' },
  },
];

const TXT = {
  calling: { he: 'מחייג אל', en: 'Calling' },
  connecting: { he: 'מתחבר לדייט וידאו חי…', en: 'Connecting to a live video date…' },
  cancel: { he: 'ביטול', en: 'Cancel' },
  left: { he: 'נותרו', en: 'left' },
  you: { he: 'אתה', en: 'You' },
  city: { he: 'תל אביב', en: 'Tel Aviv' },
  ask: { he: 'האם תרצו לקבוע דייט להערב? 💕', en: 'Want to set a date for tonight? 💕' },
  yes: { he: 'כן, לגמרי!', en: 'Yes, totally!' },
  no: { he: 'לא הפעם', en: 'Not this time' },
  pick: { he: 'בחרו מקום לדייט', en: 'Pick a place for the date' },
  pickHint: { he: '(מקבלים הטבה)', en: '(you get a perk)' },
  gotDate: { he: 'יש לכם דייט! 🎉', en: "It's a date! 🎉" },
  with: { he: 'את/ה ו', en: 'You & ' },
  place: { he: 'מקום', en: 'Place' },
  perk: { he: 'הטבה', en: 'Perk' },
  when: { he: 'מתי', en: 'When' },
  tonight: { he: 'הערב', en: 'Tonight' },
  coupon: { he: 'קוד הזמנה', en: 'Booking code' },
  copy: { he: 'העתקה', en: 'Copy' },
  copied: { he: 'הועתק ✓', en: 'Copied ✓' },
  couponHint: { he: 'הציגו את הקוד במקום כדי לקבל את ההטבה', en: 'Show this code at the venue to get the perk' },
  message: { he: 'שלחו הודעה', en: 'Send a message' },
  back: { he: 'חזרה לדייטים', en: 'Back to dates' },
  camOff: { he: 'המצלמה כבויה', en: 'Camera off' },
  muted: { he: 'מושתק', en: 'Muted' },
} satisfies Record<string, L>;

const pad = (n: number) => String(n).padStart(2, '0');

/** The lounge layer shows only toward the edges of the video frame. */
const LOUNGE_MASK = 'radial-gradient(ellipse 46% 52% at 50% 44%, transparent 45%, rgba(0,0,0,0.85) 85%, #000 100%)';

function Silhouette({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <circle cx="12" cy="8.5" r="4" />
      <path d="M4 20.5c.9-4 4-6.3 8-6.3s7.1 2.3 8 6.3" />
    </svg>
  );
}

/** Soft two-tone ring (Web Audio). Starts from the tap that opened the call, so mobile browsers allow it. */
function useRingTone(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const AC = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    let ctx: AudioContext;
    try {
      ctx = new AC();
    } catch {
      return;
    }
    ctx.resume?.();
    const out = ctx.createGain();
    out.gain.value = 0.12;
    out.connect(ctx.destination);
    const t0 = ctx.currentTime + 0.05;
    [0, 1.3].forEach((offset) => {
      [659.25, 830.61].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        const at = t0 + offset + i * 0.18;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.9, at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.75);
        o.connect(g).connect(out);
        o.start(at);
        o.stop(at + 0.8);
      });
    });
    return () => {
      ctx.close().catch(() => undefined);
    };
  }, [active]);
}

/** Front-camera preview for the PiP window; falls back to the user's photo when unavailable or denied. */
function useFrontCamera(enabled: boolean) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) return;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 640 } }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => undefined);
        }
        setLive(true);
      })
      .catch(() => setLive(false));
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  useEffect(() => {
    streamRef.current?.getVideoTracks().forEach((t) => (t.enabled = enabled));
  }, [enabled, live]);

  return { videoRef, live };
}

function CamIcon({ off }: { off?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h8A2.5 2.5 0 0 1 16 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-8A2.5 2.5 0 0 1 3 16.5v-9Zm14 2.6 3.4-2.3c.7-.5 1.6 0 1.6.8v6.8c0 .8-.9 1.3-1.6.8L17 13.9v-3.8Z" />
      {off && <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    </svg>
  );
}
function MicIcon({ off }: { off?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.9} aria-hidden>
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" strokeLinecap="round" />
      {off && <path d="M4 4l16 16" strokeLinecap="round" strokeWidth={2.2} />}
    </svg>
  );
}
function AudioBars() {
  return (
    <span className="flex h-3.5 items-center gap-[2px]" aria-hidden>
      {[0.5, 1, 0.7, 0.9].map((h, i) => (
        <span
          key={i}
          className="w-[2px] rounded-full bg-[#D4AF6A] animate-eq"
          style={{ height: `${h * 100}%`, animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  );
}

/** Warm bokeh lights drifting over the portrait (night-lounge ambience). */
function Bokeh() {
  const dots = [
    [12, 10, 10, 0], [28, 6, 7, 0.8], [46, 12, 9, 1.6], [70, 8, 8, 0.4], [86, 16, 11, 1.2],
    [8, 34, 8, 2.0], [92, 38, 9, 0.6], [18, 52, 6, 1.4], [80, 56, 7, 2.4],
  ];
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {dots.map(([x, y, s, d], i) => (
        <span
          key={i}
          className="absolute rounded-full bg-[#FFD08A] mix-blend-screen blur-[3px] animate-twinkle"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, opacity: 0.55, animationDelay: `${d}s` }}
        />
      ))}
    </div>
  );
}

export function LiveDateFlow({ profile, onClose, onMessage }: { profile: Profile; onClose: () => void; onMessage: () => void }) {
  const { l, dir } = useI18n();
  const { photo } = useMe();
  const [stage, setStage] = useState<'ringing' | 'connecting' | 'live' | 'confirmed'>('ringing');
  const [secondsLeft, setSecondsLeft] = useState(CALL_SECONDS);
  const [camOn, setCamOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [placeId, setPlaceId] = useState<PlaceOption['id']>('cafe');
  const [copied, setCopied] = useState(false);
  const code = useMemo(() => `#VS-${1000 + Math.floor(Math.random() * 9000)}`, []);
  const place = PLACES.find((p) => p.id === placeId)!;
  const portrait = profile.portrait ?? profile.photo;
  const name = l(profile.name);
  const hours = `${START_LABEL} - 00:00`;

  useRingTone(stage === 'ringing');

  useEffect(() => {
    if (stage !== 'ringing') return;
    const id = setTimeout(() => setStage('connecting'), RING_MS);
    return () => clearTimeout(id);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'connecting') return;
    const id = setTimeout(() => setStage('live'), CONNECT_MS);
    return () => clearTimeout(id);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'live') return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [stage]);

  // Date time: the next half hour, at least 45 minutes from now
  const when = useMemo(() => {
    const d = new Date(Date.now() + 45 * 60000);
    d.setMinutes(d.getMinutes() < 30 ? 30 : 60, 0, 0);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }, []);

  /* ---------------- Ringing ---------------- */
  if (stage === 'ringing') {
    return (
      <div dir={dir} className="relative flex min-h-full flex-col items-center justify-center overflow-hidden px-6 py-10 text-center animate-fade-in">
        {portrait && (
          <img src={portrait} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-45 blur-2xl" />
        )}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(58,36,16,0.35),rgba(6,4,10,0.92)_70%)]" />

        <div className="relative grid place-items-center">
          {[0, 0.6, 1.2].map((d) => (
            <span
              key={d}
              aria-hidden
              className="absolute size-36 rounded-full border border-[#D4AF6A]/60 animate-ring-pulse"
              style={{ animationDelay: `${d}s` }}
            />
          ))}
          <span className="relative block size-36 overflow-hidden rounded-full border-2 border-[#D4AF6A] shadow-[0_0_40px_-6px_rgba(212,175,106,0.7)]">
            {portrait ? (
              <img src={portrait} alt="" className="size-full object-cover" />
            ) : (
              <span className="grid size-full place-items-center bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-5xl font-bold">{name[0]}</span>
            )}
          </span>
        </div>

        <p className="relative mt-10 text-[22px] font-semibold text-white">
          {l(TXT.calling)} {name}
          <span className="inline-flex w-6 justify-start">
            <span className="animate-pulse">…</span>
          </span>
        </p>
        <p className="relative mt-1.5 text-sm text-[#CDBB9C]">{l(TXT.connecting)}</p>
        <span className="relative mt-4 rounded-full border border-[#D4AF6A]/45 bg-black/40 px-3 py-1 text-xs font-semibold tracking-wide text-[#F0DDB4]" dir="ltr">
          LIVE • {hours}
        </span>

        <button
          onClick={onClose}
          className="relative mt-12 grid size-14 place-items-center rounded-full border border-white/15 bg-[#5A1E1A]/80 text-white shadow-[0_0_18px_-4px_rgba(160,40,30,0.7)] backdrop-blur"
          aria-label={l(TXT.cancel)}
        >
          <svg viewBox="0 0 24 24" className="size-6 rotate-[135deg]" fill="currentColor" aria-hidden>
            <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" />
          </svg>
        </button>
        <span className="relative mt-2 text-xs text-muted">{l(TXT.cancel)}</span>
      </div>
    );
  }

  /* ---------------- She answered: connecting ---------------- */
  if (stage === 'connecting') {
    return <ConnectingOverlay profile={profile} callLabel={`${pad(Math.floor(CALL_SECONDS / 60))}:${pad(CALL_SECONDS % 60)}`} />;
  }

  /* ---------------- Confirmed ---------------- */
  if (stage === 'confirmed') {
    const copy = () => {
      navigator.clipboard?.writeText(code).catch(() => undefined);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    };
    return (
      <div dir={dir} className="relative min-h-full overflow-hidden px-5 pb-8 pt-8 text-center animate-fade-in">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgba(212,175,106,0.22),transparent_70%)]" />
        {/* Confetti sparkles */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {[[10, 8], [24, 20], [40, 6], [62, 14], [80, 6], [90, 22], [16, 34], [86, 36], [50, 26]].map(([x, y], i) => (
            <span key={i} className="absolute text-[#F0DDB4] animate-twinkle" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.25}s`, fontSize: 10 + (i % 3) * 4 }}>
              ✦
            </span>
          ))}
        </div>

        {/* You + them */}
        <div className="relative mx-auto flex w-fit items-center" dir="ltr">
          <span className="block size-20 overflow-hidden rounded-full border-2 border-[#D4AF6A] bg-[linear-gradient(180deg,#7A4E24,#3A2410)] shadow-[0_0_24px_-6px_rgba(212,175,106,0.7)]">
            {photo ? <img src={photo} alt="" className="size-full object-cover" /> : <span className="grid size-full place-items-center"><Silhouette className="size-11 text-[#F0DDB4]/70" /></span>}
          </span>
          <span className="z-10 -mx-3 grid size-10 place-items-center rounded-full border border-[#D4AF6A]/70 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-lg shadow-lg animate-pop">
            ❤️
          </span>
          <span className="block size-20 overflow-hidden rounded-full border-2 border-[#D4AF6A] shadow-[0_0_24px_-6px_rgba(212,175,106,0.7)]">
            {portrait && <img src={profile.photo ?? portrait} alt="" className="size-full object-cover" />}
          </span>
        </div>

        <h1 className="relative mt-5 text-[28px] font-bold text-white animate-pop">{l(TXT.gotDate)}</h1>
        <p className="relative mt-1 text-sm text-[#CDBB9C]">
          {l(TXT.with)}
          {name} • {l(TXT.tonight)} {when}
        </p>

        {/* Details card */}
        <div className="relative mx-auto mt-6 max-w-sm overflow-hidden rounded-2xl border border-[#D4AF6A]/45 bg-[linear-gradient(180deg,#7A4E24_0%,#4A2E14_50%,#3A2410_100%)] text-start shadow-[0_18px_40px_-20px_rgba(160,112,58,0.8)]">
          <div className="flex items-center gap-3 border-b border-[#D4AF6A]/25 p-4">
            <span className="grid size-12 place-items-center rounded-xl border border-[#D4AF6A]/50 bg-black/30 text-2xl">{place.emoji}</span>
            <div className="min-w-0">
              <p className="text-[11px] text-[#CDBB9C]">{l(TXT.place)} • {l(place.kind)}</p>
              <p className="truncate text-[17px] font-bold text-white">{l(place.venue)}</p>
              <p className="truncate text-xs text-[#CDBB9C]">{l(place.area)}</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 border-b border-[#D4AF6A]/25">
            <div className="p-3">
              <dt className="text-[11px] text-[#CDBB9C]">{l(TXT.perk)}</dt>
              <dd className="mt-0.5 text-[15px] font-semibold text-[#F0DDB4]">🎁 {l(place.perk)}</dd>
            </div>
            <div className="border-s border-[#D4AF6A]/20 p-3">
              <dt className="text-[11px] text-[#CDBB9C]">{l(TXT.when)}</dt>
              <dd className="mt-0.5 text-[15px] font-semibold text-white">
                {l(TXT.tonight)} • <span dir="ltr">{when}</span>
              </dd>
            </div>
          </dl>
          {/* Coupon */}
          <div className="p-4">
            <p className="text-[11px] text-[#CDBB9C]">{l(TXT.coupon)}</p>
            <div className="mt-1.5 flex items-center justify-between gap-3 rounded-xl border border-dashed border-[#D4AF6A]/70 bg-black/35 px-4 py-2.5">
              <span className="font-mono text-xl font-bold tracking-[0.12em] text-[#F6E3B8]" dir="ltr">
                {code}
              </span>
              <button onClick={copy} className="rounded-full border border-[#D4AF6A]/60 px-3 py-1 text-xs font-semibold text-[#F0DDB4]">
                {copied ? l(TXT.copied) : l(TXT.copy)}
              </button>
            </div>
            <p className="mt-2 text-[11px] text-[#CDBB9C]">{l(TXT.couponHint)}</p>
          </div>
        </div>

        <div className="relative mx-auto mt-6 grid max-w-sm gap-2.5">
          <button onClick={onMessage} className="rounded-full btn-neon py-3 text-[15px] font-semibold">
            💬 {l(TXT.message)} · {name}
          </button>
          <button onClick={onClose} className="rounded-full border border-white/12 bg-white/[0.05] py-2.5 text-sm font-medium text-ivory-dim">
            {l(TXT.back)}
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- Live call ---------------- */
  return (
    <LiveCall
      profile={profile}
      portrait={portrait}
      hours={hours}
      secondsLeft={secondsLeft}
      camOn={camOn}
      micOn={micOn}
      setCamOn={setCamOn}
      setMicOn={setMicOn}
      placeId={placeId}
      setPlaceId={setPlaceId}
      onYes={() => setStage('confirmed')}
      onNo={onClose}
    />
  );
}

function LiveCall(props: {
  profile: Profile;
  portrait?: string;
  hours: string;
  secondsLeft: number;
  camOn: boolean;
  micOn: boolean;
  setCamOn: (v: boolean) => void;
  setMicOn: (v: boolean) => void;
  placeId: PlaceOption['id'];
  setPlaceId: (id: PlaceOption['id']) => void;
  onYes: () => void;
  onNo: () => void;
}) {
  const { profile, portrait, hours, secondsLeft, camOn, micOn, setCamOn, setMicOn, placeId, setPlaceId, onYes, onNo } = props;
  const { l, dir } = useI18n();
  const { photo } = useMe();
  const { videoRef, live } = useFrontCamera(camOn);
  const mm = pad(Math.floor(secondsLeft / 60));
  const ss = pad(secondsLeft % 60);

  return (
    <div dir={dir} className="flex min-h-full flex-col animate-fade-in">
      {/* Video stage */}
      <div className="relative min-h-[420px] flex-1 overflow-hidden bg-ink-950">
        {portrait && <img src={portrait} alt={l(profile.name)} className="absolute inset-0 size-full object-cover object-[center_20%]" />}
        {/* Night-lounge ambience: a blurred warm bar interior blended in around the edges; the face stays clean */}
        <img
          src="/images/places/aria.jpg"
          alt=""
          aria-hidden
          className="absolute inset-0 size-full scale-110 object-cover opacity-80 blur-[4px]"
          style={{ WebkitMaskImage: LOUNGE_MASK, maskImage: LOUNGE_MASK }}
        />
        {/* Warm night-lounge grade */}
        <div className="absolute inset-0 mix-blend-soft-light bg-[linear-gradient(180deg,rgba(255,160,80,0.45),rgba(120,60,20,0.4))]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,transparent_45%,rgba(10,6,4,0.55)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,4,10,0.55)_0%,rgba(6,4,10,0)_22%,rgba(6,4,10,0)_55%,rgba(6,4,10,0.7)_100%)]" />
        <Bokeh />

        {/* LIVE badge */}
        <span
          className="absolute left-1/2 top-2.5 -translate-x-1/2 rounded-full border border-[#D4AF6A]/60 bg-black/55 px-3 py-1 text-xs font-semibold tracking-wide text-[#F0DDB4] backdrop-blur-md"
          dir="ltr"
        >
          LIVE • {hours}
        </span>

        {/* Timer (top-left) */}
        <span
          className="absolute left-3 top-12 flex items-center gap-1.5 rounded-full border border-[#D4AF6A]/40 bg-black/50 px-3 py-1 text-sm font-medium text-ivory-dim backdrop-blur-md"
          dir="rtl"
        >
          <span>⏱️</span>
          {l(TXT.left)} <span className="font-semibold tabular-nums text-white" dir="ltr">{mm}:{ss}</span>
        </span>

        {/* Picture-in-picture: your front camera (top-right) */}
        <div className="absolute right-3 top-12 h-32 w-24 overflow-hidden rounded-xl border border-[#D4AF6A]/70 bg-ink-800 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.8)]">
          <video ref={videoRef} muted playsInline autoPlay className={`size-full -scale-x-100 object-cover ${live && camOn ? '' : 'hidden'}`} />
          {(!live || !camOn) &&
            (photo && camOn ? (
              <img src={photo} alt="" className="size-full object-cover" />
            ) : (
              <span className="grid size-full place-items-center bg-[linear-gradient(180deg,#2A1D12,#110B18)] text-center text-[10px] text-muted">
                {camOn ? <Silhouette className="size-10 text-[#D4AF6A]/50" /> : l(TXT.camOff)}
              </span>
            ))}
          <span className="absolute bottom-1 right-1.5 text-[11px] font-semibold text-white drop-shadow">{l(TXT.you)}</span>
        </div>

        {/* Bottom glass panel */}
        <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-[#D4AF6A]/30 bg-[rgba(30,20,14,0.55)] p-3 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-sm">
              <AudioBars />
              <span className="truncate">
                <b className="font-semibold text-white">
                  {l(profile.name)}, {profile.age}
                </b>
                <span className="text-ivory-soft"> • {l(TXT.city)} ✨</span>
              </span>
            </span>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={() => setCamOn(!camOn)}
                aria-pressed={!camOn}
                aria-label="camera"
                className={`grid size-10 place-items-center rounded-full border backdrop-blur ${camOn ? 'border-white/15 bg-white/10 text-white' : 'border-[#D4AF6A]/60 bg-[#3A2410] text-[#F0DDB4]'}`}
              >
                <CamIcon off={!camOn} />
              </button>
              <button
                onClick={() => setMicOn(!micOn)}
                aria-pressed={!micOn}
                aria-label="microphone"
                className={`grid size-10 place-items-center rounded-full border backdrop-blur ${micOn ? 'border-white/15 bg-white/10 text-white' : 'border-[#D4AF6A]/60 bg-[#3A2410] text-[#F0DDB4]'}`}
              >
                <MicIcon off={!micOn} />
              </button>
            </div>
          </div>
          <div className="my-2.5 h-px bg-[#D4AF6A]/20" />
          <p className="text-center text-[16px] font-semibold text-white">{l(TXT.ask)}</p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <button
              onClick={onYes}
              className="rounded-xl border border-[#D4AF6A]/70 bg-[linear-gradient(180deg,#7A4E24_0%,#5A3818_55%,#3A2410_100%)] py-2.5 text-[15px] font-bold text-white shadow-[0_0_18px_-6px_rgba(212,175,106,0.7),inset_0_1px_0_rgba(255,236,200,0.18)] active:scale-[0.98]"
            >
              ❤️ {l(TXT.yes)}
            </button>
            <button
              onClick={onNo}
              className="rounded-xl border border-white/15 bg-white/[0.08] py-2.5 text-[15px] font-medium text-ivory-dim backdrop-blur active:scale-[0.98]"
            >
              ✕ {l(TXT.no)}
            </button>
          </div>
        </div>
      </div>

      {/* Instant place picker */}
      <section className="px-3 pb-3 pt-3">
        <h2 className="px-1 text-[15px] font-semibold text-white">
          {l(TXT.pick)} <span className="font-normal text-ivory-soft">{l(TXT.pickHint)}</span>
        </h2>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1" role="radiogroup">
          {PLACES.map((p) => {
            const active = p.id === placeId;
            return (
              <button
                key={p.id}
                role="radio"
                aria-checked={active}
                onClick={() => setPlaceId(p.id)}
                className={`shrink-0 rounded-xl border px-4 py-2 text-start transition ${
                  active
                    ? 'border-[#D4AF6A] bg-[linear-gradient(180deg,#7A4E24,#3A2410)] shadow-[0_0_14px_-4px_rgba(212,175,106,0.7)]'
                    : 'border-white/12 bg-white/[0.04]'
                }`}
              >
                <span className="block text-[15px] font-semibold text-white">
                  {p.emoji} {l(p.kind)}
                </span>
                <span className={`block text-xs ${active ? 'text-[#F0DDB4]' : 'text-ivory-soft'}`}>{l(p.perk)}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
