import type { ReactNode } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { useApp } from '../state/AppContext';
import type { Tab } from '../types';
import type { StringKey } from '../i18n/strings';

const icons: Record<Tab, ReactNode> = {
  discover: (
    <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  dates: (
    <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" strokeLinejoin="round" />
    </svg>
  ),
  chats: (
    <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M12 4.5c4.7 0 8 3 8 6.8s-3.3 6.8-8 6.8c-.9 0-1.8-.1-2.6-.3L5 19.5l1.2-3.3C4.8 14.9 4 13.2 4 11.3 4 7.5 7.3 4.5 12 4.5Z" strokeLinejoin="round" />
    </svg>
  ),
  places: (
    <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth={1.8}>
      {/* Paper plane: going out tonight */}
      <path d="M20.5 3.5 3.5 10.6l6.6 2.6 2.6 6.6 7.8-16.3Z" strokeLinejoin="round" />
      <path d="M10.1 13.2 20.5 3.5" strokeLinecap="round" />
    </svg>
  ),
};

const TABS: { id: Tab; label: StringKey }[] = [
  { id: 'discover', label: 'tabDiscover' },
  { id: 'dates', label: 'tabDates' },
  { id: 'chats', label: 'tabChats' },
  { id: 'places', label: 'tabPlaces' },
];

/** Bottom navigation: amber icon + label with a glowing top indicator on the active tab. */
export function BottomNav() {
  const { t } = useI18n();
  const { tab, setTab, unreadTotal, passes } = useApp();
  const activePasses = passes.filter((p) => p.status === 'active').length;
  const badges: Partial<Record<Tab, number>> = { chats: unreadTotal, places: activePasses };

  return (
    <nav className="sticky bottom-0 z-30 border-t border-[rgb(var(--c-line)/0.14)] bg-[rgb(var(--c-base)/0.94)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
      <ul className="grid grid-cols-4">
        {TABS.map(({ id, label }) => {
          const active = tab === id;
          const badge = badges[id] ?? 0;
          return (
            <li key={id}>
              <button
                onClick={() => setTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex w-full flex-col items-center gap-1 pb-2.5 pt-3 text-[11px] font-medium transition ${
                  active ? 'text-pink' : 'text-muted hover:text-ivory-dim'
                }`}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute inset-x-5 top-0 h-[2px] rounded-full bg-linear-to-r from-[#7A4E24] via-[#D4AF6A] to-[#7A4E24] shadow-[0_0_10px_rgba(160,112,58,0.8)]"
                  />
                )}
                <span className={active ? 'drop-shadow-[0_0_6px_rgba(160,112,58,0.6)]' : ''}>{icons[id]}</span>
                {t(label)}
                {badge > 0 && (
                  <span className="absolute top-1.5 start-[calc(50%+8px)] min-w-4 rounded-full bg-linear-to-b from-[#7A4E24] to-[#3A2410] border border-[#D4AF6A]/70 px-1 text-[10px] font-bold leading-4 text-white ring-2 ring-ink-950">
                    {badge}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
