import type { ReactNode } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { useApp } from '../state/AppContext';
import type { Tab } from '../types';
import type { StringKey } from '../i18n/strings';

const icons: Record<Tab, ReactNode> = {
  discover: (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  dates: (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3" y="6" width="13" height="12" rx="2.5" />
      <path d="M16 10.5l5-3v9l-5-3" strokeLinejoin="round" />
    </svg>
  ),
  chats: (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M4 5h16v11H8l-4 4V5Z" strokeLinejoin="round" />
    </svg>
  ),
  perks: (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M3 8h18v4a2 2 0 0 0 0 4v0H3v0a2 2 0 0 0 0-4V8Z" strokeLinejoin="round" />
      <path d="M14 8v8" strokeDasharray="2 2" />
    </svg>
  ),
};

const TABS: { id: Tab; label: StringKey }[] = [
  { id: 'discover', label: 'tabDiscover' },
  { id: 'dates', label: 'tabDates' },
  { id: 'chats', label: 'tabChats' },
  { id: 'perks', label: 'tabPerks' },
];

export function BottomNav() {
  const { t } = useI18n();
  const { tab, setTab, unreadTotal, passes } = useApp();
  const activePasses = passes.filter((p) => p.status === 'active').length;
  const badges: Partial<Record<Tab, number>> = { chats: unreadTotal, perks: activePasses };

  return (
    <nav className="sticky bottom-0 z-30 border-t border-[rgba(148,118,255,0.35)] bg-[rgba(18,22,46,0.92)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
      <ul className="grid grid-cols-4">
        {TABS.map(({ id, label }) => {
          const active = tab === id;
          const badge = badges[id] ?? 0;
          return (
            <li key={id}>
              <button
                onClick={() => setTab(id)}
                className={`relative flex w-full flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition ${
                  active ? 'text-white' : 'text-muted hover:text-slate-200'
                }`}
              >
                {/* Active tab: purple → pink gradient pill with neon glow */}
                <span className={`grid h-8 w-14 place-items-center rounded-full transition ${active ? 'btn-neon' : ''}`}>{icons[id]}</span>
                {t(label)}
                {badge > 0 && (
                  <span className="absolute top-1 start-[calc(50%+10px)] min-w-4 rounded-full bg-glow-cyan px-1 text-[10px] font-bold leading-4 text-night-950 ring-2 ring-[#12162e]">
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
