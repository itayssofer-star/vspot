import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Conversation, Message, PerkPass, Tab } from '../types';
import { MOCK_REPLIES, SEED_CONVERSATIONS } from '../data/chat';
import { useEveningStatus, type EveningStatus } from '../hooks/useEveningStatus';
import { makeId, makePassCode } from '../utils/ids';

interface AppValue {
  evening: EveningStatus;

  tab: Tab;
  setTab: (tab: Tab) => void;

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

  passes: PerkPass[];
  addPass: (venueId: string, phone: string) => PerkPass;
  markPassUsed: (passId: string) => void;
}

const AppContext = createContext<AppValue | null>(null);

const seed = () => Object.fromEntries(SEED_CONVERSATIONS.map((c) => [c.profileId, c]));

export function AppProvider({ children }: { children: ReactNode }) {
  const evening = useEveningStatus();
  const [tab, setTab] = useState<Tab>('discover');
  const [checkedInSpotId, setCheckedInSpotId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Record<string, Conversation>>(seed);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [typing, setTyping] = useState<Record<string, boolean>>({});
  const [passes, setPasses] = useState<PerkPass[]>([]);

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

  const unreadTotal = useMemo(
    () => Object.values(conversations).reduce((n, c) => n + c.unread, 0),
    [conversations],
  );

  const value: AppValue = {
    evening,
    tab,
    setTab,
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
