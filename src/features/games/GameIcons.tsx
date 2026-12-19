import type { ReactNode } from 'react';
import type { GameId } from '../../data/games';

/** Gold line icons for the game cards (reference "משחקים"). */
const G = ({ children, className = 'size-12' }: { children: ReactNode; className?: string }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none" stroke="url(#vs-game-gold)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <defs>
      <linearGradient id="vs-game-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F6E3B8" />
        <stop offset="0.5" stopColor="#E0A85A" />
        <stop offset="1" stopColor="#B7762F" />
      </linearGradient>
    </defs>
    {children}
  </svg>
);

const ICONS: Record<GameId, ReactNode> = {
  // Two chat bubbles with a flame
  truth: (
    <>
      <path d="M8 10h18a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H16l-6 5v-5H8a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4Z" fill="rgba(224,168,90,0.18)" />
      <path d="M33 18h7a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-1v5l-6-5h-7a4 4 0 0 1-4-4v-1" />
      <path d="M17 13c2 2.5 4 3.8 4 6.5a4 4 0 0 1-8 0c0-1.6.8-2.6 1.6-3.4.2 1.2.8 1.9 1.6 2.1-.6-2-.2-3.6.8-5.2Z" fill="#E0A85A" stroke="none" />
    </>
  ),
  // Balance scale with two cards
  thisOrThat: (
    <>
      <rect x="6" y="9" width="12" height="16" rx="2.5" fill="rgba(224,168,90,0.15)" />
      <rect x="30" y="5" width="12" height="16" rx="2.5" fill="rgba(224,168,90,0.3)" />
      <path d="M10 17h4M34 13h4" />
      <path d="M8 31l32-6M24 28v12M17 41h14" />
    </>
  ),
  // Sparkles with a question mark
  chance: (
    <>
      <path d="M20 12c1.2 6 3 7.8 9 9-6 1.2-7.8 3-9 9-1.2-6-3-7.8-9-9 6-1.2 7.8-3 9-9Z" fill="rgba(224,168,90,0.2)" />
      <path d="M12 32c.6 3 1.5 3.9 4.5 4.5-3 .6-3.9 1.5-4.5 4.5-.6-3-1.5-3.9-4.5-4.5 3-.6 3.9-1.5 4.5-4.5Z" />
      <path d="M33 8.5a4.5 4.5 0 1 1 6.3 4.1c-1.4.6-2.3 1.6-2.3 3.1v1.3" />
      <circle cx="37" cy="22" r="0.6" fill="#E0A85A" />
    </>
  ),
  // Two clinking glasses
  bar: (
    <>
      <path d="M9 14l9-2 2.5 10a6 6 0 0 1-11.6 2.6Z" fill="rgba(224,168,90,0.2)" />
      <path d="M39 14l-9-2-2.5 10a6 6 0 0 0 11.6 2.6Z" fill="rgba(224,168,90,0.2)" />
      <path d="M14.7 27.6 17 39M12 40l9-2M33.3 27.6 31 39M27 38l9 2" />
      <path d="M24 4v4M18 6l2 3M30 6l-2 3" />
    </>
  ),
  // Playing cards with a spade
  never: (
    <>
      <rect x="14" y="8" width="20" height="28" rx="3" transform="rotate(-12 24 22)" />
      <rect x="18" y="10" width="20" height="28" rx="3" transform="rotate(10 28 24)" fill="rgba(224,168,90,0.22)" />
      <path d="M28 18c2.5 2.6 5 4.4 5 6.6a2.6 2.6 0 0 1-4.5 1.8l.7 3.1h-2.4l.7-3.1a2.6 2.6 0 0 1-4.5-1.8c0-2.2 2.5-4 5-6.6Z" fill="#E0A85A" stroke="none" />
    </>
  ),
};

export const GameIcon = ({ id, className }: { id: GameId; className?: string }) => <G className={className}>{ICONS[id]}</G>;

/** Small poker chip (button icon / invite "chip"). */
export const ChipIcon = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <circle cx="12" cy="12" r="10" fill="#B7762F" />
    <circle cx="12" cy="12" r="10" fill="none" stroke="#F6E3B8" strokeWidth="2.4" strokeDasharray="3.2 3.1" />
    <circle cx="12" cy="12" r="5.6" fill="#2A1A0C" stroke="#E0A85A" strokeWidth="1.2" />
    <path d="m9.6 10.3 2.4 4.2 2.4-4.2" fill="none" stroke="#F6E3B8" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
