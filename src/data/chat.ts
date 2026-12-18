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
    profileId: 'maya',
    unread: 1,
    messages: [
      { id: 's4', from: 'them', at: minutesAgo(48), textL: { en: 'Are you guys at Prime or the rooftop? Heading over now', he: 'אתם בפריים או בגג? אני בדרך' } },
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
