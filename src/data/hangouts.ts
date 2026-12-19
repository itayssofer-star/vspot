import type { L } from '../types';

export type HangoutType = 'party' | 'meetup';

/** A localized text in all four languages (demo content). */
type L4 = L & { ar: string; ru: string };

export interface Hangout {
  id: string;
  /** Demo posters are app profiles; the user's own posts have no profile. */
  posterId?: string;
  mine?: boolean;
  /** Demo text is localized; text the user typed is shown as written. */
  title: L4 | string;
  place: L4 | string;
  /** "23:00" style start time. */
  time: string;
  type: HangoutType;
  /** Optional registration / guestlist / WhatsApp link (already normalized to a full URL). */
  link?: string;
  going: number;
  createdAt: number;
}

const ago = (min: number) => Date.now() - min * 60_000;
/** A Google Maps search for the venue: a real, useful link that doesn't stand in for any venue's own guestlist. */
const maps = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
/** Opens WhatsApp with a ready message (no number: the user picks who to send it to). */
const wa = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

/** Demo invites so "Hangouts tonight" looks alive immediately. */
export const DEMO_HANGOUTS: Hangout[] = [
  {
    id: 'h-rothschild', posterId: 'omer', type: 'party', time: '23:00', going: 18, createdAt: ago(6),
    title: {
      en: 'Friday line on Rothschild — free entry until 23:00',
      he: 'ליין שישי ברוטשילד — כניסה חינם עד 23:00',
      ar: 'ليلة الجمعة في روتشيلد — دخول مجاني حتى 23:00',
      ru: 'Пятничная вечеринка на Ротшильда — бесплатный вход до 23:00',
    },
    place: { en: 'Rothschild Blvd, Tel Aviv', he: 'שדרות רוטשילד, תל אביב', ar: 'جادة روتشيلد، تل أبيب', ru: 'бульвар Ротшильда, Тель-Авив' },
    link: maps('Rothschild Boulevard Tel Aviv'),
  },
  {
    id: 'h-beach', posterId: 'lia', type: 'meetup', time: '21:30', going: 7, createdAt: ago(14),
    title: {
      en: 'Sunset drinks on Gordon Beach — bring a friend',
      he: 'דרינק בשקיעה בחוף גורדון — תביאו חבר/ה',
      ar: 'مشروبات الغروب على شاطئ غوردون — أحضر صديقًا',
      ru: 'Закатные напитки на пляже Гордон — приходите с другом',
    },
    place: { en: 'Gordon Beach, Tel Aviv', he: 'חוף גורדון, תל אביב', ar: 'شاطئ غوردون، تل أبيب', ru: 'пляж Гордон, Тель-Авив' },
    link: wa('Joining the sunset drinks on Gordon Beach tonight?'),
  },
  {
    id: 'h-florentin', posterId: 'yonatan', type: 'party', time: '00:00', going: 26, createdAt: ago(32),
    title: {
      en: 'Techno in a Florentin rooftop — guestlist open',
      he: 'טכנו על גג בפלורנטין — רשימת אורחים פתוחה',
      ar: 'تكنو على سطح في فلورنتين — قائمة الضيوف مفتوحة',
      ru: 'Техно на крыше во Флорентине — гест-лист открыт',
    },
    place: { en: 'Florentin, Tel Aviv', he: 'פלורנטין, תל אביב', ar: 'فلورنتين، تل أبيب', ru: 'Флорентин, Тель-Авив' },
    link: maps('Florentin Tel Aviv'),
  },
  {
    id: 'h-sarona', posterId: 'shira', type: 'meetup', time: '20:00', going: 4, createdAt: ago(48),
    title: {
      en: 'Board games & wine at Sarona — 3 spots left',
      he: 'משחקי קופסה ויין בשרונה — נשארו 3 מקומות',
      ar: 'ألعاب طاولة ونبيذ في سارونا — بقيت 3 أماكن',
      ru: 'Настолки и вино в Сароне — осталось 3 места',
    },
    place: { en: 'Sarona Market, Tel Aviv', he: 'שוק שרונה, תל אביב', ar: 'سوق سارونا، تل أبيب', ru: 'рынок Сарона, Тель-Авив' },
  },
];

/**
 * Turns what the user typed into a link that opens directly: full URLs stay, an Israeli / international phone
 * number becomes a WhatsApp chat, and a bare domain gets https://. Returns undefined for empty or unusable input.
 */
export function normalizeLink(raw: string): string | undefined {
  const v = raw.trim();
  if (!v) return undefined;
  if (/^https?:\/\//i.test(v)) return safeUrl(v);
  const digits = v.replace(/[\s()-]/g, '');
  if (/^\+?\d{9,15}$/.test(digits)) {
    const intl = digits.startsWith('+') ? digits.slice(1) : digits.startsWith('0') ? `972${digits.slice(1)}` : digits;
    return `https://wa.me/${intl}`;
  }
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v)) return safeUrl(`https://${v}`);
  return undefined;
}

function safeUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}
