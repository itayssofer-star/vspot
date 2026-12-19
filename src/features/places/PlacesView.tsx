import { useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import type { L } from '../../types';
import type { StringKey } from '../../i18n/strings';
import { formatDuration } from '../../utils/format';
import { VENUES, venuePhotoUrl } from '../../data/venues';
import { spotById } from '../../data/spots';
import { SafeImg } from '../../components/SafeImg';
import { localize } from '../../i18n/content';
import type { VenueCategory } from '../../types';

type PlaceCategory = 'rooftops' | 'cocktail' | 'secret' | 'dinner';

interface Place {
  id: string;
  /** Brand names stay as written in every language; partner venues carry a localized name. */
  name: string | L;
  /** Monogram badge: big initial + small wordmark. */
  mark: string;
  word: string;
  photo: string;
  subtitle: L;
  perk: L;
  couples: number;
  categories: PlaceCategory[];
  featured?: boolean;
}

/** Card photos: public/images/places (from the owner's design reference) and public/images/hotspots (Unsplash). */
const CURATED: Place[] = [
  {
    id: 'prime', name: 'PRIME Rooftop', mark: 'P', word: 'PRIME', photo: '/images/places/prime.jpg', couples: 42,
    categories: ['rooftops'], featured: true,
    subtitle: { en: 'Japanese & Lounge • Rothschild Blvd', he: 'יפני ולאונג׳ • שד׳ רוטשילד' },
    perk: { en: '1+1 on cocktails', he: '1+1 על קוקטיילים' },
  },
  {
    id: 'aria', name: 'ARIA Lounge', mark: 'A', word: 'ARIA', photo: '/images/places/aria.jpg', couples: 38,
    categories: ['cocktail'],
    subtitle: { en: 'Craft Cocktails • Live DJ', he: 'קוקטיילים • די־ג׳יי חי' },
    perk: { en: '15% off menu', he: '15% הנחה על התפריט' },
  },
  {
    id: 'skyline', name: 'Skyline Rooftop', mark: 'S', word: 'SKYLINE', photo: '/images/places/skyline.jpg', couples: 54,
    categories: ['rooftops', 'dinner'],
    subtitle: { en: 'Pan-Asian • Rooftop Bar', he: 'פאן־אסייתי • בר על הגג' },
    perk: { en: 'Free dessert for two', he: 'קינוח זוגי חינם' },
  },
  {
    id: 'herzog', name: 'Herzog Cocktail Club', mark: 'H', word: 'HERZOG', photo: '/images/places/herzog.jpg', couples: 29,
    categories: ['secret', 'cocktail'],
    subtitle: { en: 'Speakeasy • Dizengoff', he: 'ספיקאיזי • דיזנגוף' },
    perk: { en: 'VIP seating', he: 'ישיבת VIP' },
  },
  {
    id: 'garden', name: 'The Hidden Garden', mark: 'G', word: 'GARDEN', photo: '/images/hotspots/garden.jpg', couples: 33,
    categories: ['secret', 'dinner'],
    subtitle: { en: 'Mediterranean • Sarona', he: 'ים־תיכוני • שרונה' },
    perk: { en: 'Free glass of wine', he: 'כוס יין חינם' },
  },
  {
    id: 'mira', name: 'Mira Beach Lounge', mark: 'M', word: 'MIRA', photo: '/images/hotspots/beach.jpg', couples: 24,
    categories: ['cocktail', 'dinner'],
    subtitle: { en: 'Seafood & Sunset Drinks • Gordon Beach', he: 'פירות ים ודרינק בשקיעה • חוף גורדון' },
    perk: { en: '1+1 on spritz', he: '1+1 על ספריץ' },
  },
];

const CATEGORY_MAP: Record<VenueCategory, { cats: PlaceCategory[]; label: L }> = {
  bar: { cats: ['cocktail'], label: { en: 'Bar', he: 'בר' } },
  restaurant: { cats: ['dinner'], label: { en: 'Restaurant', he: 'מסעדה' } },
  hangout: { cats: ['secret'], label: { en: 'Hangout', he: 'בילוי' } },
};

/** The original Date Perks partner venues (data/venues.ts: Aurum, Skyline Bar, Gefen Wine Bar…), shown as place cards. */
const PARTNERS: Place[] = VENUES.map((v) => {
  const cat = CATEGORY_MAP[v.category];
  const area = spotById(v.spotId)?.name;
  const word = v.name.en.split(/\s+/)[0].toUpperCase().slice(0, 8);
  return {
    id: `venue-${v.id}`,
    name: v.name,
    mark: v.name.en.charAt(0).toUpperCase(),
    word,
    photo: venuePhotoUrl(v.id),
    subtitle: {
      en: [cat.label.en, area?.en, v.hours].filter(Boolean).join(' • '),
      // Keep the hours left-to-right inside Hebrew text (LRI … PDI)
      he: [cat.label.he, area?.he, `⁦${v.hours}⁩`].filter(Boolean).join(' • '),
      ar: [localize(cat.label, 'ar'), area && localize(area, 'ar'), `⁦${v.hours}⁩`].filter(Boolean).join(' • '),
      ru: [localize(cat.label, 'ru'), area && localize(area, 'ru'), v.hours].filter(Boolean).join(' • '),
    },
    perk: v.perk,
    couples: Math.round(v.rating * 7 + v.passPrice / 5),
    categories: v.id === 'skyline' ? ['rooftops', 'cocktail'] : cat.cats,
    featured: v.featured,
  };
});

const PLACES: Place[] = [...CURATED, ...PARTNERS];

const FILTERS: { id: PlaceCategory | 'all'; label: StringKey }[] = [
  { id: 'all', label: 'filterAll' },
  { id: 'rooftops', label: 'filterRooftops' },
  { id: 'cocktail', label: 'filterCocktail' },
  { id: 'secret', label: 'filterSecret' },
  { id: 'dinner', label: 'filterDinner' },
];

/** Date Places tab: curated Tel Aviv nightlife venues with tonight's date perk and live check-ins. */
export function PlacesView() {
  const { t, l } = useI18n();
  const { evening } = useApp();
  const [filter, setFilter] = useState<PlaceCategory | 'all'>('all');
  const places = filter === 'all' ? PLACES : PLACES.filter((p) => p.categories.includes(filter));
  const status = evening.isActive ? t('perksOpenNow') : t('perksOpensIn', { left: formatDuration(t, evening.minutesUntilOpen) });

  return (
    <div className="relative min-h-full pb-6 text-white">
      {/* Soft bronze glow behind the header */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-64"
        style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(160,112,58,0.18), transparent 70%)' }}
      />

      <header className="relative px-5 pt-5 text-center">
        <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-black/40 px-3 py-1 text-xs font-medium text-ivory-dim">
          <svg viewBox="0 0 24 24" className="size-3.5 text-gold" fill="currentColor" aria-hidden>
            <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2Z" />
          </svg>
          {t('area')}
        </span>
        <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-white">{t('placesTitle')}</h1>
        <p className="mt-1.5 text-sm text-ivory-soft">{t('placesSub')}</p>
        <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-[#3A2410]/40 px-3 py-1 text-xs font-semibold text-ivory-dim shadow-[0_0_12px_rgb(var(--c-pink)/0.25)]">
          <span className={`size-1.5 rounded-full ${evening.isActive ? 'bg-pink shadow-[0_0_6px_#B08A55]' : 'bg-muted-dim'}`} />
          {status} • {t('perksTagline')}
        </span>
      </header>

      {/* Filter pills */}
      <div className="no-scrollbar relative mt-5 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.id)}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                active
                  ? 'border-gold/70 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-white shadow-[0_0_12px_-2px_rgb(var(--c-pink)/0.5)]'
                  : 'border-white/10 bg-white/[0.04] text-ivory-soft hover:border-gold/40'
              }`}
            >
              {t(f.label)}
            </button>
          );
        })}
      </div>

      {/* Venue cards */}
      {places.length === 0 ? (
        <p className="px-4 pt-8 text-center text-sm text-muted">{t('noPlaces')}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 px-4 pt-4">
          {places.map((p) => (
            <article
              key={p.id}
              className="overflow-hidden rounded-2xl border border-[#D4AF6A]/40 bg-[linear-gradient(180deg,#7A4E24_0%,#4A2E14_45%,#3A2410_100%)] shadow-[0_14px_30px_-18px_rgba(160,112,58,0.7),inset_0_1px_0_rgba(255,236,200,0.08)] animate-fade-up"
            >
              <div className="relative aspect-[4/3] border-b border-[#D4AF6A]/30">
                <SafeImg src={p.photo} alt="" className="size-full object-cover" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.35)_0%,rgba(0,0,0,0)_35%,rgba(0,0,0,0)_55%,rgba(0,0,0,0.75)_100%)]" />
                {/* Monogram badge */}
                <div className="absolute start-2 top-2 flex size-11 flex-col items-center justify-center rounded-lg border border-[#D4AF6A]/70 bg-[#1A1008]/80 text-[#F0DDB4] backdrop-blur-sm" dir="ltr">
                  <span className="font-serif text-lg leading-none">{p.mark}</span>
                  <span className="mt-0.5 text-[6.5px] font-semibold tracking-[0.12em]">{p.word}</span>
                </div>
                {/* Tonight's perk */}
                {/* Discounts are live only in the evening window (18:00–00:00) */}
                <span
                  className={`absolute inset-x-2 bottom-2 w-fit max-w-[calc(100%-1rem)] rounded-full border px-2 py-0.5 text-[9.5px] font-extrabold uppercase leading-tight tracking-wide ${
                    evening.isActive
                      ? 'border-[#D4AF6A]/55 bg-[linear-gradient(180deg,#7A4E24,#3A2410)] text-white shadow-[0_0_10px_-2px_rgba(160,112,58,0.6)]'
                      : 'border-white/15 bg-black/60 text-white/60'
                  }`}
                >
                  {evening.isActive ? l(p.perk) : <>🔒 {l(p.perk)} · {t('perkLockedUntil')}</>}
                </span>
              </div>
              <div className="p-3">
                <div className="flex items-start gap-1">
                  <h3 className="min-w-0 flex-1 text-[15px] font-bold leading-snug text-white">{typeof p.name === 'string' ? p.name : l(p.name)}</h3>
                  {p.featured && (
                    <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-[#E5C17B]" fill="currentColor" aria-hidden>
                      <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9L12 2.5Z" />
                    </svg>
                  )}
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-[#CDBB9C]">{l(p.subtitle)}</p>
                <span className="mt-2.5 inline-flex rounded-full border border-[#D4AF6A]/45 bg-black/25 px-2 py-1 text-[11px] font-medium leading-tight text-[#F0DDB4]">
                  🔥 {t('couplesCheckingIn', { n: p.couples })}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
