import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { DateInvite, DateTypeId, TimedChat } from '../types';
import { useApp } from './AppContext';
import { localize } from '../i18n/content';
import { dateTypeById } from '../data/dateTypes';

export const TIMED_CHAT_MS = 15 * 60_000;

interface DateFlowValue {
  invites: Record<string, DateInvite>;
  sendInvite: (profileId: string, dateType: DateTypeId) => void;

  /** Profile whose "incoming invite" screen is being previewed (two-sided demo). */
  previewProfileId: string | null;
  openPreview: (profileId: string) => void;
  closePreview: () => void;
  respond: (profileId: string, accept: boolean) => void;

  timedChat: TimedChat | null;
  timedChatOpen: boolean;
  openTimedChat: () => void;
  closeTimedChat: () => void;
  /** Demo: jump the timer to 00:00. */
  endTimerNow: () => void;
  markTimeUp: () => void;
  decide: (choice: 'date' | 'continue') => void;
}

const DateFlowContext = createContext<DateFlowValue | null>(null);

export function DateFlowProvider({ children }: { children: ReactNode }) {
  const { receiveMessage } = useApp();
  const [invites, setInvites] = useState<Record<string, DateInvite>>({});
  const [previewProfileId, setPreviewProfileId] = useState<string | null>(null);
  const [timedChat, setTimedChat] = useState<TimedChat | null>(null);
  const [timedChatOpen, setTimedChatOpen] = useState(false);

  const sendInvite = useCallback((profileId: string, dateType: DateTypeId) => {
    setInvites((p) => ({ ...p, [profileId]: { profileId, dateType, status: 'sent', sentAt: Date.now() } }));
  }, []);

  const respond = useCallback(
    (profileId: string, accept: boolean) => {
      const invite = invites[profileId];
      if (!invite) return;
      setInvites((p) => ({ ...p, [profileId]: { ...invite, status: accept ? 'accepted' : 'declined' } }));
      setPreviewProfileId(null);
      if (!accept) return;

      const dt = dateTypeById(invite.dateType);
      receiveMessage(profileId, {
        textL: {
          en: `Accepted your ${dt.name.en} invite! 🎉`,
          he: `ההזמנה ל${dt.name.he} אושרה! 🎉`,
          ar: `قَبِل دعوتك إلى ${localize(dt.name, 'ar')}! 🎉`,
          ru: `Приглашение принято: ${localize(dt.name, 'ru')}! 🎉`,
        },
      });
      setTimedChat({ profileId, dateType: invite.dateType, endsAt: Date.now() + TIMED_CHAT_MS, phase: 'chatting' });
      setTimedChatOpen(true);
    },
    [invites, receiveMessage],
  );

  const setPhase = (phase: TimedChat['phase']) => setTimedChat((c) => (c ? { ...c, phase } : c));

  const value: DateFlowValue = {
    invites,
    sendInvite,
    previewProfileId,
    openPreview: setPreviewProfileId,
    closePreview: () => setPreviewProfileId(null),
    respond,
    timedChat,
    timedChatOpen,
    openTimedChat: () => setTimedChatOpen(true),
    closeTimedChat: () => setTimedChatOpen(false),
    endTimerNow: () => setTimedChat((c) => (c ? { ...c, endsAt: Date.now() } : c)),
    markTimeUp: () => setTimedChat((c) => (c && c.phase === 'chatting' ? { ...c, phase: 'decision' } : c)),
    decide: (choice) => setPhase(choice === 'date' ? 'date' : 'continued'),
  };

  return <DateFlowContext.Provider value={value}>{children}</DateFlowContext.Provider>;
}

export function useDateFlow() {
  const ctx = useContext(DateFlowContext);
  if (!ctx) throw new Error('useDateFlow must be used inside <DateFlowProvider>');
  return ctx;
}
