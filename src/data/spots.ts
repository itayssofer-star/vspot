import type { Spot } from '../types';

/** Evening spots / virtual venues in the demo area (Tel Aviv). x/y are map percentages; the sea is on the west (left). */
export const SPOTS: Spot[] = [
  { id: 'gordon', emoji: '🌊', x: 26, y: 24, name: { en: 'Gordon Beach', he: 'חוף גורדון' }, vibe: { en: 'Barefoot beach bar under the stars', he: 'בר חוף יחפים מתחת לכוכבים' } },
  { id: 'dizengoff', emoji: '⛲', x: 50, y: 28, name: { en: 'Dizengoff Square', he: 'כיכר דיזנגוף' }, vibe: { en: 'Cafés turning into bars', he: 'בתי קפה שהופכים לברים' } },
  { id: 'sarona', emoji: '🌿', x: 76, y: 42, name: { en: 'Sarona Gardens', he: 'שרונה' }, vibe: { en: 'Garden lounges & food market', he: 'לאונג׳ים בגינה ושוק אוכל' } },
  { id: 'rothschild', emoji: '🌇', x: 54, y: 52, name: { en: 'Rothschild Rooftop', he: 'גג רוטשילד' }, vibe: { en: 'Cocktails & house beats', he: 'קוקטיילים ומוזיקת האוס' } },
  { id: 'levinsky', emoji: '🫒', x: 68, y: 70, name: { en: 'Levinsky Market', he: 'שוק לוינסקי' }, vibe: { en: 'Wine bars & late bites', he: 'ברי יין ונשנושים מאוחרים' } },
  { id: 'florentin', emoji: '🍻', x: 46, y: 76, name: { en: 'Florentin Alley', he: 'סמטת פלורנטין' }, vibe: { en: 'Craft beer & street art', he: 'בירה מקומית ואמנות רחוב' } },
  { id: 'jaffa', emoji: '⚓', x: 24, y: 86, name: { en: 'Jaffa Port', he: 'נמל יפו' }, vibe: { en: 'Seaside wine & live music', he: 'יין מול הים ומוזיקה חיה' } },
];

export const spotById = (id: string) => SPOTS.find((s) => s.id === id);
