import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { L, Lang } from '../types';
import { strings, type StringKey } from './strings';
import { localize } from './content';

/** Tap-to-cycle order of the language pill. */
export const LANGS: Lang[] = ['en', 'he', 'ar', 'ru'];
/** Each language's own name, shown on the pill while it is active. */
export const LANG_NAMES: Record<Lang, string> = { en: 'English', he: 'עברית', ar: 'العربية', ru: 'Русский' };
const RTL: Lang[] = ['he', 'ar'];

type Vars = Record<string, string | number>;

interface I18nValue {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  setLang: (lang: Lang) => void;
  /** Translate a UI string key, interpolating {vars}. */
  t: (key: StringKey, vars?: Vars) => string;
  /** Next language in the cycle EN → HE → AR → RU → EN. */
  cycleLang: () => void;
  /** Pick the current language from a localized value. */
  l: (value: L) => string;
}

const I18nContext = createContext<I18nValue | null>(null);
const STORAGE_KEY = 'vibespot.lang';

function interpolate(template: string, vars?: Vars) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
    return saved && LANGS.includes(saved) ? saved : 'en';
  });
  const dir = RTL.includes(lang) ? 'rtl' : 'ltr';

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const t = useCallback((key: StringKey, vars?: Vars) => interpolate(strings[lang][key], vars), [lang]);
  const l = useCallback((value: L) => localize(value, lang), [lang]);
  const cycleLang = useCallback(() => setLang((p) => LANGS[(LANGS.indexOf(p) + 1) % LANGS.length]), []);

  const value = useMemo(() => ({ lang, dir, setLang, cycleLang, t, l }) as const, [lang, dir, t, l, cycleLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
