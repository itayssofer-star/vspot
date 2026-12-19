import { useState, type ReactNode } from 'react';
import type { L } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { profileById } from '../../data/profiles';
import { venueById } from '../../data/venues';
import { Avatar } from '../../components/Avatar';

/** Tonight's confirmed date (demo data). */
const TONIGHT = {
  profileId: 'maya',
  time: '20:30',
  venue: 'ARIA Lounge',
  area: { en: 'Nahalat Binyamin, Tel Aviv', he: 'נחלת בנימין, תל אביב' } satisfies L,
  perk: { en: '15% off the whole menu • live DJ', he: '15% הנחה על כל התפריט • דיג׳יי חי' } satisfies L,
  code: 'VS-8824-MAYA',
  mapsQuery: 'ARIA Lounge Nahalat Binyamin Tel Aviv',
};

const SAVED: { name: string; perk: L; emoji: string }[] = [
  { name: 'Gefen Wine Bar', perk: { en: 'Free dessert on a date', he: 'קינוח מתנה בדייט' }, emoji: '🍷' },
  { name: 'PRIME Rooftop', perk: { en: '1+1 on cocktails', he: '1+1 על קוקטיילים' }, emoji: '🍸' },
];

const HISTORY: { profileId: string; venue: string; when: L }[] = [
  { profileId: 'noa', venue: 'Gefen Wine Bar', when: { en: 'Last Thursday', he: 'חמישי שעבר' } },
  { profileId: 'tamar', venue: 'Square Jazz Café', when: { en: '2 weeks ago', he: 'לפני שבועיים' } },
  { profileId: 'shira', venue: 'Skyline Bar', when: { en: 'Last month', he: 'בחודש שעבר' } },
];

const card = 'rounded-2xl border border-[#D4AF6A]/25 bg-[linear-gradient(180deg,rgba(26,18,34,0.9),rgba(11,7,17,0.95))]';

/**
 * "My dates" hub (V SPOT medallion tab): tonight's VIP date pass with the waiter coupon, a history toggle,
 * and saved perks. Plain obsidian/bronze cards: no photo backgrounds.
 */
