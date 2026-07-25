import clsx from 'clsx';
import Avatar from '../ui/Avatar';
import { truncate, formatDate } from '../../utils/helpers';

function isOnline(lastSeen) {
  if (!lastSeen) return false;
  return Date.now() - new Date(lastSeen).getTime() < 5 * 60 * 1000;
}

export default function ConversationItem({ conversation, active, onClick }) {
  const { friend, lastMessage, unreadCount } = conversation;

  const preview = lastMessage
    ? lastMessage.type === 'text'
      ? truncate(lastMessage.content, 40)
      : lastMessage.type === 'image'
      ? '📷 Photo'
      : '🎥 Video'
    : 'Say hello 👋';

  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
        active
          ? 'border-l-4 border-primary-600 bg-primary-50 dark:bg-primary-900/30'
          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
      )}
    >
      <Avatar src={friend.avatar} name={friend.name} size="md" online={isOnline(friend.lastSeen)} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{friend.name}</p>
          {lastMessage && (
            <span className="ml-2 shrink-0 text-[11px] text-gray-400">{formatDate(lastMessage.timestamp)}</span>
          )}
        </div>
        <p className="truncate text-xs text-gray-500 dark:text-gray-400">{preview}</p>
      </div>
      {unreadCount > 0 && (
        <span className="ml-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary-600 px-1.5 text-[11px] font-bold text-white">
          {unreadCount}
        </span>
      )}
    </button>
  );
}
