import { useApp } from './state/AppContext';
import { useMe } from './state/MeContext';
import { useDateFlow } from './state/DateFlowContext';
import { StatusBar } from './components/StatusBar';
import { BottomNav } from './components/BottomNav';
import { OnboardingFlow } from './features/onboarding/OnboardingFlow';
import { useEffect } from 'react';
import { OnlineView } from './features/online/OnlineView';
import { MyDatesView } from './features/hub/MyDatesView';
import { ChatsView } from './features/chat/ChatsView';
import { CallsView } from './features/calls/CallsView';
import { ActiveCallScreen } from './features/calls/ActiveCallScreen';
import { GamesView } from './features/games/GamesView';
import { GameScreen } from './features/games/GameScreen';
import { PlacesView } from './features/places/PlacesView';
import { IncomingInviteScreen } from './features/invite/IncomingInviteScreen';
import { TimedChatScreen } from './features/invite/TimedChatScreen';

const shell = 'mx-auto flex h-dvh w-full max-w-md flex-col shadow-2xl ring-1 ring-[rgb(var(--c-line)/0.12)]';

export default function App() {
  const { tab, setTab, activeChatId } = useApp();
  const { stage } = useMe();
  const { previewProfileId, timedChat, timedChatOpen } = useDateFlow();
  const chatOpen = tab === 'chats' && !!activeChatId;

  // Splash → photo upgrade → always land on Online, so people are the first thing you see
  useEffect(() => {
    if (stage === 'app') setTab('online');
  }, [stage, setTab]);

  if (stage !== 'app') {
    return (
      <div className={shell}>
        <OnboardingFlow />
      </div>
    );
  }

  return (
    <div className={`${shell} animate-fade-in`}>
      <StatusBar />
      <main className={`flex-1 ${chatOpen ? 'overflow-hidden' : 'overflow-y-auto'}`}>
        {tab === 'online' && <OnlineView />}
        {tab === 'hub' && <MyDatesView />}
        {tab === 'games' && <GamesView />}
        {tab === 'dates' && <CallsView />}
        {tab === 'chats' && <ChatsView />}
        {tab === 'places' && <PlacesView />}
      </main>
      <BottomNav />

      {timedChat && timedChatOpen && <TimedChatScreen />}
      {previewProfileId && <IncomingInviteScreen />}
      <ActiveCallScreen />
      <GameScreen />
    </div>
  );
}