export function MyDatesView() {
  const { t, l } = useI18n();
  const { openChat, setTab, passes } = useApp();
  const [view, setView] = useState<'tonight' | 'history'>('tonight');
  const date = profileById(TONIGHT.profileId)!;
  const activePasses = passes.filter((p) => p.status === 'active');

  return (
    <div className="space-y-4 p-4 pb-6">
      <header>
        <h1 className="flex items-center gap-2 text-[22px] font-bold">
          <span className="grid size-8 place-items-center rounded-lg border border-[#D4AF6A]/40 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-gold">
            <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round">
              <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
              <path d="M8 3v4M16 3v4M3.5 10h17" />
              <path d="M12 17.2s-2.6-1.6-2.6-3.3a1.4 1.4 0 0 1 2.6-.7 1.4 1.4 0 0 1 2.6.7c0 1.7-2.6 3.3-2.6 3.3Z" fill="currentColor" stroke="none" />
            </svg>
          </span>
          {t('hubTitle')}
        </h1>
        <p className="mt-1 text-sm text-ivory-soft">{t('hubSub')}</p>
      </header>

      {/* Tonight / history toggle */}
      <div className="grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-ink-900/80 p-1 text-sm font-semibold">
        {(['tonight', 'history'] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            aria-pressed={view === v}
            className={`rounded-full py-2 transition ${
              view === v
                ? 'border border-[#D4AF6A]/60 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-[#F3E6CC] shadow-[0_0_14px_-4px_rgba(212,175,106,0.6)]'
                : 'text-muted hover:text-ivory-dim'
            }`}
          >
            {v === 'tonight' ? t('hubTonight', { n: 1 }) : t('hubHistory')}
          </button>
        ))}
      </div>

      {view === 'tonight' ? (
        /* VIP confirmed date pass */
        <article className="relative overflow-hidden rounded-3xl border border-[#D4AF6A]/50 bg-[linear-gradient(180deg,rgba(122,78,36,0.32)_0%,rgba(58,36,16,0.5)_45%,rgba(20,12,8,0.9)_100%)] shadow-[0_0_28px_-10px_rgba(212,175,106,0.55)] animate-fade-up">
          <div className="border-b border-[#D4AF6A]/25 px-4 py-3 text-[15px] font-bold" >
            ✨ {t('hubConfirmed', { time: TONIGHT.time })}
          </div>
          <div className="flex items-center gap-3 px-4 py-4">
            <div className="min-w-0 flex-1">
              <p className="text-xl font-bold">
                {l(date.name)}, {date.age}
              </p>
              <p className="mt-0.5 truncate text-sm text-ivory-soft">
                <span dir="ltr">{TONIGHT.venue}</span> • {l(TONIGHT.area)}
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF6A]/40 bg-black/30 px-2 py-1 text-xs font-semibold text-gold">
                🎁 {l(TONIGHT.perk)}
              </span>
            </div>
            <div className="relative shrink-0 rounded-full p-[2px] bg-[linear-gradient(135deg,#F4E6CB,#D4AF6A,#7A4E24)] shadow-[0_0_16px_rgba(212,175,106,0.45)]">
              <span className="block rounded-full bg-ink-900 p-[2px]">
                <Avatar profile={date} size="lg" />
              </span>
              <span className="absolute -bottom-1 -start-1 grid size-7 place-items-center rounded-full border border-[#D4AF6A]/70 bg-ink-900 text-[13px] text-gold">♡</span>
            </div>
          </div>

          {/* Ticket perforation */}
          <div className="relative mx-0 border-t border-dashed border-[#D4AF6A]/35">
            <span className="absolute -start-3 -top-3 size-6 rounded-full border border-[#D4AF6A]/50 bg-ink-950" />
            <span className="absolute -end-3 -top-3 size-6 rounded-full border border-[#D4AF6A]/50 bg-ink-950" />
          </div>

          <div className="space-y-3 p-4">
            <div className="rounded-2xl border border-[#D4AF6A]/35 bg-black/30 px-4 py-3 text-center">
              <p className="text-xs text-ivory-soft">{t('hubCodeLabel')}</p>
              <p className="mt-1 flex items-center justify-center gap-2 font-mono text-[22px] font-bold tracking-wider text-gold" dir="ltr">
                {TONIGHT.code}
                <svg viewBox="0 0 24 24" className="size-5 opacity-80" fill="none" stroke="currentColor" strokeWidth={1.6}>
                  <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" strokeLinecap="round" />
                  <rect x="8" y="8" width="3" height="3" /><rect x="13" y="8" width="3" height="3" /><rect x="8" y="13" width="3" height="3" /><path d="M13 13h3v3" />
                </svg>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => openChat(TONIGHT.profileId)}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#D4AF6A]/45 bg-black/30 py-2.5 text-sm font-semibold text-ivory-dim transition active:scale-[0.98]"
              >
                <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={1.7}>
                  <path d="M12 4.5c4.7 0 8 3 8 6.8s-3.3 6.8-8 6.8c-.9 0-1.8-.1-2.6-.3L5 19.5l1.2-3.3C4.8 14.9 4 13.2 4 11.3 4 7.5 7.3 4.5 12 4.5Z" strokeLinejoin="round" />
                </svg>
                {t('hubOpenChat')}
              </button>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(TONIGHT.mapsQuery)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl border border-[#D4AF6A]/60 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] py-2.5 text-sm font-semibold text-[#F3E6CC] shadow-[0_0_14px_-4px_rgba(212,175,106,0.55)] transition active:scale-[0.98]"
              >
                <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinejoin="round">
                  <path d="m3.5 6.5 5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2v-13ZM9 4.5v13M15 6.5v13" />
                </svg>
                {t('hubNavigate')}
              </a>
            </div>
          </div>
        </article>
      ) : (
        <ul className="space-y-2 animate-fade-up">
          {HISTORY.map((h) => {
            const p = profileById(h.profileId);
            if (!p) return null;
            return (
              <li key={h.profileId} className={`${card} flex items-center gap-3 p-3`}>
                <Avatar profile={p} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {l(p.name)}, {p.age}
                  </p>
                  <p className="truncate text-xs text-ivory-soft">
                    <span dir="ltr">{h.venue}</span> • {l(h.when)}
                  </p>
                </div>
                <button onClick={() => openChat(p.id)} className="rounded-full border border-[#D4AF6A]/40 px-3 py-1 text-xs font-semibold text-gold">
                  {t('hubOpenChat')}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Saved perks: icon tiles only, no photo backgrounds */}
      <section>
        <h2 className="mb-2 text-lg font-bold">{t('hubSaved')}</h2>
        <div className="grid grid-cols-2 gap-3">
          {SAVED.map((s) => (
            <PerkTile key={s.name} emoji={s.emoji} title={<span dir="ltr">{s.name}</span>} sub={l(s.perk)} onClick={() => setTab('places')} />
          ))}
          {activePasses.map((p) => {
            const v = venueById(p.venueId);
            return v ? <PerkTile key={p.id} emoji={v.emoji} title={l(v.name)} sub={t('hubPass', { code: p.code })} onClick={() => setTab('places')} /> : null;
          })}
        </div>
      </section>

      {/* Approved calls & call history (the old Dates tab) */}
      <button onClick={() => setTab('dates')} className={`${card} flex w-full items-center gap-3 p-3 text-start transition active:scale-[0.99]`}>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#D4AF6A]/35 bg-[linear-gradient(160deg,#7A4E24,#3A2410)] text-lg">📞</span>
        <span className="flex-1 text-[14.5px] font-semibold text-white">{t('callsShortcut')}</span>
        <span aria-hidden className="text-gold rtl:rotate-180">›</span>
      </button>

      <p className="flex items-center justify-center gap-2 rounded-xl border border-[#D4AF6A]/20 bg-[linear-gradient(90deg,rgba(58,36,16,0.15),rgba(122,78,36,0.3),rgba(58,36,16,0.15))] px-3 py-2 text-xs text-gold">
        ✓ {t('hubValid')}
      </p>
    </div>
  );
}

function PerkTile({ emoji, title, sub, onClick }: { emoji: string; title: ReactNode; sub: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`${card} flex items-center gap-2.5 p-3 text-start transition active:scale-[0.98]`}>
      <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#D4AF6A]/35 bg-[linear-gradient(160deg,#7A4E24,#3A2410)] text-xl">
        {emoji}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{title}</span>
        <span className="block truncate text-xs text-ivory-soft">{sub}</span>
      </span>
    </button>
  );
}
