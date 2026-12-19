import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { L } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { useMe } from '../../state/MeContext';
import { profileById } from '../../data/profiles';
import { DEMO_HANGOUTS, normalizeLink, type HangoutType } from '../../data/hangouts';
import { hangoutsApi, postErrorKind, type SharedHangout } from '../../api/hangoutsApi';
import { usePersistentState } from '../../hooks/usePersistentState';
import { SafeImg } from '../../components/SafeImg';
import { PolishedPhoto } from '../../components/PolishedPhoto';
import { avatarGradient } from '../../components/Avatar';

const TYPE_KEY = { party: 'typeParty', meetup: 'typeMeetup' } as const satisfies Record<HangoutType, string>;
/** How often the shared feed refreshes while open. */
const REFRESH_MS = 30_000;

/** One card: a shared invite from /api/hangouts or a built-in demo invite. */
interface Card {
  key: string;
  shared?: SharedHangout;
  demoPosterId?: string;
  title: L | string;
  place: L | string;
  time: string;
  type: HangoutType;
  link?: string;
  createdAt: number;
  going: number;
  iAmGoing: boolean;
  mine: boolean;
}

/**
 * "Hangouts tonight": parties, club guestlists, free-entry nights and spontaneous meetups in Tel Aviv.
 * Invites posted here are shared with every user (Neon via /api/hangouts) until 05:00; demo invites follow them.
 */
