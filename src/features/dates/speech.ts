import type { Gender, Lang } from '../../types';

export const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

const FEMALE = /female|woman|zira|aria|jenny|samantha|victoria|karen|moira|tessa|fiona|hila|sara|libby|sonia|emma|michelle|ava|allison|susan|google us english/i;
const MALE = /(?<!fe)male|\bman\b|david|guy|mark|daniel|alex|fred|asaf|avri|george|ryan|christopher|eric|roger|tom|google uk english male/i;

export interface VoicePlan {
  voice: SpeechSynthesisVoice | null;
  pitch: number;
  rate: number;
}

const voiceLang = (lang: Lang) => lang;
const BCP47: Record<Lang, string> = { en: 'en-US', he: 'he-IL', ar: 'ar-SA', ru: 'ru-RU' };

function candidates(voices: SpeechSynthesisVoice[], lang: Lang) {
  const prefix = voiceLang(lang);
  return voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
}

function pickByGender(list: SpeechSynthesisVoice[], gender: Gender | 'any', avoid?: SpeechSynthesisVoice | null) {
  const pool = list.filter((v) => v !== avoid);
  const byGender =
    gender === 'woman'
      ? pool.find((v) => FEMALE.test(v.name))
      : gender === 'man'
        ? pool.find((v) => MALE.test(v.name) && !FEMALE.test(v.name))
        : undefined;
  return byGender ?? pool[0] ?? list[0] ?? null;
}

/**
 * Choose two distinct-sounding voices: the other person's by their gender, and the user's.
 * When only one voice exists for the language, the two are separated by pitch.
 */
export function planVoices(voices: SpeechSynthesisVoice[], lang: Lang, themGender: Gender) {
  const list = candidates(voices, lang);
  const them = pickByGender(list, themGender);
  const meGender: Gender = themGender === 'man' ? 'woman' : 'man';
  const me = pickByGender(list, meGender, them);
  const sameVoice = !me || me === them;

  return {
    them: { voice: them, pitch: themGender === 'woman' ? 1.2 : themGender === 'man' ? 0.95 : 1.1, rate: 1.0 } satisfies VoicePlan,
    me: { voice: me, pitch: sameVoice ? 0.75 : 0.95, rate: 1.03 } satisfies VoicePlan,
  };
}

/** Rough reading time when not speaking (muted / unsupported). */
export function estimateMs(text: string) {
  return Math.max(2200, text.length * 62);
}

const stripEmoji = (s: string) => s.replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim();

/**
 * Speak a line; calls onDone exactly once when it ends, errors, or a safety timeout passes.
 * Returns a cancel function that stops speech without calling onDone.
 */
export function speakLine(text: string, lang: Lang, plan: VoicePlan, onDone: () => void): () => void {
  let finished = false;
  let cancelled = false;
  const finish = () => {
    if (finished || cancelled) return;
    finished = true;
    clearTimeout(safety);
    onDone();
  };
  const safety = window.setTimeout(finish, estimateMs(text) * 2.5 + 3000);

  const u = new SpeechSynthesisUtterance(stripEmoji(text));
  u.lang = BCP47[lang];
  if (plan.voice) u.voice = plan.voice;
  u.pitch = plan.pitch;
  u.rate = plan.rate;
  u.onend = finish;
  u.onerror = finish;
  window.speechSynthesis.resume(); // Chrome can get stuck "paused"
  window.speechSynthesis.speak(u);

  return () => {
    cancelled = true;
    clearTimeout(safety);
  };
}
