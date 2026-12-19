import { useEffect, useMemo, useRef, useState } from 'react';
import type { Gender, Lang } from '../../types';
import type { ScriptLine } from './script';
import { localize } from '../../i18n/content';
import { estimateMs, planVoices, speakLine, speechSupported } from './speech';

const CONNECT_MS = 1400;
const GAP_MS = 450;

/** Available speech voices (they load asynchronously in most browsers). */
function useVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => (speechSupported ? window.speechSynthesis.getVoices() : []));
  useEffect(() => {
    if (!speechSupported) return;
    const update = () => setVoices(window.speechSynthesis.getVoices());
    update();
    window.speechSynthesis.addEventListener('voiceschanged', update);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', update);
  }, []);
  return voices;
}

interface Options {
  lines: ScriptLine[];
  lang: Lang;
  themGender: Gender;
  /** Speaker muted: lines still advance, on a reading-time timer. */
  muted: boolean;
  /** false stops playback (call ended). */
  active: boolean;
  /** Change to restart from the first line. */
  epoch: number;
}

/**
 * Plays the script one line at a time: shows the line, speaks it, and only after it finishes
 * (plus a short pause) moves to the next one.
 */
export function useScriptedDialogue({ lines, lang, themGender, muted, active, epoch }: Options) {
  const voices = useVoices();
  const plans = useMemo(() => planVoices(voices, lang, themGender), [voices, lang, themGender]);

  const [step, setStep] = useState(0); // number of lines shown
  const [speaking, setSpeaking] = useState<ScriptLine['from'] | null>(null);
  const [finished, setFinished] = useState(false);

  // Latest values for the async callbacks, without restarting the current line.
  const ref = useRef({ lines, lang, plans, muted });
  ref.current = { lines, lang, plans, muted };

  useEffect(() => {
    if (speechSupported) window.speechSynthesis.cancel();
    setStep(0);
    setSpeaking(null);
    setFinished(false);
  }, [epoch]);

  useEffect(() => {
    if (!active || finished) return;
    const timers: number[] = [];
    let cancelSpeech: (() => void) | null = null;

    if (step === 0) {
      timers.push(window.setTimeout(() => setStep(1), CONNECT_MS));
    } else {
      const { lines: all, lang: lg, plans: pl, muted: mute } = ref.current;
      const line = all[step - 1];
      if (line) {
        setSpeaking(line.from);
        const next = () => {
          setSpeaking(null);
          timers.push(window.setTimeout(() => (step >= all.length ? setFinished(true) : setStep(step + 1)), GAP_MS));
        };
        const text = localize(line.text, lg);
        if (speechSupported && !mute) cancelSpeech = speakLine(text, lg, pl[line.from], next);
        else timers.push(window.setTimeout(next, estimateMs(text)));
      }
    }

    return () => {
      timers.forEach(clearTimeout);
      // Only detach our callback here. Globally cancelling between lines makes Chrome
      // sometimes drop the next utterance, so stopping speech is done explicitly below.
      cancelSpeech?.();
    };
  }, [step, active, finished]);

  // Stop speaking when the call ends, or before a replay starts over.
  useEffect(() => {
    if (!active && speechSupported) window.speechSynthesis.cancel();
  }, [active]);

  return { shown: step, speaking, finished };
}

/** Call from a click handler so browsers allow speech that starts a moment later. */
export function unlockSpeech() {
  if (!speechSupported) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  synth.resume();
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  synth.speak(u);
}
