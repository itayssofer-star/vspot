import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CallKind, CallRecord, Conversation, Message, PerkPass, Tab } from '../types';
import { MOCK_REPLIES, SEED_CONVERSATIONS } from '../data/chat';
import { useEveningStatus, type EveningStatus } from '../hooks/useEveningStatus';
import { makeId, makePassCode } from '../utils/ids';
import { usePersistentState } from '../hooks/usePersistentState';
import type { L } from '../types';
import type { GameId } from '../data/games';

export interface ActiveGame {
  profileId: string;
  gameId: GameId;
  messageId: string;
}

/** Mutual messages needed (OR one finished icebreaker game) to unlock voice calls + tonight's venue discount. */
export const UNLOCK_MUTUAL = 8;

/** Mutual messages: back-and-forth exchanges, i.e. the smaller of my and her text messages (cards don't count). */
export const mutualFrom = (conv: Conversation | undefined) => {
  if (!conv) return 0;
  const text = conv.messages.filter((m) => !m.call && !m.game);
  const mine = text.filter((m) => m.from === 'me').length;
  const hers = text.filter((m) => m.from === 'them').length;
  return Math.min(mine, hers);
};

/** Unlock state for a chat: 8 mutual messages or a finished game together. */
export function unlockOf(conv: Conversation | undefined) {
  const mutual = mutualFrom(conv);
  const gameDone = !!conv?.messages.some((m) => m.game?.status === 'done');
  return { mutual, gameDone, left: Math.max(0, UNLOCK_MUTUAL - mutual), unlocked: gameDone || mutual >= UNLOCK_MUTUAL };
}

export interface ApprovedCall {
  profileId: string;
  messageId: string;
  kind: CallKind;
  at: number;
}

export interface ActiveCall {
  profileId: string;
  kind: CallKind;
  messageId: string;
}

const APPROVED_REPLY: L = { en: 'Sure, approved! Call me 😊', he: 'בשמחה, אישרתי! תתקשר/י 😊', ar: 'بكل سرور، وافقت! اتصل بي 😊', ru: 'С радостью, одобрила! Звони 😊' };

const hoursAgo = (h: number) => Date.now() - h * 3_600_000;
/** A couple of past calls so the history isn't empty on first launch (demo). */
const SEED_HISTORY: CallRecord[] = [
  { id: 'c-seed-1', profileId: 'talia', kind: 'video', startedAt: hoursAgo(26), durationSec: 14 * 60 + 12 },
  { id: 'c-seed-2', profileId: 'roy', kind: 'voice', startedAt: hoursAgo(50), durationSec: 6 * 60 + 41 },
];

interface AppValue {
  evening: EveningStatus;

  tab: Tab;
  setTab: (tab: Tab) => void;
  /** Last tab before the Messages screen, for its back arrow. */
  prevTab: Exclude<Tab, 'chats'>;

  checkedInSpotId: string | null;
  toggleCheckIn: (spotId: string) => void;

  conversations: Record<string, Conversation>;
  activeChatId: string | null;
  typing: Record<string, boolean>;
  openChat: (profileId: string) => void;
  closeChat: () => void;
  sendMessage: (profileId: string, msg: Pick<Message, 'text' | 'textL' | 'venueId'>) => void;
  /** Add an incoming message from the other person (no auto-reply). */
  receiveMessage: (profileId: string, msg: Pick<Message, 'text' | 'textL'>) => void;
  markRead: (profileId: string) => void;
  unreadTotal: number;

  /** Send an in-chat call request card; the other person approves it (simulated). */
  requestCall: (profileId: string, kind: CallKind) => void;
  /** Approved requests not yet used, newest first (Calls tab). */
  approvedCalls: ApprovedCall[];
  activeCall: ActiveCall | null;
  startCall: (call: ActiveCall) => void;
  /** End the active call; logs it to history. */
  finishCall: (durationSec: number) => void;
  callHistory: CallRecord[];

  /** Send a game invite card into the chat with this person; returns the message id. */
  sendGameInvite: (profileId: string, gameId: GameId) => string;
  /** She accepted (demo: simulated) → both enter the shared game window. */
  acceptGame: (profileId: string, messageId: string) => void;
  activeGame: ActiveGame | null;
  /** Leave the game window; with a score the invite card is marked done. */
  finishGame: (result?: { score: number; total: number }) => void;
  /** Open, not finished game invite per person (for the chip on their avatar). */
  openGameInvites: Record<string, { gameId: GameId; messageId: string; status: 'pending' | 'accepted' }>;

  passes: PerkPass[];
  addPass: (venueId: string, phone: string) => PerkPass;
  markPassUsed: (passId: string) => void;
}

