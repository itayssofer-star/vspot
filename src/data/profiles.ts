import type { Profile } from '../types';

/**
 * Profile photos are bundled by Vite (hashed, immutable /assets/ URLs) rather than served from /profiles/:
 * no stale cache entries and nothing for path-based blockers to match.
 */
const PHOTO_URLS = import.meta.glob<string>('../assets/profiles/*.jpg', { eager: true, query: '?url', import: 'default' });
const photo = (id: string) => PHOTO_URLS[`../assets/profiles/${id}.jpg`];


export const PROFILES: Profile[] = [
  {
    id: 'noa', name: { en: 'Noa', he: 'נועה' }, age: 27, gender: 'woman', spotId: 'rothschild', hue: 330,
    photo: photo('noa'),
    portrait: '/video/noa.jpg',
    intents: ['drinks', 'dance'], distanceKm: 0.6, lastActiveMin: 0,
    bio: { en: 'Product designer. Will judge your cocktail order (lovingly).', he: 'מעצבת מוצר. אשפוט את הזמנת הקוקטייל שלך (באהבה).' },
    prompt: { key: 'ideal', answer: { en: 'A rooftop, one great song and a conversation that runs late.', he: 'גג, שיר אחד טוב ושיחה שנמשכת עד מאוחר.' } },
  },
  {
    id: 'yonatan', name: { en: 'Yonatan', he: 'יונתן' }, age: 30, gender: 'man', spotId: 'florentin', hue: 200,
    photo: photo('yonatan'),
    intents: ['chat', 'drinks'], distanceKm: 1.4, lastActiveMin: 3,
    bio: { en: 'Musician by night, backend dev by day.', he: 'מוזיקאי בלילה, מפתח בקאנד ביום.' },
    prompt: { key: 'askMe', answer: { en: 'The worst gig I ever played (it involved a goat).', he: 'ההופעה הכי גרועה שהייתה לי (הייתה מעורבת עז).' } },
  },
  {
    id: 'maya', name: { en: 'Maya', he: 'מאיה' }, age: 25, gender: 'woman', spotId: 'rothschild', hue: 180,
    photo: photo('maya'),
    portrait: '/video/maya.jpg',
    intents: ['dance', 'chat'], distanceKm: 2.1, lastActiveMin: 0,
    bio: { en: 'Night swimmer, salsa beginner, sunset collector.', he: 'שוחה בלילה, מתחילה בסלסה, אספנית שקיעות.' },
    prompt: { key: 'tonight', answer: { en: 'Dancing badly but enthusiastically.', he: 'לרקוד גרוע אבל בהתלהבות.' } },
  },
  {
    id: 'daniel', name: { en: 'Daniel', he: 'דניאל' }, age: 29, gender: 'man', spotId: 'jaffa', hue: 30,
    photo: photo('daniel'),
    intents: ['deep', 'drinks'], distanceKm: 3.2, lastActiveMin: 300,
    bio: { en: 'Architect. Old buildings and natural wine.', he: 'אדריכל. בניינים ישנים ויין טבעי.' },
    prompt: { key: 'ideal', answer: { en: 'Walking the port, then a glass of something orange.', he: 'הליכה בנמל ואז כוס של משהו כתום.' } },
  },
  {
    id: 'tamar', name: { en: 'Tamar', he: 'תמר' }, age: 31, gender: 'woman', spotId: 'levinsky', hue: 280,
    photo: photo('tamar'),
    portrait: '/video/tamar.jpg',
    intents: ['deep', 'chat'], distanceKm: 1.1, lastActiveMin: 1,
    bio: { en: "Chef. I'll point you to the best late bite in the market.", he: 'שפית. אני אכוון אותך לנשנוש הלילה הכי טוב בשוק.' },
    prompt: { key: 'askMe', answer: { en: 'Why everything is better with tahini.', he: 'למה הכל יותר טוב עם טחינה.' } },
  },
  {
    id: 'omer', name: { en: 'Omer', he: 'עומר' }, age: 26, gender: 'man', spotId: 'dizengoff', hue: 140,
    photo: photo('omer'),
    portrait: '/video/omer.jpg',
    intents: ['drinks', 'dance'], distanceKm: 1.8, lastActiveMin: 0,
    bio: { en: 'Startup marketing, part-time DJ, full-time optimist.', he: 'שיווק בסטארטאפ, דיג׳יי במשרה חלקית, אופטימי במשרה מלאה.' },
    prompt: { key: 'tonight', answer: { en: 'A spontaneous bar hop.', he: 'סיבוב ברים ספונטני.' } },
  },
  {
    id: 'shira', name: { en: 'Shira', he: 'שירה' }, age: 28, gender: 'woman', spotId: 'sarona', hue: 100,
    photo: photo('shira'),
    intents: ['chat', 'deep'], distanceKm: 2.4, lastActiveMin: 4,
    bio: { en: 'Psychologist in training. Plants, podcasts, people.', he: 'פסיכולוגית בהכשרה. צמחים, פודקאסטים, אנשים.' },
    prompt: { key: 'ideal', answer: { en: 'Good food, outdoor seats, zero phones.', he: 'אוכל טוב, ישיבה בחוץ, אפס טלפונים.' } },
  },
  {
    id: 'ori', name: { en: 'Ori', he: 'אורי' }, age: 27, gender: 'nonbinary', spotId: 'florentin', hue: 260,
    photo: photo('ori'),
    portrait: '/video/ori.jpg',
    intents: ['dance', 'chat'], distanceKm: 1.5, lastActiveMin: 1800,
    bio: { en: 'Illustrator. I sketch strangers (with permission).', he: 'מאייר/ת. מצייר/ת זרים (ברשות).' },
    prompt: { key: 'askMe', answer: { en: 'The mural I painted on this street.', he: 'ציור הקיר שציירתי ברחוב הזה.' } },
  },
  {
    id: 'yael', name: { en: 'Yael', he: 'יעל' }, age: 33, gender: 'woman', spotId: 'jaffa', hue: 15,
    photo: photo('yael'),
    portrait: '/video/yael.jpg',
    intents: ['drinks', 'deep'], distanceKm: 3.0, lastActiveMin: 900,
    bio: { en: 'Lawyer who would rather be a sailor.', he: 'עורכת דין שהייתה מעדיפה להיות מלחית.' },
    prompt: { key: 'tonight', answer: { en: 'Live music and a long conversation.', he: 'מוזיקה חיה ושיחה ארוכה.' } },
  },
  {
    id: 'alon', name: { en: 'Alon', he: 'אלון' }, age: 32, gender: 'man', spotId: 'rothschild', hue: 220,
    photo: photo('alon'),
    intents: ['drinks', 'chat'], distanceKm: 0.7, lastActiveMin: 5,
    bio: { en: 'Photographer. Golden hour is my love language.', he: 'צלם. שעת הזהב היא שפת האהבה שלי.' },
    prompt: { key: 'ideal', answer: { en: 'Rooftop drinks, then wherever the night goes.', he: 'משקה על הגג, ואז לאן שהלילה ייקח.' } },
  },
  {
    id: 'lia', name: { en: 'Lia', he: 'ליה' }, age: 24, gender: 'woman', spotId: 'dizengoff', hue: 310,
    photo: photo('lia'),
    portrait: '/video/lia.jpg',
    intents: ['dance', 'drinks'], distanceKm: 1.9, lastActiveMin: 1,
    bio: { en: 'Fashion student. Thrift store queen.', he: 'סטודנטית לאופנה. מלכת חנויות יד שנייה.' },
    prompt: { key: 'askMe', answer: { en: 'My best vintage find for ₪10.', he: 'המציאה הכי טובה שלי ב־10 ₪.' } },
  },
  {
    id: 'ron', name: { en: 'Ron', he: 'רון' }, age: 28, gender: 'man', spotId: 'sarona', hue: 160,
    photo: photo('ron'),
    portrait: '/video/ron.jpg',
    intents: ['deep', 'chat'], distanceKm: 2.6, lastActiveMin: 0,
    bio: { en: 'Data scientist who reads poetry on the bus.', he: 'דאטה סיינטיסט שקורא שירה באוטובוס.' },
    prompt: { key: 'tonight', answer: { en: 'Trying the new place in the gardens.', he: 'לנסות את המקום החדש בגינה.' } },
  },
  {
    id: 'shir', name: { en: 'Shir', he: 'שיר' }, age: 26, gender: 'woman', spotId: 'dizengoff', hue: 350,
    photo: photo('shir'),
    portrait: '/video/shir.jpg',
    intents: ['dance', 'drinks'], distanceKm: 0.9, lastActiveMin: 0,
    bio: { en: 'Singer in a cover band. Karaoke is not a joke to me.', he: 'זמרת בלהקת קאברים. קריוקי זה לא בדיחה בשבילי.' },
    prompt: { key: 'tonight', answer: { en: 'Finding the bar with the best playlist.', he: 'למצוא את הבר עם הפלייליסט הכי טוב.' } },
  },
  {
    id: 'talia', name: { en: 'Talia', he: 'טליה' }, age: 28, gender: 'woman', spotId: 'rothschild', hue: 300,
    photo: photo('talia'),
    portrait: '/video/talia.jpg',
    intents: ['chat', 'deep'], distanceKm: 0.5, lastActiveMin: 0,
    bio: { en: 'Lawyer by day, amateur mixologist by night.', he: 'עורכת דין ביום, מיקסולוגית חובבת בלילה.' },
    prompt: { key: 'askMe', answer: { en: 'The perfect negroni ratio.', he: 'היחס המושלם לנגרוני.' } },
  },
  {
    id: 'roy', name: { en: 'Roy', he: 'רוי' }, age: 29, gender: 'man', spotId: 'sarona', hue: 210,
    photo: photo('roy'),
    portrait: '/video/roy.jpg',
    intents: ['drinks', 'chat'], distanceKm: 1.2, lastActiveMin: 0,
    bio: { en: 'Photographer. I know every rooftop view in the city.', he: 'צלם. מכיר כל נוף מגג בעיר.' },
    prompt: { key: 'ideal', answer: { en: 'Sunset drinks that turn into a late dinner.', he: 'דרינק בשקיעה שהופך לארוחה מאוחרת.' } },
  },
  {
    id: 'danielle', name: { en: 'Danielle', he: 'דניאלה' }, age: 27, gender: 'woman', spotId: 'florentin', hue: 40,
    photo: photo('danielle'),
    portrait: '/video/danielle.jpg',
    intents: ['dance', 'chat'], distanceKm: 1.6, lastActiveMin: 0,
    bio: { en: 'UX researcher who dances like nobody is researching.', he: 'חוקרת UX שרוקדת כאילו אף אחד לא חוקר.' },
    prompt: { key: 'tonight', answer: { en: 'One cocktail, then the dance floor.', he: 'קוקטייל אחד ואז רחבה.' } },
  },
  {
    id: 'tomer', name: { en: 'Tomer', he: 'תומר' }, age: 31, gender: 'man', spotId: 'levinsky', hue: 120,
    photo: photo('tomer'),
    intents: ['drinks', 'deep'], distanceKm: 2.4, lastActiveMin: 6000,
    bio: { en: 'Brewery owner. Will absolutely talk about hops.', he: 'בעלים של מבשלת בירה. בהחלט אדבר על כשות.' },
    prompt: { key: 'askMe', answer: { en: 'The best hidden bars on Levinsky.', he: 'הברים הנסתרים הכי טובים בלוינסקי.' } },
  },
];

export const profileById = (id: string) => PROFILES.find((p) => p.id === id);
