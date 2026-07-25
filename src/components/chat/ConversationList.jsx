import { Link } from 'react-router-dom';
import ConversationItem from './ConversationItem';

export default function ConversationList({ conversations, activeFriendId, onSelect }) {
  if (conversations.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-gray-500 dark:text-gray-400">
        You have no friends yet —{' '}
        <Link to="/people" className="font-medium text-primary-600 hover:underline">
          go to People
        </Link>{' '}
        to connect
      </div>
    );
  }

  return (
    <div className="space-y-1 overflow-y-auto p-2">
      {conversations.map((c) => (
        <ConversationItem
          key={c.friend.id}
          conversation={c}
          active={c.friend.id === activeFriendId}
          onClick={() => onSelect(c.friend.id)}
        />
      ))}
    </div>
  );
}
