import type { Conversation, L } from '../types';

export const ICEBREAKERS: L[] = [
  { en: "What's the best thing you've ordered here so far?", he: 'מה הדבר הכי טוב שהזמנת כאן עד עכשיו?' },
  { en: 'Your answer to that prompt made me smile 😄', he: 'התשובה שלך לשאלה הזאת הצחיקה אותי 😄' },
  { en: 'Rate the vibe at your spot tonight, 1–10?', he: 'כמה את/ה נותן/ת לוייב במקום הערב, 1–10?' },
  { en: 'Up for meeting halfway for a drink?', he: 'בא/ה לך להיפגש באמצע לדרינק?' },
];

/** Canned replies used to simulate the other person answering. */
export const MOCK_REPLIES: L[] = [
  { en: 'Haha, love that 😄', he: 'חחח, אהבתי 😄' },
  { en: 'Honestly the vibe here is great tonight. You?', he: 'האמת הוייב פה מעולה הערב. ואצלך?' },
  { en: "I'm in! When were you thinking?", he: 'אני בעניין! מתי חשבת?' },
  { en: "Ooh, I've wanted to try that place.", he: 'וואו, רציתי לנסות את המקום הזה.' },
  { en: 'Give me 20 minutes to finish this drink 🍸', he: 'תן/י לי 20 דקות לסיים את המשקה 🍸' },
];

const minutesAgo = (m: number) => Date.now() - m * 60_000;

const minutesFromNow = (m: number) => Date.now() + m * 60_000;

