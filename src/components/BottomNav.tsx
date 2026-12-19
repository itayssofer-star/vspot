import type { ReactNode } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { useApp } from '../state/AppContext';
import type { Tab } from '../types';
import type { StringKey } from '../i18n/strings';

type NavTab = Exclude<Tab, 'chats' | 'dates'>;

const icon = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" className="size-[23px]" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const icons: Record<NavTab, ReactNode> = {
  // Ticket with the V emblem: booking confirmations & chosen restaurants
  hub: icon(
    <>
      <path d="M3.25 7.5a1.75 1.75 0 0 1 1.75-1.75h14a1.75 1.75 0 0 1 1.75 1.75v2a2.5 2.5 0 0 0 0 5v2a1.75 1.75 0 0 1-1.75 1.75H5a1.75 1.75 0 0 1-1.75-1.75v-2a2.5 2.5 0 0 0 0-5Z" />
      <path d="m8.9 9.6 3.1 5.4 3.1-5.4" strokeWidth={1.9} />
    </>,
  ),
  // Dice: icebreaker games
  games: icon(
    <>
      <rect x="2.9" y="8.4" width="10.6" height="10.6" rx="2.2" transform="rotate(-12 8.2 13.7)" />
      <path d="M12.9 5.6l5.6-1.2a2 2 0 0 1 2.4 1.5l1.3 6a2 2 0 0 1-1.5 2.4l-3.6.8" />
      <circle cx="6.4" cy="11.6" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="9.9" cy="15.4" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="8.2" cy="13.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="16.9" cy="7.3" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="19" cy="10.6" r="0.85" fill="currentColor" stroke="none" />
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

/** Right → left in Hebrew (RTL grid): Booking (V ticket) · Games (dice) · Places · Online (people + status dot). */
const TABS: { id: NavTab; label: StringKey }[] = [
  { id: 'hub', label: 'tabBooking' },
  { id: 'games', label: 'tabGames' },
  { id: 'places', label: 'tabPlaces' },
  { id: 'online', label: 'tabOnline' },
];

/** Bottom navigation: bronze icons + labels, gold active state. */
export function BottomNav() {
  const { t } = useI18n();
  const { tab, setTab } = useApp();

  return (
    <nav className="sticky bottom-0 z-30 border-t border-[rgb(var(--c-line)/0.14)] bg-[rgb(var(--c-base)/0.94)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
      <ul className="grid grid-cols-4">
        {TABS.map(({ id, label }) => {
          const active = tab === id || (id === 'online' && tab === 'chats') || (id === 'hub' && tab === 'dates');
          return (
            <li key={id}>
              <button
                onClick={() => setTab(id)}
                aria-current={active ? 'page' : undefined}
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
                <span className={`relative ${active ? 'drop-shadow-[0_0_6px_rgba(212,175,106,0.6)]' : ''}`}>
                  {icons[id]}
                  {/* You're online: gold status dot (never green) */}
                  {id === 'online' && (
                    <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#F6E7C1,#D4AF6A_45%,#9C6B32)] ring-2 ring-ink-950" />
                  )}
                </span>
                {t(label)}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
