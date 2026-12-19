import type { ReactNode } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { useApp } from '../state/AppContext';
import type { Tab } from '../types';
import type { StringKey } from '../i18n/strings';
import { LogoIcon } from './Logo';

type NavTab = Exclude<Tab, 'chats'>;

const icon = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" className="size-[23px]" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const icons: Record<Exclude<NavTab, 'hub'>, ReactNode> = {
  // Video camera: live video dates
  dates: icon(
    <>
      <rect x="2.75" y="6.25" width="13" height="11.5" rx="2.5" />
      <path d="m15.75 10.4 5.5-3.15v9.5l-5.5-3.15" />
    </>,
  ),
  // Location pin: restaurants & bars
  places: icon(
    <>
      <path d="M12 21.25s-6.75-5.9-6.75-11.25a6.75 6.75 0 0 1 13.5 0c0 5.35-6.75 11.25-6.75 11.25Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>,
  ),
  // People: who's online
  online: icon(
    <>
      <circle cx="9.5" cy="8" r="3.4" />
      <path d="M3.25 19.5c.5-3.4 3.1-5.5 6.25-5.5s5.75 2.1 6.25 5.5" />
      <path d="M15.5 4.9a3.4 3.4 0 0 1 0 6.2M17.6 14.4c1.7.7 2.8 2.4 3.15 5.1" />
    </>,
  ),
};

/** Right → left in Hebrew (RTL grid): medallion (My dates, no label) · Dates · Places · Online. */
const TABS: { id: NavTab; label: StringKey }[] = [
  { id: 'hub', label: 'tabMyDates' },
  { id: 'dates', label: 'tabDates' },
  { id: 'places', label: 'tabPlaces' },
  { id: 'online', label: 'tabOnline' },
];

/** Bottom navigation: bronze icons + labels; the "My dates" tab is the glowing V SPOT medallion alone. */
export function BottomNav() {
  const { t } = useI18n();
  const { tab, setTab, unreadTotal } = useApp();
  const badges: Partial<Record<NavTab, number>> = { online: unreadTotal };

  return (
    <nav className="sticky bottom-0 z-30 border-t border-[rgb(var(--c-line)/0.14)] bg-[rgb(var(--c-base)/0.94)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
      <ul className="grid grid-cols-4">
        {TABS.map(({ id, label }) => {
          const active = tab === id || (id === 'online' && tab === 'chats');
          const badge = badges[id] ?? 0;
          const isHub = id === 'hub';
          return (
            <li key={id}>
              <button
                onClick={() => setTab(id)}
                aria-current={active ? 'page' : undefined}
                aria-label={isHub ? t(label) : undefined}
                className={`relative flex h-full min-h-[62px] w-full flex-col items-center justify-center gap-1 pb-2 pt-2.5 text-[11px] font-medium transition ${
                  active ? 'text-gold' : 'text-muted hover:text-ivory-dim'
                } ${active ? 'bg-[linear-gradient(180deg,rgba(122,78,36,0.28)_0%,rgba(58,36,16,0.06)_100%)]' : ''}`}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute inset-x-4 top-0 h-[2px] rounded-full bg-linear-to-r from-[#7A4E24] via-[#D4AF6A] to-[#7A4E24] shadow-[0_0_10px_rgba(160,112,58,0.8)]"
                  />
                )}
                {isHub ? (
                  // Medallion only: no text label under it
                  <span
                    className={`grid place-items-center rounded-full transition ${
                      active
                        ? 'drop-shadow-[0_0_10px_rgba(212,175,106,0.75)]'
                        : 'opacity-90 drop-shadow-[0_0_6px_rgba(212,175,106,0.4)]'
                    }`}
                  >
                    <LogoIcon size={40} animated={active} />
                  </span>
                ) : (
                  <>
                    <span className={active ? 'drop-shadow-[0_0_6px_rgba(212,175,106,0.6)]' : ''}>{icons[id]}</span>
                    {t(label)}
                  </>
                )}
                {badge > 0 && (
                  <span className="absolute top-1.5 start-[calc(50%+6px)] min-w-4 rounded-full border border-[#D4AF6A]/70 bg-linear-to-b from-[#7A4E24] to-[#3A2410] px-1 text-[10px] font-bold leading-4 text-white ring-2 ring-ink-950">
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