export const SEED_CONVERSATIONS: Conversation[] = [
  {
    profileId: 'noa',
    unread: 1,
    expiresAt: minutesFromNow(12),
    messages: [
      { id: 's1', from: 'them', at: minutesAgo(12), textL: { en: 'Hey! Saw you checked into the rooftop too 🌇', he: 'היי! ראיתי שגם את/ה עשית צ׳ק־אין בגג 🌇' } },
    ],
  },
  {
    profileId: 'daniel',
    unread: 0,
    expiresAt: minutesFromNow(8),
    messages: [
      { id: 's2', from: 'me', at: minutesAgo(40), textL: { en: 'Natural wine fan too? Which one are you drinking?', he: 'גם אתה בקטע של יין טבעי? מה אתה שותה?' } },
      { id: 's3', from: 'them', at: minutesAgo(35), textL: { en: 'Something orange and slightly funky. Higgins is spinning tonight?', he: 'משהו כתום וקצת פאנקי. היגינס מתקלט הערב?' } },
    ],
  },
  {
    // Long thread: Maya has replied 20+ times, so calls are unlocked here (demo of the gold state)
    profileId: 'maya',
    unread: 1,
    messages: [
      { id: 'm0', from: 'me', at: minutesAgo(144), textL: { en: "Hey Maya! Your rooftop photo — is that Rothschild?", he: "היי מאיה! התמונה מהגג — זה ברוטשילד?", ar: "مرحبا مايا! صورة السطح — هل هي في روتشيلد؟", ru: "Привет, Мая! Фото с крыши — это Ротшильд?" } },
      { id: 'm1', from: 'them', at: minutesAgo(140), textL: { en: "Hiii 😊 yes! Best sunset in town", he: "הייי 😊 כן! השקיעה הכי יפה בעיר", ar: "مرحبا 😊 نعم! أجمل غروب في المدينة", ru: "Привет 😊 да! Лучший закат в городе" } },
      { id: 'm2', from: 'them', at: minutesAgo(136), textL: { en: "You go there too?", he: "גם את/ה הולך/ת לשם?", ar: "هل تذهب إلى هناك أيضًا؟", ru: "Ты тоже туда ходишь?" } },
      { id: 'm3', from: 'me', at: minutesAgo(132), textL: { en: "Every Thursday almost 😅", he: "כמעט כל חמישי 😅", ar: "تقريبًا كل خميس 😅", ru: "Почти каждый четверг 😅" } },
      { id: 'm4', from: 'them', at: minutesAgo(128), textL: { en: "Haha a regular!", he: "חחח קבוע/ה!", ar: "هههه زبون دائم!", ru: "Ха-ха, завсегдатай!" } },
      { id: 'm5', from: 'them', at: minutesAgo(124), textL: { en: "What do you usually order?", he: "מה את/ה בדרך כלל מזמין/ה?", ar: "ماذا تطلب عادةً؟", ru: "Что ты обычно заказываешь?" } },
      { id: 'm6', from: 'me', at: minutesAgo(120), textL: { en: "Negroni. You?", he: "נגרוני. ואת?", ar: "نيغروني. وأنتِ؟", ru: "Негрони. А ты?" } },
      { id: 'm7', from: 'them', at: minutesAgo(116), textL: { en: "Aperol spritz, always", he: "אפרול שפריץ, תמיד", ar: "أبيرول سبريتز، دائمًا", ru: "Апероль-шприц, всегда" } },
      { id: 'm8', from: 'them', at: minutesAgo(112), textL: { en: "Ok I like your taste in bars", he: "אוקיי, יש לך טעם טוב בברים", ar: "حسنًا، يعجبني ذوقك في الحانات", ru: "Окей, мне нравится твой вкус в барах" } },
      { id: 'm9', from: 'them', at: minutesAgo(108), textL: { en: "Where are you from originally?", he: "מאיפה את/ה במקור?", ar: "من أين أنت في الأصل؟", ru: "Откуда ты родом?" } },
      { id: 'm10', from: 'me', at: minutesAgo(104), textL: { en: "Haifa, moved here 3 years ago", he: "חיפה, עברתי לפה לפני 3 שנים", ar: "حيفا، انتقلت إلى هنا قبل 3 سنوات", ru: "Из Хайфы, переехал сюда 3 года назад" } },
      { id: 'm11', from: 'them', at: minutesAgo(100), textL: { en: "No way, my sister lives in Haifa!", he: "מה, אחותי גרה בחיפה!", ar: "لا يصدق، أختي تسكن في حيفا!", ru: "Не может быть, моя сестра живёт в Хайфе!" } },
      { id: 'm12', from: 'them', at: minutesAgo(96), textL: { en: "Carmel or downtown?", he: "כרמל או עיר תחתית?", ar: "الكرمل أم وسط البلد؟", ru: "Кармель или нижний город?" } },
      { id: 'm13', from: 'me', at: minutesAgo(92), textL: { en: "Carmel, near the promenade", he: "כרמל, ליד הטיילת", ar: "الكرمل، قرب الممشى", ru: "Кармель, возле набережной" } },
      { id: 'm14', from: 'them', at: minutesAgo(88), textL: { en: "Sooo pretty there", he: "כל כך יפה שם", ar: "جميل جدًا هناك", ru: "Там так красиво" } },
      { id: 'm15', from: 'them', at: minutesAgo(84), textL: { en: "Ok random question", he: "אוקיי שאלה רנדומלית", ar: "حسنًا، سؤال عشوائي", ru: "Окей, случайный вопрос" } },
      { id: 'm16', from: 'them', at: minutesAgo(80), textL: { en: "Beach day or city night?", he: "יום בים או לילה בעיר?", ar: "يوم على الشاطئ أم ليلة في المدينة؟", ru: "День на пляже или ночь в городе?" } },
      { id: 'm17', from: 'me', at: minutesAgo(76), textL: { en: "City night, obviously 🌃", he: "לילה בעיר, ברור 🌃", ar: "ليلة في المدينة، طبعًا 🌃", ru: "Ночь в городе, конечно 🌃" } },
      { id: 'm18', from: 'them', at: minutesAgo(72), textL: { en: "Correct answer 😂", he: "תשובה נכונה 😂", ar: "الإجابة الصحيحة 😂", ru: "Правильный ответ 😂" } },
      { id: 'm25', from: 'them', at: minutesAgo(70), textL: { en: 'Seriously, most people say beach', he: 'ברצינות, רוב האנשים עונים ים', ar: 'بجد، معظم الناس يقولون الشاطئ', ru: 'Серьёзно, большинство отвечают «пляж»' } },
      { id: 'm26', from: 'them', at: minutesAgo(69), textL: { en: 'Points for you ✨', he: 'נקודות בשבילך ✨', ar: 'نقاط لصالحك ✨', ru: 'Тебе плюс балл ✨' } },
      { id: 'm19', from: 'them', at: minutesAgo(68), textL: { en: "I knew we would get along", he: "ידעתי שנסתדר", ar: "كنت أعلم أننا سنتفاهم", ru: "Я знала, что мы поладим" } },
      { id: 'm20', from: 'them', at: minutesAgo(64), textL: { en: "Are you out tonight?", he: "את/ה יוצא/ת הערב?", ar: "هل ستخرج الليلة؟", ru: "Ты сегодня гуляешь?" } },
      { id: 'm21', from: 'me', at: minutesAgo(60), textL: { en: "Yes! Thinking ARIA Lounge", he: "כן! חושב/ת על ARIA Lounge", ar: "نعم! أفكر في ARIA Lounge", ru: "Да! Думаю про ARIA Lounge" } },
      { id: 'm22', from: 'them', at: minutesAgo(56), textL: { en: "Ooh love that place", he: "וואו, אוהבת את המקום הזה", ar: "أوه، أحب هذا المكان", ru: "О, обожаю это место" } },
      { id: 'm23', from: 'them', at: minutesAgo(52), textL: { en: "Their jazz nights are 🔥", he: "ערבי הג׳אז שלהם 🔥", ar: "أمسيات الجاز عندهم 🔥", ru: "Их джазовые вечера 🔥" } },
      { id: 'm24', from: 'them', at: minutesAgo(48), textL: { en: "Are you guys at Prime or the rooftop? Heading over now", he: "אתם בפריים או בגג? אני בדרך", ar: "هل أنتم في برايم أم على السطح؟ أنا في الطريق", ru: "Вы в Prime или на крыше? Я уже еду" } },
    ],
  },
  {
    profileId: 'tomer',
    unread: 1,
    messages: [
      { id: 's5', from: 'them', at: minutesAgo(66), textL: { en: "Let's grab a cocktail at the lounge before it fills up!", he: 'בוא/י נתפוס קוקטייל בלאונג׳ לפני שזה מתמלא!' } },
    ],
  },
];
