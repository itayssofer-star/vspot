import { useApp } from '../../state/AppContext';
import { ChatList } from './ChatList';
import { ChatThread } from './ChatThread';

export function ChatsView() {
  const { activeChatId } = useApp();
  return activeChatId ? <ChatThread profileId={activeChatId} /> : <ChatList />;
}
