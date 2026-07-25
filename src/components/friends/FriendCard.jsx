import { Link, useNavigate } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

export default function FriendCard({ friend, onUnfriend }) {
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-soft dark:border-gray-700 dark:bg-gray-800">
      <Link to={`/profile/${friend.id}`}>
        <Avatar src={friend.avatar} name={friend.name} size="md" />
      </Link>

      <div className="min-w-0 flex-1">
        <Link
          to={`/profile/${friend.id}`}
          className="font-semibold text-gray-900 hover:underline dark:text-gray-100"
        >
          {friend.name}
        </Link>
        <p className="truncate text-sm text-gray-500 dark:text-gray-400">{friend.bio || 'No bio yet'}</p>
      </div>

      <div className="flex gap-2">
        <Button size="sm" variant="primary" onClick={() => navigate(`/chat/${friend.id}`)}>
          Message
        </Button>
        <Button size="sm" variant="ghost" onClick={onUnfriend}>
          Unfriend
        </Button>
      </div>
    </div>
  );
}
