export type Lang = 'en' | 'he' | 'ar' | 'ru';

/** A localized string. */
export interface L {
  en: string;
  he: string;
  /** Optional: otherwise looked up by the English text in src/i18n/content.ts. */
  ar?: string;
  ru?: string;
}

export type Intent = 'drinks' | 'chat' | 'dance' | 'deep';
export type Gender = 'woman' | 'man' | 'nonbinary';
export type PromptKey = 'ideal' | 'askMe' | 'tonight';

export interface Spot {
  id: string;
  name: L;
  vibe: L;
  emoji: string;
  /** Position on the stylized area map, in percent. */
  x: number;
  y: number;
}

export interface Profile {
  id: string;
  name: L;
  age: number;
  gender: Gender;
  spotId: string;
  hue: number;
  bio: L;
  intents: Intent[];
  prompt: { key: PromptKey; answer: L };
  distanceKm: number;
  lastActiveMin: number;
  /** Optional photo URL (e.g. /profiles/maya.jpg). Falls back to a gradient initial. */
  photo?: string;
  /** Large 3:4 portrait for the live video date (e.g. /video/maya.jpg). */
  portrait?: string;
}

export type VenueCategory = 'bar' | 'restaurant' | 'hangout';

export interface Venue {
  id: string;
  name: L;
  category: VenueCategory;
  spotId: string;
  emoji: string;
  perk: L;
  details: L;
  passPrice: number;
  rating: number;
  distanceKm: number;
  hours: string;
  /** Unsplash photo id (the "1234567890-abcdef" part of images.unsplash.com/photo-…). */
  photo: string;
  /** Pinned to the top of Date Perks as the hero card. */
  featured?: boolean;
}

export interface Message {
  id: string;
  from: 'me' | 'them';
  at: number;
  /** Free text typed by the user. */
  text?: string;
  /** Localized text (seeded / mock replies). */
  textL?: L;
  /** Attached date-perk suggestion. */
  venueId?: string;
  /** In-chat call request card (sent by me; the other person approves). */
  call?: { kind: CallKind; status: 'pending' | 'approved' | 'done' };
  /** Game invite card (sent by me); she accepts, then both play a shared round. */
  game?: { gameId: import('./data/games').GameId; status: 'pending' | 'accepted' | 'done'; score?: number; total?: number };
}

export type CallKind = 'voice' | 'video';

/** A finished voice / video call, for the Calls tab history. */
export interface CallRecord {
  id: string;
  profileId: string;
  kind: CallKind;
  startedAt: number;
  durationSec: number;
}

/** online: active now (≤5 min) · recent: seen in the last 3 days · inactive: longer (no dot). */
export type Presence = 'online' | 'recent' | 'inactive';

export interface Conversation {
  profileId: string;
  messages: Message[];
  unread: number;
  /** When this live-night chat window closes (epoch ms); shown as a "12m left" pill. */
  expiresAt?: number;
}

export interface PerkPass {
  id: string;
  venueId: string;
  code: string;
  phone: string;
  purchasedAt: number;
  status: 'active' | 'used';
}

/** hub = "My dates" (V SPOT medallion tab); chats has no tab of its own (opened from Online / the hub). */
export type Tab = 'hub' | 'games' | 'dates' | 'places' | 'online' | 'chats';

export type VideoSceneId = 'cafe' | 'beach' | 'horses' | 'sunset' | 'forest' | 'city' | 'lounge' | 'night' | 'travel';

export type OnboardingStage = 'splash' | 'photo' | 'app';
export type PolishPreset = 'natural' | 'golden' | 'neon';

export type DateTypeId = 'coffee' | 'horses' | 'beach' | 'drinks';

export interface DateType {
  id: DateTypeId;
  name: L;
  short: L;
  desc: L;
  emoji: string;
  /** Two colors for the thumbnail gradient. */
  colors: [string, string];
}

export interface DateInvite {
  profileId: string;
  dateType: DateTypeId;
  status: 'sent' | 'accepted' | 'declined';
  sentAt: number;
}

/** chatting → (timer ends) decision → date | continued */
export type TimedChatPhase = 'chatting' | 'decision' | 'date' | 'continued';

export interface TimedChat {
  profileId: string;
  dateType: DateTypeId;
  endsAt: number;
  phase: TimedChatPhase;
}

export interface DiscoveryFilters {
  intents: Intent[];
  show: 'everyone' | 'women' | 'men';
  ageMin: number;
  ageMax: number;
  maxKm: number;
}
