import type { Gender, L, Profile } from '../../types';

export interface ScriptLine {
  from: 'me' | 'them';
  text: L;
}

/** Name used for the user in the scripted date when none was entered during onboarding. */
export const DEMO_ME_NAME: L = { en: 'Itay', he: 'איתי' };
/** Profile used by the "Quick demo" button (matches the reference script). */
export const DEMO_PROFILE_ID = 'maya';

/** Pick the Hebrew form matching the other person's gender. */
const g = (gender: Gender, f: string, m: string, n: string) => (gender === 'woman' ? f : gender === 'man' ? m : n);

/**
 * Natural first-date script, played line by line (each line starts when the previous one finished speaking).
 * Personalized with both names and the other person's current spot.
 */
export function buildScript(profile: Profile, myName: string, spotName: L): ScriptLine[] {
  const them = profile.name;
  const gd = profile.gender;

  return [
    { from: 'them', text: { en: 'Hey! Can you hear me okay?', he: 'היי! שומעים אותי טוב?' } },
    {
      from: 'me',
      text: { en: "Loud and clear! Hey, how's your evening going?", he: `מצוין! היי, איך עובר ${g(gd, 'עלייך', 'עליך', 'עליך')} הערב?` },
    },
    {
      from: 'them',
      text: {
        en: `Pretty good now! Honestly a little first-date nervous. I'm ${them.en}.`,
        he: `עכשיו ממש טוב! האמת, קצת לחץ של דייט ראשון. אני ${them.he}.`,
      },
    },
    {
      from: 'me',
      text: {
        en: `Haha don't be, I'm ${myName}. Where are you sitting right now?`,
        he: `חחח אין סיבה, אני ${myName}. איפה ${g(gd, 'את יושבת', 'אתה יושב', 'את/ה יושב/ת')} עכשיו?`,
      },
    },
    {
      from: 'them',
      text: {
        en: `Near ${spotName.en}, I was grabbing a drink with a friend earlier. What about you?`,
        he: `ליד ${spotName.he}, ישבתי לשתות משהו עם חברים קודם. ומה איתך?`,
      },
    },
    {
      from: 'me',
      text: {
        en: "Just finished work and wanted to see who's out tonight. Love this background vibe.",
        he: 'בדיוק סיימתי עבודה ורציתי לראות מי בחוץ הערב. הוייב של הרקע הזה מעולה.',
      },
    },
    {
      from: 'them',
      text: {
        en: 'Right? Way better than endless texting. Do you come around here often?',
        he: 'נכון? הרבה יותר טוב מהתכתבות בלי סוף. יוצא לך להגיע לפה הרבה?',
      },
    },
    {
      from: 'me',
      text: { en: 'Every now and then — especially if the company is good.', he: 'מדי פעם — בעיקר כשהחברה טובה.' },
    },
  ];
}
