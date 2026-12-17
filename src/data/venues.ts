import type { Venue } from '../types';

/** Partner venues offering date perks. All names are fictional. */
export const VENUES: Venue[] = [
  {
    id: 'skyline', category: 'bar', spotId: 'rothschild', emoji: '🍸', passPrice: 15, rating: 4.7, distanceKm: 0.6, hours: '19:00–02:00',
    name: { en: 'Skyline Bar', he: 'סקייליין בר' },
    perk: { en: '1+1 on signature cocktails', he: '1+1 על קוקטיילי הבית' },
    details: { en: 'Rooftop bar with a city view. Perk applies to the full signature menu.', he: 'בר על הגג עם נוף לעיר. ההטבה תקפה על כל תפריט הקוקטיילים.' },
  },
  {
    id: 'gefen', category: 'bar', spotId: 'levinsky', emoji: '🍷', passPrice: 20, rating: 4.8, distanceKm: 1.1, hours: '18:00–01:00',
    name: { en: 'Gefen Wine Bar', he: 'בר היין גפן' },
    perk: { en: 'Free tasting flight for two', he: 'מגש טעימות יין זוגי מתנה' },
    details: { en: 'Small-producer wines and late kitchen. Seats at the bar recommended.', he: 'יינות של יצרנים קטנים ומטבח מאוחר. מומלץ לשבת על הבר.' },
  },
  {
    id: 'portgrill', category: 'restaurant', spotId: 'jaffa', emoji: '🍽️', passPrice: 25, rating: 4.6, distanceKm: 3.1, hours: '19:00–00:00',
    name: { en: 'Port Grill', he: 'גריל הנמל' },
    perk: { en: '20% off dinner for two', he: '20% הנחה על ארוחה זוגית' },
    details: { en: 'Seafood and grill by the water. Up to ₪400 bill.', he: 'דגים וגריל ליד המים. עד חשבון של 400 ₪.' },
  },
  {
    id: 'barefoot', category: 'hangout', spotId: 'gordon', emoji: '🏖️', passPrice: 10, rating: 4.4, distanceKm: 2.1, hours: '19:00–03:00',
    name: { en: 'Barefoot Beach Club', he: 'מועדון החוף יחפים' },
    perk: { en: 'Free entry + welcome shot', he: 'כניסה חינם + צ׳ייסר פתיחה' },
    details: { en: 'Sand, DJ and bonfire on weekends.', he: 'חול, די־ג׳יי ומדורה בסופי שבוע.' },
  },
  {
    id: 'alley', category: 'bar', spotId: 'florentin', emoji: '🍺', passPrice: 10, rating: 4.5, distanceKm: 1.4, hours: '18:00–02:00',
    name: { en: 'Alley Brewery', he: 'מבשלת הסמטה' },
    perk: { en: 'Pint + snack combo for ₪29', he: 'קומבו פיינט ונשנוש ב־29 ₪' },
    details: { en: 'Local craft brewery with a street-art courtyard.', he: 'מבשלה מקומית עם חצר של אמנות רחוב.' },
  },
  {
    id: 'garden', category: 'restaurant', spotId: 'sarona', emoji: '🥗', passPrice: 12, rating: 4.5, distanceKm: 2.4, hours: '12:00–00:00',
    name: { en: 'Garden Bistro', he: 'ביסטרו הגן' },
    perk: { en: 'Free shared dessert', he: 'קינוח זוגי מתנה' },
    details: { en: 'Seasonal menu, outdoor seating under the trees.', he: 'תפריט עונתי, ישיבה בחוץ מתחת לעצים.' },
  },
  {
    id: 'jazz', category: 'hangout', spotId: 'dizengoff', emoji: '🎷', passPrice: 18, rating: 4.9, distanceKm: 1.8, hours: '20:00–01:00',
    name: { en: 'Square Jazz Café', he: 'קפה ג׳אז הכיכר' },
    perk: { en: 'Reserved table at the live set', he: 'שולחן שמור בהופעה החיה' },
    details: { en: 'Live jazz every night from 21:00.', he: 'ג׳אז חי כל ערב מ־21:00.' },
  },
  {
    id: 'taqueria', category: 'restaurant', spotId: 'florentin', emoji: '🌮', passPrice: 10, rating: 4.3, distanceKm: 1.5, hours: '18:00–03:00',
    name: { en: 'Midnight Taqueria', he: 'טאקריה חצות' },
    perk: { en: '15% off + free churros', he: '15% הנחה + צ׳ורוס מתנה' },
    details: { en: 'Late-night tacos and mezcal.', he: 'טאקו ומסקל עד מאוחר.' },
  },
];

export const venueById = (id: string) => VENUES.find((v) => v.id === id);
