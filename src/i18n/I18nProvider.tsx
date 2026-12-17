import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { L, Lang } from '../types';
import { strings, type StringKey } from './strings';

type Vars = Record<string, string | number>;

interface I18nValue {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  /** Translate a UI string key, interpolating {vars}. */
  t: (key: StringKey, vars?: Vars) => string;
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
  const [lang, setLang] = useState<Lang>(() =>
    localStorage.getItem(STORAGE_KEY) === 'he' ? 'he' : 'en',
  );
  const dir = lang === 'he' ? 'rtl' : 'ltr';

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const t = useCallback((key: StringKey, vars?: Vars) => interpolate(strings[lang][key], vars), [lang]);
  const l = useCallback((value: L) => value[lang], [lang]);
  const toggleLang = useCallback(() => setLang((p) => (p === 'en' ? 'he' : 'en')), []);

  const value = useMemo(() => ({ lang, dir, setLang, toggleLang, t, l }) as const, [lang, dir, t, l, toggleLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
