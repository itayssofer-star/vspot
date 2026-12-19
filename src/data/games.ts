import type { L } from '../types';

export type GameId = 'truth' | 'thisOrThat' | 'chance' | 'bar' | 'never';

type L4 = L & { ar: string; ru: string };
const t4 = (en: string, he: string, ar: string, ru: string): L4 => ({ en, he, ar, ru });

/** One question: both players pick A or B at the same time, then the answers are revealed. */
export interface GameQuestion {
  q: L4;
  a: L4;
  b: L4;
}

export interface GameDef {
  id: GameId;
  /** Small emoji used as the "chip" on the invitee's avatar and in chat. */
  emoji: string;
  title: L4;
  desc: L4;
  tag: { emoji: string; label: L4 };
  /** Highlighted (gold border + glow) like the top cards in the reference. */
  featured?: boolean;
  questions: GameQuestion[];
}

export const ROUND_SIZE = 5;

/** Order follows the reference "משחקים" (RTL grid: first item is top-right). */
export const GAMES: GameDef[] = [
  {
    id: 'truth',
    emoji: '🔥',
    featured: true,
    title: t4('Truth or Dare', 'אמת או חובה', 'صراحة أم جرأة', 'Правда или действие'),
    desc: t4('Curious, daring and funny questions for the night', 'שאלות מסקרנות, נועזות ומצחיקות לערב', 'أسئلة مثيرة وجريئة ومضحكة للسهرة', 'Любопытные, смелые и смешные вопросы на вечер'),
    tag: { emoji: '🔥', label: t4('Hot', 'חם', 'ساخن', 'Горячо') },
    questions: [
      { q: t4('Truth: ever texted the wrong person by mistake?', 'אמת: פעם שלחת הודעה לאדם הלא נכון?', 'صراحة: هل أرسلت رسالة للشخص الخطأ يومًا؟', 'Правда: отправлял(а) сообщение не тому человеку?'), a: t4('Yes 🙈', 'כן 🙈', 'نعم 🙈', 'Да 🙈'), b: t4('Never', 'אף פעם', 'أبدًا', 'Никогда') },
      { q: t4('Dare: send the last photo in your gallery?', 'חובה: לשלוח את התמונה האחרונה בגלריה?', 'جرأة: ترسل آخر صورة في معرضك؟', 'Действие: отправить последнее фото из галереи?'), a: t4("I'm in", 'זורם/ת', 'موافق', 'Идёт'), b: t4('No way 😅', 'אין מצב 😅', 'مستحيل 😅', 'Ни за что 😅') },
      { q: t4('Truth: first impression matters most?', 'אמת: הרושם הראשוני הכי חשוב?', 'صراحة: الانطباع الأول هو الأهم؟', 'Правда: первое впечатление важнее всего?'), a: t4('Totally', 'לגמרי', 'تمامًا', 'Абсолютно'), b: t4('Give it time', 'צריך זמן', 'يحتاج وقتًا', 'Нужно время') },
      { q: t4('Dare: sing one line of a song out loud?', 'חובה: לשיר שורה משיר בקול?', 'جرأة: تغني سطرًا من أغنية بصوت عالٍ؟', 'Действие: спеть строчку песни вслух?'), a: t4('Mic, please 🎤', 'תביאו מיקרופון 🎤', 'هاتوا الميكروفون 🎤', 'Дайте микрофон 🎤'), b: t4('Pass', 'פס', 'أتجاوز', 'Пас') },
      { q: t4('Truth: ever stalked a date before meeting?', 'אמת: פעם עשית סטוקינג לדייט לפני שנפגשתם?', 'صراحة: هل تقصّيت عن موعد قبل اللقاء؟', 'Правда: гуглил(а) свидание до встречи?'), a: t4('Guilty 🕵️', 'אשם/ה 🕵️', 'مذنب 🕵️', 'Виновен 🕵️'), b: t4('Never', 'אף פעם', 'أبدًا', 'Никогда') },
      { q: t4('Dare: order for the other person tonight?', 'חובה: להזמין בשביל השני/ה הערב?', 'جرأة: تطلب للطرف الآخر الليلة؟', 'Действие: заказать за другого сегодня?'), a: t4('Deal', 'סגור', 'اتفقنا', 'Договорились'), b: t4('I choose my own', 'אני בוחר/ת לבד', 'أختار بنفسي', 'Выберу сам(а)') },
    ],
  },
  {
    id: 'thisOrThat',
    emoji: '⚖️',
    featured: true,
    title: t4('This or That?', 'זה או זה?', 'هذا أم ذاك؟', 'То или это?'),
    desc: t4('Quick, surprising choices: what do you prefer?', 'בחירות מהירות ומפתיעות, מה אתם מעדיפים?', 'اختيارات سريعة ومفاجئة، ماذا تفضّلون؟', 'Быстрый неожиданный выбор: что вы предпочитаете?'),
    tag: { emoji: '⚡', label: t4('Popular', 'פופולרי', 'شائع', 'Популярно') },
    questions: [
      { q: t4('First date:', 'דייט ראשון:', 'الموعد الأول:', 'Первое свидание:'), a: t4('Cocktail bar', 'בר קוקטיילים', 'بار كوكتيلات', 'Коктейль-бар'), b: t4('Picnic in the park', 'פיקניק בפארק', 'نزهة في الحديقة', 'Пикник в парке') },
      { q: t4('Friday night:', 'שישי בערב:', 'ليلة الجمعة:', 'Вечер пятницы:'), a: t4('Party till dawn', 'מסיבה עד הבוקר', 'حفلة حتى الفجر', 'Тусовка до утра'), b: t4('Movie on the couch', 'סרט על הספה', 'فيلم على الأريكة', 'Фильм на диване') },
      { q: t4('Vacation:', 'חופשה:', 'العطلة:', 'Отпуск:'), a: t4('Beach 🏖️', 'ים 🏖️', 'شاطئ 🏖️', 'Пляж 🏖️'), b: t4('Mountains 🏔️', 'הרים 🏔️', 'جبال 🏔️', 'Горы 🏔️') },
      { q: t4('Drink:', 'משקה:', 'المشروب:', 'Напиток:'), a: t4('Wine 🍷', 'יין 🍷', 'نبيذ 🍷', 'Вино 🍷'), b: t4('Beer 🍺', 'בירה 🍺', 'بيرة 🍺', 'Пиво 🍺') },
      { q: t4('Morning person or night owl?', 'אדם של בוקר או ינשוף לילה?', 'شخص صباحي أم بومة ليلية؟', 'Жаворонок или сова?'), a: t4('Morning ☀️', 'בוקר ☀️', 'صباحي ☀️', 'Жаворонок ☀️'), b: t4('Night 🌙', 'לילה 🌙', 'ليلي 🌙', 'Сова 🌙') },
      { q: t4('Texting style:', 'סגנון הודעות:', 'أسلوب الرسائل:', 'Стиль переписки:'), a: t4('Voice notes 🎙️', 'הקלטות 🎙️', 'رسائل صوتية 🎙️', 'Голосовые 🎙️'), b: t4('Long texts ✍️', 'הודעות ארוכות ✍️', 'رسائل طويلة ✍️', 'Длинные тексты ✍️') },
    ],
  },
  {
    id: 'chance',
    emoji: '🎯',
    title: t4("What are the odds…", 'מה הסיכוי ש...', 'ما احتمال أن...', 'Каковы шансы…'),
    desc: t4('Crazy dilemmas and how you would react', 'שאלות על דילמות מטורפות ואיך תגיבו', 'معضلات مجنونة وكيف ستتصرفون', 'Безумные дилеммы и ваша реакция'),
    tag: { emoji: '🎯', label: t4('Recommended', 'מומלץ', 'موصى به', 'Рекомендуем') },
    questions: [
      { q: t4('…you dance on the bar tonight?', '...תרקדו על הבר הערב?', '...ترقص على البار الليلة؟', '…ты станцуешь на барной стойке сегодня?'), a: t4('High 🔥', 'גבוה 🔥', 'عالٍ 🔥', 'Высокие 🔥'), b: t4('Zero 😅', 'אפסי 😅', 'معدوم 😅', 'Нулевые 😅') },
      { q: t4('…you book a spontaneous flight this month?', '...תזמינו טיסה ספונטנית החודש?', '...تحجز رحلة عفوية هذا الشهر؟', '…ты спонтанно купишь билет в этом месяце?'), a: t4('Already looking ✈️', 'כבר מחפש/ת ✈️', 'أبحث بالفعل ✈️', 'Уже смотрю ✈️'), b: t4('Not happening', 'לא יקרה', 'لن يحدث', 'Не случится') },
      { q: t4('…you sing karaoke on a first date?', '...תשירו קריוקי בדייט ראשון?', '...تغني كاريوكي في الموعد الأول؟', '…ты споёшь караоке на первом свидании?'), a: t4('Easily 🎤', 'בקלות 🎤', 'بسهولة 🎤', 'Легко 🎤'), b: t4('Over my dead body', 'על גופתי', 'على جثتي', 'Только через мой труп') },
      { q: t4('…you talk to a stranger at the bar first?', '...תפנו ראשונים לזר/ה בבר?', '...تبادر بالحديث مع غريب في البار؟', '…ты первым(ой) заговоришь с незнакомцем в баре?'), a: t4('Always', 'תמיד', 'دائمًا', 'Всегда'), b: t4('Wait to be approached', 'מחכה שיפנו אליי', 'أنتظر أن يبادروا', 'Жду, пока подойдут') },
      { q: t4('…you stay out until sunrise?', '...תישארו בחוץ עד הזריחה?', '...تبقى في الخارج حتى الشروق؟', '…ты загуляешь до рассвета?'), a: t4('Very likely 🌅', 'סביר מאוד 🌅', 'مرجح جدًا 🌅', 'Очень вероятно 🌅'), b: t4('In bed by 1', 'במיטה עד 1', 'في السرير قبل 1', 'В кровати к часу') },
      { q: t4('…you try the weirdest dish on the menu?', '...תזמינו את המנה הכי מוזרה בתפריט?', '...تطلب أغرب طبق في القائمة؟', '…ты закажешь самое странное блюдо в меню?'), a: t4('Bring it on', 'יאללה', 'هاتها', 'Давай') },
    ].map((x) => ({ ...x, b: x.b ?? t4('Safe choice', 'משהו בטוח', 'خيار آمن', 'Что-то надёжное') })) as GameQuestion[],
  },
  {
    id: 'bar',
    emoji: '🥂',
    title: t4('Both at the bar', 'שנינו בבר', 'كلانا في البار', 'Мы оба в баре'),
    desc: t4('Role play and playful date dilemmas', 'משחק תפקידים ודילמות דייט משעשעות', 'لعب أدوار ومعضلات مواعيد طريفة', 'Ролевая игра и забавные дилеммы свидания'),
    tag: { emoji: '✨', label: t4('Light', 'קליל', 'خفيف', 'Легко') },
    questions: [
      { q: t4('The bartender offers a free shot:', 'הברמן מציע שוט על חשבון הבית:', 'الساقي يعرض شوتًا مجانيًا:', 'Бармен предлагает шот за счёт заведения:'), a: t4('Cheers! 🥃', 'לחיים! 🥃', 'في صحتك! 🥃', 'За нас! 🥃'), b: t4('Politely pass', 'מוותר/ת בנימוס', 'أعتذر بلطف', 'Вежливо откажусь') },
      { q: t4('Your favorite song comes on:', 'השיר האהוב עליך מתנגן:', 'أغنيتك المفضلة تبدأ:', 'Играет твоя любимая песня:'), a: t4('Straight to the dance floor', 'ישר לרחבה', 'مباشرة إلى حلبة الرقص', 'Сразу на танцпол'), b: t4('Sing along from the seat', 'שר/ה מהכיסא', 'أغني من مكاني', 'Подпеваю с места') },
      { q: t4('Bill arrives:', 'החשבון מגיע:', 'وصلت الفاتورة:', 'Принесли счёт:'), a: t4('Split it', 'חצי-חצי', 'نتقاسمها', 'Пополам') },
      { q: t4('A loud group sits next to you:', 'חבורה רועשת מתיישבת לידכם:', 'مجموعة صاخبة تجلس بجانبكم:', 'Рядом садится шумная компания:'), a: t4('Join the fun', 'מצטרפים לחגיגה', 'ننضم للمرح', 'Присоединимся'), b: t4('Move to a quiet corner', 'עוברים לפינה שקטה', 'ننتقل لزاوية هادئة', 'Пересядем в тихий угол') },
      { q: t4('Ordering snacks:', 'מזמינים נשנושים:', 'نطلب مقبلات:', 'Заказываем закуски:'), a: t4('Fries 🍟', 'צ׳יפס 🍟', 'بطاطا 🍟', 'Картошка 🍟'), b: t4('Something fancy 🦪', 'משהו מפונפן 🦪', 'شيء فاخر 🦪', 'Что-то изысканное 🦪') },
      { q: t4('Last call:', 'סבב אחרון:', 'الطلب الأخير:', 'Последний заказ:'), a: t4('One more round', 'עוד סיבוב', 'جولة أخرى', 'Ещё по одной') },
    ].map((x) => ({ ...x, b: x.b ?? t4('Walk by the sea', 'הליכה לים', 'نزهة على البحر', 'Прогулка к морю') })) as GameQuestion[],
  },
  {
    id: 'never',
    emoji: '🃏',
    title: t4('Never Have I Ever', 'מעולם לא... (Never Have I Ever)', 'لم يسبق لي أن... (Never Have I Ever)', 'Я никогда не… (Never Have I Ever)'),
    desc: t4('The funniest confessions just waiting to come out', 'הווידויים הכי מצחיקים שרק מחכים לצאת', 'أطرف الاعترافات التي تنتظر الخروج', 'Самые смешные признания, которые ждут своего часа'),
    tag: { emoji: '👀', label: t4('Bold', 'נועז', 'جريء', 'Дерзко') },
    questions: [
      { q: t4('…fallen asleep in a movie theater', '...נרדמתי בסרט בקולנוע', '...نمت في السينما', '…засыпал(а) в кинотеатре'), a: t4('I have 🙋', 'עשיתי 🙋', 'فعلتها 🙋', 'Было 🙋') },
      { q: t4('…pretended to know a song at a party', '...העמדתי פנים שאני מכיר/ה שיר במסיבה', '...تظاهرت بمعرفة أغنية في حفلة', '…делал(а) вид, что знаю песню на вечеринке'), a: t4('I have 🙋', 'עשיתי 🙋', 'فعلتها 🙋', 'Было 🙋') },
      { q: t4('…gone on a blind date', '...יצאתי לדייט עיוור', '...ذهبت إلى موعد أعمى', '…ходил(а) на свидание вслепую'), a: t4('I have 🙋', 'עשיתי 🙋', 'فعلتها 🙋', 'Было 🙋') },
      { q: t4('…laughed at the worst possible moment', '...צחקתי ברגע הכי לא מתאים', '...ضحكت في أسوأ لحظة ممكنة', '…смеялся(ась) в самый неподходящий момент'), a: t4('I have 🙋', 'עשיתי 🙋', 'فعلتها 🙋', 'Было 🙋') },
      { q: t4('…sent a voice note longer than 3 minutes', '...שלחתי הקלטה של יותר מ-3 דקות', '...أرسلت رسالة صوتية أطول من 3 دقائق', '…отправлял(а) голосовое дольше 3 минут'), a: t4('I have 🙋', 'עשיתי 🙋', 'فعلتها 🙋', 'Было 🙋') },
      { q: t4('…danced on a table', '...רקדתי על שולחן', '...رقصت على طاولة', '…танцевал(а) на столе'), a: t4('I have 🙋', 'עשיתי 🙋', 'فعلتها 🙋', 'Было 🙋') },
    ].map((x) => ({ ...x, b: t4('Never 🙅', 'מעולם לא 🙅', 'أبدًا 🙅', 'Никогда 🙅') })),
  },
];

export const gameById = (id: GameId) => GAMES.find((g) => g.id === id)!;

/** A random round of ROUND_SIZE questions. */
export function pickRound(id: GameId): GameQuestion[] {
  const qs = [...gameById(id).questions];
  for (let i = qs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [qs[i], qs[j]] = [qs[j], qs[i]];
  }
  return qs.slice(0, ROUND_SIZE);
}
