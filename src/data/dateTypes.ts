import type { DateType, DateTypeId } from '../types';

export const DATE_TYPES: DateType[] = [
  {
    id: 'coffee', emoji: '☕', colors: ['#f59e0b', '#7c2d12'],
    name: { en: 'Coffee date', he: 'דייט קפה' },
    short: { en: 'Coffee', he: 'קפה' },
    desc: { en: 'Easy and short, ~45 min', he: 'קליל וקצר, כ־45 דק׳' },
  },
  {
    id: 'horses', emoji: '🐎', colors: ['#84cc16', '#c2410c'],
    name: { en: 'Horse farm date', he: 'דייט בחוות סוסים' },
    short: { en: 'Horse farm', he: 'חוות סוסים' },
    desc: { en: 'Sunset ride outside the city', he: 'רכיבה בשקיעה מחוץ לעיר' },
  },
  {
    id: 'beach', emoji: '🌅', colors: ['#38bdf8', '#f472b6'],
    name: { en: 'Beach sunset walk', he: 'הליכה בחוף' },
    short: { en: 'Beach walk', he: 'הליכה בחוף' },
    desc: { en: 'Barefoot by the sea', he: 'יחפים ליד הים' },
  },
  {
    id: 'drinks', emoji: '🍸', colors: ['#a78bfa', '#db2777'],
    name: { en: 'Cocktails', he: 'קוקטיילים' },
    short: { en: 'Cocktails', he: 'קוקטיילים' },
    desc: { en: 'A drink at a partner bar', he: 'משקה בבר שותף' },
  },
];

export const dateTypeById = (id: DateTypeId) => DATE_TYPES.find((d) => d.id === id)!;
