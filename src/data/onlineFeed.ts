import type { L } from '../types';

export type OnlineStatus = { kind: 'online' } | { kind: 'at'; venue: string; emoji: string } | { kind: 'onTheWay' };

export interface FeedEntry {
  profileId: string;
  status: OnlineStatus;
  /** Their latest live line on the Online feed. */
  message: L & { ar: string; ru: string };
}

/**
 * Who can be online tonight (all with photos in public/profiles), in feed order.
 * The Online tab shows 6 in the avatar row and the first 5 in the feed; one person rotates in every few minutes.
 */
export const ONLINE_FEED: FeedEntry[] = [
  {
    profileId: 'noa', status: { kind: 'online' },
    message: { en: 'Hey! Saw you checked in on the rooftop too', he: 'היי! ראיתי שגם את/ה עשית צ׳ק-אין בגג', ar: 'مرحبًا! رأيتك سجّلت حضورك على السطح أيضًا', ru: 'Привет! Вижу, ты тоже отметился(ась) на крыше' },
  },
  {
    profileId: 'maya', status: { kind: 'at', venue: 'ARIA Lounge', emoji: '🍷' },
    message: { en: 'Are you at Prime or the rooftop? On my way', he: 'אתם בפריים או בגג? אני בדרך', ar: 'هل أنتم في برايم أم على السطح؟ أنا في الطريق', ru: 'Вы в Prime или на крыше? Я уже еду' },
  },
  {
    profileId: 'talia', status: { kind: 'online' },
    message: { en: 'Rooftop tonight? Second cocktail is on me', he: 'הערב ברופטופ? קוקטייל שני עליי', ar: 'السطح الليلة؟ الكوكتيل الثاني على حسابي', ru: 'Сегодня на крыше? Второй коктейль за мной' },
  },
  {
    profileId: 'roy', status: { kind: 'online' },
    message: { en: 'Looking for somewhere quiet, or a party?', he: 'מחפש מקום שקט או מסיבה?', ar: 'تبحث عن مكان هادئ أم حفلة؟', ru: 'Ищешь тихое место или вечеринку?' },
  },
  {
    profileId: 'omer', status: { kind: 'onTheWay' },
    message: { en: 'Heading to Dizengoff, who’s joining?', he: 'יוצא עכשיו לדיזנגוף, מי מצטרף?', ar: 'متجه إلى ديزنغوف الآن، من سينضم؟', ru: 'Еду на Дизенгоф, кто со мной?' },
  },
  {
    profileId: 'tamar', status: { kind: 'online' },
    message: { en: 'Best late bite in the market — I’ll show you', he: 'הנשנוש הלילי הכי טוב בשוק — אני אראה לך', ar: 'أفضل وجبة ليلية في السوق — سأريك إياها', ru: 'Лучший ночной перекус на рынке — покажу' },
  },
  {
    profileId: 'yonatan', status: { kind: 'at', venue: 'Alley Brewery', emoji: '🍺' },
    message: { en: 'Live set starts in 20 minutes, come say hi', he: 'ההופעה מתחילה בעוד 20 דקות, בואו להגיד היי', ar: 'العرض يبدأ بعد 20 دقيقة، تعالوا قولوا مرحبًا', ru: 'Сет начинается через 20 минут, заходите' },
  },
  {
    profileId: 'shira', status: { kind: 'online' },
    message: { en: 'Outdoor table, good wine, zero phones?', he: 'שולחן בחוץ, יין טוב ואפס טלפונים?', ar: 'طاولة في الخارج، نبيذ جيد، وبدون هواتف؟', ru: 'Столик на улице, хорошее вино и никаких телефонов?' },
  },
  {
    profileId: 'alon', status: { kind: 'at', venue: 'Skyline Bar', emoji: '🍸' },
    message: { en: 'The sunset from up here is unreal', he: 'השקיעה מפה למעלה פשוט לא אמיתית', ar: 'الغروب من هنا في الأعلى لا يُصدَّق', ru: 'Закат отсюда просто нереальный' },
  },
  {
    profileId: 'lia', status: { kind: 'onTheWay' },
    message: { en: 'Thrifted a new outfit, now I need a plan', he: 'קניתי לוק חדש בוינטג׳, עכשיו צריך תוכנית', ar: 'اشتريت إطلالة فينتاج جديدة، الآن أحتاج خطة', ru: 'Купила винтажный образ, теперь нужен план' },
  },
  {
    profileId: 'ron', status: { kind: 'online' },
    message: { en: 'Anyone tried the new place in Sarona?', he: 'מישהו כבר ניסה את המקום החדש בשרונה?', ar: 'هل جرّب أحد المكان الجديد في سارونا؟', ru: 'Кто-нибудь пробовал новое место в Сароне?' },
  },
  {
    profileId: 'danielle', status: { kind: 'at', venue: 'Square Jazz Café', emoji: '🎷' },
    message: { en: 'One cocktail, then the dance floor', he: 'קוקטייל אחד ואז רחבה', ar: 'كوكتيل واحد ثم حلبة الرقص', ru: 'Один коктейль — и на танцпол' },
  },
];
