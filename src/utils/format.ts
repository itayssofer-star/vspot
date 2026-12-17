import type { StringKey } from '../i18n/strings';

type T = (key: StringKey, vars?: Record<string, string | number>) => string;

export function formatDuration(t: T, minutes: number) {
  return t('hm', { h: Math.floor(minutes / 60), m: minutes % 60 });
}

export function formatClock(date: Date | number) {
  const d = typeof date === 'number' ? new Date(date) : date;
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