const AppContext = createContext<AppValue | null>(null);

const seed = () => Object.fromEntries(SEED_CONVERSATIONS.map((c) => [c.profileId, c]));

export function AppProvider({ children }: { children: ReactNode }) {
  const evening = useEveningStatus();
  const [tab, setTabState] = useState<Tab>('online');
  const [prevTab, setPrevTab] = useState<Exclude<Tab, 'chats'>>('online');
  const setTab = useCallback((next: Tab) => {
    setTabState((cur) => {
      if (next === 'chats' && cur !== 'chats') setPrevTab(cur);
      return next;
    });
  }, []);
  const [checkedInSpotId, setCheckedInSpotId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Record<string, Conversation>>(seed);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [typing, setTyping] = useState<Record<string, boolean>>({});
  const [passes, setPasses] = useState<PerkPass[]>([]);
  const [activeCall, setActiveCall] = useState<ActiveCall | null>(null);
  const [activeGame, setActiveGame] = useState<ActiveGame | null>(null);
  const [callHistory, setCallHistory] = usePersistentState<CallRecord[]>('callHistory', SEED_HISTORY);

  // Ref so delayed mock replies know whether the thread is open.
  const activeChatRef = useRef(activeChatId);
  useEffect(() => {
    activeChatRef.current = activeChatId;
  }, [activeChatId]);

  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const toggleCheckIn = useCallback(
    (spotId: string) => setCheckedInSpotId((cur) => (cur === spotId ? null : spotId)),
    [],
  );

  const openChat = useCallback((profileId: string) => {
    setConversations((prev) => ({
      ...prev,
      [profileId]: prev[profileId] ? { ...prev[profileId], unread: 0 } : { profileId, messages: [], unread: 0 },
    }));
    setActiveChatId(profileId);
    setTab('chats');
  }, []);

  const closeChat = useCallback(() => setActiveChatId(null), []);

  const appendMessage = useCallback((profileId: string, message: Message, bumpUnread: boolean) => {
    setConversations((prev) => {
      const conv = prev[profileId] ?? { profileId, messages: [], unread: 0 };
      return {
        ...prev,
        [profileId]: { ...conv, messages: [...conv.messages, message], unread: conv.unread + (bumpUnread ? 1 : 0) },
      };
    });
  }, []);

  const sendMessage = useCallback<AppValue['sendMessage']>(
    (profileId, msg) => {
      appendMessage(profileId, { id: makeId(), from: 'me', at: Date.now(), ...msg }, false);

      // Simulate the other side typing and replying.
      const typingDelay = 600 + Math.random() * 600;
      const replyDelay = typingDelay + 1200 + Math.random() * 1200;
      timers.current.push(
        window.setTimeout(() => setTyping((t) => ({ ...t, [profileId]: true })), typingDelay),
        window.setTimeout(() => {
          setTyping((t) => ({ ...t, [profileId]: false }));
          const reply = msg.venueId ? MOCK_REPLIES[3] : MOCK_REPLIES[Math.floor(Math.random() * MOCK_REPLIES.length)];
          appendMessage(
            profileId,
            { id: makeId(), from: 'them', at: Date.now(), textL: reply },
            activeChatRef.current !== profileId,
          );
        }, replyDelay),
      );
    },
    [appendMessage],
  );

  const receiveMessage = useCallback<AppValue['receiveMessage']>(
    (profileId, msg) =>
      appendMessage(profileId, { id: makeId(), from: 'them', at: Date.now(), ...msg }, activeChatRef.current !== profileId),
    [appendMessage],
  );

  const markRead = useCallback(
    (profileId: string) =>
      setConversations((prev) =>
        prev[profileId]?.unread ? { ...prev, [profileId]: { ...prev[profileId], unread: 0 } } : prev,
      ),
    [],
  );

  const addPass = useCallback((venueId: string, phone: string) => {
    const pass: PerkPass = { id: makeId(), venueId, phone, code: makePassCode(), purchasedAt: Date.now(), status: 'active' };
    setPasses((p) => [pass, ...p]);
    return pass;
  }, []);

  const markPassUsed = useCallback(
    (passId: string) => setPasses((p) => p.map((x) => (x.id === passId ? { ...x, status: 'used' } : x))),
    [],
  );

  const patchMessage = useCallback((profileId: string, messageId: string, patch: (m: Message) => Message) => {
    setConversations((prev) => {
      const conv = prev[profileId];
      if (!conv) return prev;
      return { ...prev, [profileId]: { ...conv, messages: conv.messages.map((m) => (m.id === messageId ? patch(m) : m)) } };
    });
  }, []);

  const conversationsRef = useRef(conversations);
  conversationsRef.current = conversations;

  const requestCall = useCallback<AppValue['requestCall']>(
    (profileId, kind) => {
      const conv = conversationsRef.current[profileId];
      // Gate: her replies, and at most one open request per chat
      if (!unlockOf(conv).unlocked) return;
      if (conv?.messages.some((m) => m.call && m.call.status !== 'done')) return;
      const id = makeId();
      appendMessage(profileId, { id, from: 'me', at: Date.now(), call: { kind, status: 'pending' } }, false);
      // Simulated: she sees the card and taps "Approve"
      const delay = 2500 + Math.random() * 1500;
      timers.current.push(
        window.setTimeout(() => {
          patchMessage(profileId, id, (m) => ({ ...m, call: { kind, status: 'approved' } }));
          appendMessage(profileId, { id: makeId(), from: 'them', at: Date.now(), textL: APPROVED_REPLY }, activeChatRef.current !== profileId);
        }, delay),
      );
    },
    [appendMessage, patchMessage],
  );

  const approvedCalls = useMemo(
    () =>
      Object.values(conversations)
        .flatMap((c) => c.messages.filter((m) => m.call?.status === 'approved').map((m) => ({ profileId: c.profileId, messageId: m.id, kind: m.call!.kind, at: m.at })))
        .sort((a, b) => b.at - a.at),
    [conversations],
  );

  const startCall = useCallback((call: ActiveCall) => setActiveCall(call), []);

  const activeCallRef = useRef(activeCall);
  activeCallRef.current = activeCall;
  const finishCall = useCallback(
    (durationSec: number) => {
      const call = activeCallRef.current;
      if (!call) return;
      patchMessage(call.profileId, call.messageId, (m) => ({ ...m, call: { kind: call.kind, status: 'done' } }));
      setCallHistory((h) => [{ id: makeId(), profileId: call.profileId, kind: call.kind, startedAt: Date.now() - durationSec * 1000, durationSec: Math.max(0, Math.round(durationSec)) }, ...h].slice(0, 50));
      setActiveCall(null);
    },
    [patchMessage, setCallHistory],
  );

  const sendGameInvite = useCallback<AppValue['sendGameInvite']>(
    (profileId, gameId) => {
      const id = makeId();
      appendMessage(profileId, { id, from: 'me', at: Date.now(), game: { gameId, status: 'pending' } }, false);
      return id;
    },
    [appendMessage],
  );

  const acceptGame = useCallback<AppValue['acceptGame']>(
    (profileId, messageId) => {
      const msg = conversationsRef.current[profileId]?.messages.find((m) => m.id === messageId);
      if (!msg?.game) return;
      const { gameId } = msg.game;
      patchMessage(profileId, messageId, (m) => (m.game ? { ...m, game: { ...m.game, status: 'accepted' } } : m));
      setActiveGame({ profileId, gameId, messageId });
    },
    [patchMessage],
  );

  const activeGameRef = useRef(activeGame);
  activeGameRef.current = activeGame;
  const finishGame = useCallback<AppValue['finishGame']>(
    (result) => {
      const g = activeGameRef.current;
      if (g && result) {
        patchMessage(g.profileId, g.messageId, (m) => (m.game ? { ...m, game: { ...m.game, status: 'done', score: result.score, total: result.total } } : m));
      }
      setActiveGame(null);
    },
    [patchMessage],
  );

  const openGameInvites = useMemo(() => {
    const out: AppValue['openGameInvites'] = {};
    for (const c of Object.values(conversations)) {
      const m = [...c.messages].reverse().find((x) => x.game && x.game.status !== 'done');
      if (m?.game) out[c.profileId] = { gameId: m.game.gameId, messageId: m.id, status: m.game.status as 'pending' | 'accepted' };
    }
    return out;
  }, [conversations]);

  const unreadTotal = useMemo(
    () => Object.values(conversations).reduce((n, c) => n + c.unread, 0),
    [conversations],
  );

  const value: AppValue = {
    evening,
    tab,
    setTab,
    prevTab,
    checkedInSpotId,
    toggleCheckIn,
    conversations,
    activeChatId,
    typing,
    openChat,
    closeChat,
    sendMessage,
    receiveMessage,
    markRead,
    unreadTotal,
    requestCall,
    approvedCalls,
    activeCall,
    startCall,
    finishCall,
    callHistory,
    sendGameInvite,
    acceptGame,
    activeGame,
    finishGame,
    openGameInvites,
    passes,
    addPass,
    markPassUsed,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
