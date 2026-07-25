import { Link } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

/**
 * Used on the People page. `relationship` drives which action button shows:
 * 'none' -> Add Friend, 'sent' -> Request Sent (disabled),
 * 'received' -> Accept + Reject.
 */
export default function FriendRequestCard({ user, relationship, mutualCount, onAdd, onAccept, onReject }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-soft dark:border-gray-700 dark:bg-gray-800">
      <Link to={`/profile/${user.id}`}>
        <Avatar src={user.avatar} name={user.name} size="md" />
      </Link>

      <div className="min-w-0 flex-1">
        <Link
          to={`/profile/${user.id}`}
          className="font-semibold text-gray-900 hover:underline dark:text-gray-100"
        >
          {user.name}
        </Link>
        <p className="truncate text-sm text-gray-500 dark:text-gray-400">
          {user.bio ? (user.bio.length > 60 ? `${user.bio.slice(0, 60)}...` : user.bio) : 'No bio yet'}
        </p>
        {typeof mutualCount === 'number' && (
          <p className="text-xs text-primary-600 dark:text-primary-400">
            {mutualCount} mutual friend{mutualCount === 1 ? '' : 's'}
          </p>
        )}
      </div>

      {relationship === 'none' && (
        <Button size="sm" variant="primary" onClick={onAdd}>
          Add Friend
        </Button>
      )}

      {relationship === 'sent' && (
        <Button size="sm" variant="secondary" disabled className="cursor-not-allowed opacity-60">
          Request Sent
        </Button>
      )}

      {relationship === 'received' && (
        <div className="flex gap-2">
          <Button size="sm" variant="primary" onClick={onAccept}>
            Accept
          </Button>
          <Button size="sm" variant="ghost" onClick={onReject}>
            Reject
          </Button>
        </div>
      )}
    </div>
  );
}