export function HangoutsFeed() {
  const { t, l } = useI18n();
  const { sendMessage, openChat } = useApp();
  const { name } = useMe();
  const [shared, setShared] = useState<SharedHangout[] | null>(null);
  const [offline, setOffline] = useState(false);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [demoGoing, setDemoGoing] = usePersistentState<string[]>('hangoutGoing', []);
  const [posting, setPosting] = useState(false);
  const text = (v: L | string) => (typeof v === 'string' ? v : l(v));

  const refresh = useCallback(async () => {
    try {
      setShared(await hangoutsApi.list());
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = window.setInterval(refresh, REFRESH_MS);
    const onVisible = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  const cards: Card[] = [
    ...(shared ?? [])
      .filter((h) => !hiddenIds.includes(h.id))
      .map((h) => ({ key: h.id, shared: h, title: h.title, place: h.place, time: h.time, type: h.type, link: h.link, createdAt: h.createdAt, going: h.going, iAmGoing: h.iAmGoing, mine: h.mine })),
    ...DEMO_HANGOUTS.map((h) => {
      const going = demoGoing.includes(h.id);
      return { key: h.id, demoPosterId: h.posterId, title: h.title, place: h.place, time: h.time, type: h.type, link: h.link, createdAt: h.createdAt, going: h.going + (going ? 1 : 0), iAmGoing: going, mine: false };
    }),
  ];

  const patchShared = (id: string, patch: Partial<SharedHangout>) =>
    setShared((s) => s?.map((h) => (h.id === id ? { ...h, ...patch } : h)) ?? s);

  const imIn = async (c: Card) => {
    if (c.shared) {
      const next = !c.iAmGoing;
      patchShared(c.shared.id, { iAmGoing: next, going: c.going + (next ? 1 : -1) }); // optimistic
      try {
        patchShared(c.shared.id, { going: await hangoutsApi.going(c.shared.id, next) });
      } catch {
        patchShared(c.shared.id, { iAmGoing: c.iAmGoing, going: c.going });
      }
      return;
    }
    if (c.iAmGoing) return setDemoGoing(demoGoing.filter((x) => x !== c.key));
    setDemoGoing([...demoGoing, c.key]);
    // Demo posters are app profiles: tell them and open the chat
    if (c.demoPosterId) {
      sendMessage(c.demoPosterId, { text: t('hangoutJoinMsg', { title: text(c.title) }) });
      openChat(c.demoPosterId);
    }
  };

  const report = async (id: string) => {
    setHiddenIds((h) => [...h, id]);
    try {
      await hangoutsApi.report(id);
    } catch {
      /* hidden locally either way */
    }
  };

  const remove = async (id: string) => {
    setHiddenIds((h) => [...h, id]);
    try {
      await hangoutsApi.remove(id);
      setShared((s) => s?.filter((h) => h.id !== id) ?? s);
    } catch {
      setHiddenIds((h) => h.filter((x) => x !== id));
    }
  };

  return (
    <section className="px-4 pt-4">
      <p className="text-[13.5px] leading-snug text-ivory-soft">{t('hangoutsSub')}</p>

      {/* Gold CTA */}
      <button
        onClick={() => setPosting(true)}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF6A]/70 bg-[linear-gradient(180deg,#8A5A2B_0%,#7A4E24_45%,#3A2410_100%)] py-2.5 text-[15px] font-bold text-[#F6EBD3] shadow-[0_0_20px_-6px_rgba(212,175,106,0.7),inset_0_1px_0_rgba(255,236,200,0.18)] transition active:scale-[0.99]"
      >
        <span className="text-lg leading-none text-[#F4E6CB]">+</span>
        {t('postInvite')}
      </button>
      <p className="mt-1.5 text-center text-[11.5px] text-muted">{offline ? `⚠️ ${t('feedOffline')}` : `🌍 ${t('sharedNote')}`}</p>

      <ul className="mt-3 space-y-3">
        {cards.map((c) => {
          const minutes = Math.max(0, Math.round((Date.now() - c.createdAt) / 60_000));
          return (
            <li
              key={c.key}
              className={`rounded-2xl border bg-[linear-gradient(180deg,rgba(30,24,32,0.9),rgba(16,12,20,0.95))] p-3.5 shadow-[0_10px_28px_-18px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.04)] animate-fade-up ${
                c.mine ? 'border-[#D4AF6A]/40' : 'border-white/[0.09]'
              }`}
            >
              {/* Poster + type badge */}
              <div className="flex items-center gap-2">
                <PosterAvatar card={c} />
                <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ivory-dim">
                  {posterLabel(c, t, l)}
                  <span className="font-normal text-muted"> · {minutes < 1 ? t('postedNow') : t('postedAgo', { m: minutes })}</span>
                </span>
                <TypeBadge type={c.type}>{t(TYPE_KEY[c.type])}</TypeBadge>
              </div>

              <h3 className="mt-2.5 text-[16px] font-bold leading-snug text-white">{text(c.title)}</h3>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-ivory-soft">
                <span dir="ltr">🕘 {c.time}</span>
                <span>📍 {text(c.place)}</span>
                <span className="text-[#E5C17B]">🔥 {t('goingCount', { n: c.going })}</span>
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2">
                {c.link ? (
                  <a
                    href={c.link}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] text-[13px] font-bold text-white transition hover:border-[#D4AF6A]/60 active:scale-[0.98]"
                  >
                    <LinkIcon /> {t('registerLink')}
                  </a>
                ) : (
                  <span className="flex h-9 items-center justify-center rounded-lg border border-white/[0.07] text-[12.5px] text-muted">{t('noLink')}</span>
                )}
                <button
                  onClick={() => imIn(c)}
                  aria-pressed={c.iAmGoing}
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-[13px] font-bold transition active:scale-[0.98] ${
                    c.iAmGoing
                      ? 'border border-[#D4AF6A]/70 bg-[#D4AF6A]/15 text-[#F6E3B8]'
                      : 'border border-[#D4AF6A]/60 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-[#F3E6CC] shadow-[0_0_12px_-4px_rgba(212,175,106,0.6)]'
                  }`}
                >
                  {c.iAmGoing ? t('imInDone') : `🙌 ${t('imIn')}`}
                </button>
              </div>

              {/* Moderation: report others' shared posts, delete your own */}
              {c.shared && (
                <div className="mt-2 flex justify-end">
                  <button
                    onClick={() => (c.mine ? remove(c.shared!.id) : report(c.shared!.id))}
                    className="text-[11.5px] text-muted underline decoration-white/15 underline-offset-2 hover:text-ivory-soft"
                  >
                    {c.mine ? `🗑 ${t('deletePost')}` : `⚑ ${t('reportPost')}`}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {posting && (
        <PostInviteSheet
          posterName={name.trim()}
          onClose={() => setPosting(false)}
          onPosted={(item) => {
            setShared((s) => [item, ...(s ?? [])]);
            setOffline(false);
            setPosting(false);
          }}
        />
      )}
    </section>
  );
}

function posterLabel(c: Card, t: ReturnType<typeof useI18n>['t'], l: ReturnType<typeof useI18n>['l']) {
  if (c.mine) return t('you');
  if (c.shared) return c.shared.posterName || t('guestName');
  const p = c.demoPosterId ? profileById(c.demoPosterId) : undefined;
  return p ? l(p.name) : t('guestName');
}

/** Stable hue from a name, for initials avatars of other users. */
const nameHue = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);

function PosterAvatar({ card }: { card: Card }) {
  const { l } = useI18n();
  const { photo, preset } = useMe();
  const ring = 'size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-[#D4AF6A]/70';

  if (card.mine) {
    return photo ? (
      <PolishedPhoto src={photo} preset={preset} className={`${ring} object-cover`} />
    ) : (
      <span className={`${ring} grid place-items-center bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-[11px] text-[#F3E6CC]`}>★</span>
    );
  }
  if (card.shared) {
    const n = card.shared.posterName || '★';
    return (
      <span className={`${ring} grid place-items-center text-[11px] font-bold text-ivory`} style={{ background: avatarGradient(nameHue(n)) }}>
        {n.charAt(0).toUpperCase()}
      </span>
    );
  }
  const p = card.demoPosterId ? profileById(card.demoPosterId) : undefined;
  if (!p) return <span className={`${ring} bg-ink-700`} />;
  return (
    <span className={ring}>
      <SafeImg
        src={p.photo ?? ''}
        alt=""
        className="size-full object-cover"
        fallback={
          <span className="grid size-full place-items-center text-[11px] font-bold text-ivory" style={{ background: avatarGradient(p.hue) }}>
            {l(p.name).charAt(0)}
          </span>
        }
      />
    </span>
  );
}

function TypeBadge({ type, children }: { type: HangoutType; children: ReactNode }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
        type === 'party'
          ? 'border border-[#D4AF6A]/70 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-[#F6E3B8]'
          : 'border border-[#D4AF6A]/40 bg-black/30 text-[#E5C17B]'
      }`}
    >
      {type === 'party' ? '🎉 ' : '🤝 '}
      {children}
    </span>
  );
}

const LinkIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4 text-[#E5C17B]" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" aria-hidden>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
);

/** Dark modal: title, venue/area, time, type and an optional registration link. Publishes to the shared feed. */
function PostInviteSheet({ posterName, onClose, onPosted }: { posterName: string; onClose: () => void; onPosted: (h: SharedHangout) => void }) {
  const { t, dir } = useI18n();
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [time, setTime] = useState('22:00');
  const [type, setType] = useState<HangoutType>('party');
  const [link, setLink] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (title.trim().length < 3 || place.trim().length < 2) return setError(t('postRequired'));
    if (link.trim() && !normalizeLink(link)) return setError(t('fieldLinkBad'));
    setBusy(true);
    setError(null);
    try {
      onPosted(await hangoutsApi.create({ title: title.trim(), place: place.trim(), time, type, link: link.trim(), posterName }));
    } catch (err) {
      const kind = postErrorKind(err);
      setError(kind === 'rate' ? t('postRateLimited') : kind === 'link' ? t('fieldLinkBad') : kind === 'invalid' ? t('postRequired') : t('postFailed'));
      setBusy(false);
    }
  };

  const field =
    'mt-1 w-full rounded-xl border border-white/12 bg-black/35 px-3 py-2.5 text-[14.5px] text-white placeholder:text-muted-dim outline-none transition focus:border-[#D4AF6A]/70 focus:shadow-[0_0_0_3px_rgba(212,175,106,0.15)]';
  const label = 'block text-[12.5px] font-semibold text-ivory-soft';

  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-md items-end bg-black/65 backdrop-blur-[3px] animate-fade-in" onClick={onClose} dir={dir}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="post-invite-title"
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border-t border-[#D4AF6A]/40 bg-[linear-gradient(180deg,#140E1A_0%,#0B0711_100%)] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-20px_50px_-20px_rgba(212,175,106,0.35)] animate-sheet-up"
      >
        <span className="mx-auto mb-3 block h-1 w-10 rounded-full bg-white/20" />
        <div className="flex items-center justify-between">
          <h2 id="post-invite-title" className="text-[19px] font-bold text-white">
            ✨ {t('postTitle')}
          </h2>
          <button type="button" onClick={onClose} aria-label={t('close')} className="grid size-8 place-items-center rounded-full bg-white/[0.06] text-ivory-soft">
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-3.5">
          <label className={label}>
            {t('fieldTitle')}
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('fieldTitlePh')} maxLength={90} className={field} autoFocus />
          </label>

          <div className="grid grid-cols-[1fr_auto] gap-3">
            <label className={label}>
              {t('fieldPlace')}
              <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder={t('fieldPlacePh')} maxLength={60} className={field} />
            </label>
            <label className={label}>
              {t('fieldTime')}
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={`${field} w-[7.5rem] [color-scheme:dark]`} dir="ltr" required />
            </label>
          </div>

          <fieldset>
            <legend className={label}>{t('fieldType')}</legend>
            <div className="mt-1 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-black/35 p-1 text-[13.5px] font-semibold">
              {(['party', 'meetup'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setType(v)}
                  aria-pressed={type === v}
                  className={`rounded-full py-2 transition ${
                    type === v ? 'border border-[#D4AF6A]/60 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-[#F3E6CC]' : 'text-muted'
                  }`}
                >
                  {v === 'party' ? '🎉 ' : '🤝 '}
                  {t(TYPE_KEY[v])}
                </button>
              ))}
            </div>
          </fieldset>

          <label className={label}>
            {t('fieldLink')}
            <input value={link} onChange={(e) => setLink(e.target.value)} placeholder={t('fieldLinkPh')} inputMode="url" className={field} dir="ltr" />
          </label>
        </div>

        {error && <p className="mt-3 text-[13px] text-danger-soft">{error}</p>}
        <p className="mt-3 text-center text-[11.5px] text-muted">🌍 {t('sharedNote')}</p>

        <button
          type="submit"
          disabled={busy}
          className="mt-3 w-full rounded-xl border border-[#D4AF6A]/70 bg-[linear-gradient(180deg,#8A5A2B_0%,#7A4E24_45%,#3A2410_100%)] py-3 text-[15px] font-bold text-[#F6EBD3] shadow-[0_0_20px_-6px_rgba(212,175,106,0.7)] transition active:scale-[0.99] disabled:opacity-60"
        >
          {busy ? t('publishing') : t('publish')}
        </button>
      </form>
    </div>
  );
}
