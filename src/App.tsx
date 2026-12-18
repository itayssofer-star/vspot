import { useApp } from './state/AppContext';
import { useMe } from './state/MeContext';
import { useDateFlow } from './state/DateFlowContext';
import { StatusBar } from './components/StatusBar';
import { BottomNav } from './components/BottomNav';
import { OnboardingFlow } from './features/onboarding/OnboardingFlow';
import { DiscoverView } from './features/discover/DiscoverView';
import { ChatsView } from './features/chat/ChatsView';
import { DatesView } from './features/dates/DatesView';
import { PlacesView } from './features/places/PlacesView';
import { IncomingInviteScreen } from './features/invite/IncomingInviteScreen';
import { TimedChatScreen } from './features/invite/TimedChatScreen';

const shell = 'mx-auto flex h-dvh w-full max-w-md flex-col shadow-2xl ring-1 ring-[rgb(var(--c-line)/0.12)]';

export default function App() {
  const { tab, activeChatId } = useApp();
  const { stage } = useMe();
  const { previewProfileId, timedChat, timedChatOpen } = useDateFlow();
  const chatOpen = tab === 'chats' && !!activeChatId;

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
        {tab === 'discover' && <DiscoverView />}
        {tab === 'dates' && <DatesView />}
        {tab === 'chats' && <ChatsView />}
        {tab === 'places' && <PlacesView />}
      </main>
      <BottomNav />

      {timedChat && timedChatOpen && <TimedChatScreen />}
      {previewProfileId && <IncomingInviteScreen />}
    </div>
  );
}
