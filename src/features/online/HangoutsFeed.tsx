import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { L } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { useMe } from '../../state/MeContext';
import { profileById } from '../../data/profiles';
import { DEMO_HANGOUTS, normalizeLink, type Hangout, type HangoutType } from '../../data/hangouts';
import { usePersistentState } from '../../hooks/usePersistentState';
import { makeId } from '../../utils/ids';
import { SafeImg } from '../../components/SafeImg';
import { PolishedPhoto } from '../../components/PolishedPhoto';
import { avatarGradient } from '../../components/Avatar';

const TYPE_KEY = { party: 'typeParty', meetup: 'typeMeetup' } as const satisfies Record<HangoutType, string>;

/**
 * "Hangouts tonight": parties, club guestlists, free-entry nights and spontaneous meetups in Tel Aviv.
 * Anyone can post an invite (kept on this device); each card links straight to registration and has "I'm in".
 */
export function HangoutsFeed() {
  const { t, l } = useI18n();
  const { sendMessage, openChat } = useApp();
  const [mine, setMine] = usePersistentState<Hangout[]>('hangoutPosts', []);
  const [goingIds, setGoingIds] = usePersistentState<string[]>('hangoutGoing', []);
  const [posting, setPosting] = useState(false);
  const all = [...mine, ...DEMO_HANGOUTS];
  const text = (v: L | string) => (typeof v === 'string' ? v : l(v));

  const imIn = (h: Hangout) => {
    const going = goingIds.includes(h.id);
    if (going) {
      setGoingIds(goingIds.filter((x) => x !== h.id));
      return;
    }
    setGoingIds([...goingIds, h.id]);
    // Tell the poster and open the chat with them
    if (h.posterId) {
      sendMessage(h.posterId, { text: t('hangoutJoinMsg', { title: text(h.title) }) });
      openChat(h.posterId);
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

      <ul className="mt-4 space-y-3">
        {all.map((h) => {
          const poster = h.posterId ? profileById(h.posterId) : undefined;
          const going = goingIds.includes(h.id);
          const count = h.going + (going ? 1 : 0);
          const minutes = Math.max(0, Math.round((Date.now() - h.createdAt) / 60_000));
          return (
            <li
              key={h.id}
              className="rounded-2xl border border-white/[0.09] bg-[linear-gradient(180deg,rgba(30,24,32,0.9),rgba(16,12,20,0.95))] p-3.5 shadow-[0_10px_28px_-18px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.04)] animate-fade-up"
            >
              {/* Poster + type badge */}
              <div className="flex items-center gap-2">
                <PosterAvatar posterId={h.posterId} />
                <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ivory-dim">
                  {poster ? l(poster.name) : t('you')}
                  <span className="font-normal text-muted"> · {minutes < 1 ? t('postedNow') : t('postedAgo', { m: minutes })}</span>
                </span>
                <TypeBadge type={h.type}>{t(TYPE_KEY[h.type])}</TypeBadge>
              </div>

              <h3 className="mt-2.5 text-[16px] font-bold leading-snug text-white">{text(h.title)}</h3>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-ivory-soft">
                <span dir="ltr">🕘 {h.time}</span>
                <span>📍 {text(h.place)}</span>
                <span className="text-[#E5C17B]">🔥 {t('goingCount', { n: count })}</span>
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2">
                {h.link ? (
                  <a
                    href={h.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] text-[13px] font-bold text-white transition hover:border-[#D4AF6A]/60 active:scale-[0.98]"
                  >
                    <LinkIcon /> {t('registerLink')}
                  </a>
                ) : (
                  <span className="flex h-9 items-center justify-center rounded-lg border border-white/[0.07] text-[12.5px] text-muted">{t('noLink')}</span>
                )}
                <button
                  onClick={() => imIn(h)}
                  aria-pressed={going}
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-[13px] font-bold transition active:scale-[0.98] ${
                    going
                      ? 'border border-[#4ADE80]/50 bg-[#4ADE80]/10 text-[#86EFAC]'
                      : 'border border-[#D4AF6A]/60 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-[#F3E6CC] shadow-[0_0_12px_-4px_rgba(212,175,106,0.6)]'
                  }`}
                >
                  {going ? t('imInDone') : `🙌 ${t('imIn')}`}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {posting && (
        <PostInviteSheet
          onClose={() => setPosting(false)}
          onPost={(h) => {
            setMine([h, ...mine]);
            setPosting(false);
          }}
        />
      )}
    </section>
  );
}

function PosterAvatar({ posterId }: { posterId?: string }) {
  const { l } = useI18n();
  const { photo, preset } = useMe();
  const p = posterId ? profileById(posterId) : undefined;
  const ring = 'size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-[#D4AF6A]/70';
  if (!p) {
    return photo ? (
      <PolishedPhoto src={photo} preset={preset} className={`${ring} object-cover`} />
    ) : (
      <span className={`${ring} grid place-items-center bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-[11px] text-[#F3E6CC]`}>★</span>
    );
  }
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

/** Dark modal: title, venue/area, time, type and an optional registration link. */
function PostInviteSheet({ onClose, onPost }: { onClose: () => void; onPost: (h: Hangout) => void }) {
  const { t, dir } = useI18n();
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [time, setTime] = useState('22:00');
  const [type, setType] = useState<HangoutType>('party');
  const [link, setLink] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !place.trim()) return setError(t('postRequired'));
    const url = normalizeLink(link);
    if (link.trim() && !url) return setError(t('fieldLinkBad'));
    onPost({ id: makeId(), mine: true, title: title.trim(), place: place.trim(), time, type, link: url, going: 0, createdAt: Date.now() });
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
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={`${field} w-[7.5rem] [color-scheme:dark]`} dir="ltr" />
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
            <input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder={t('fieldLinkPh')}
              inputMode="url"
              className={field}
              dir="ltr"
            />
          </label>
        </div>

        {error && <p className="mt-3 text-[13px] text-danger-soft">{error}</p>}

        <button
          type="submit"
          className="mt-5 w-full rounded-xl border border-[#D4AF6A]/70 bg-[linear-gradient(180deg,#8A5A2B_0%,#7A4E24_45%,#3A2410_100%)] py-3 text-[15px] font-bold text-[#F6EBD3] shadow-[0_0_20px_-6px_rgba(212,175,106,0.7)] transition active:scale-[0.99]"
        >
          {t('publish')}
        </button>
      </form>
    </div>
  );
}
