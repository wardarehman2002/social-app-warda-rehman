import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useFriends } from '../hooks/useFriends';
import FriendCard from '../components/friends/FriendCard';

export default function FriendsPage() {
  const { currentUser } = useAuth();
  const { getFriends, unfriend } = useFriends();
  const [friends, setFriends] = useState(() => getFriends(currentUser.id));

  function refresh() {
    setFriends(getFriends(currentUser.id));
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="mb-4 text-xl font-bold text-gray-900 dark:text-gray-100">Friends</h1>

      {friends.length === 0 ? (
        <p className="py-10 text-center text-gray-500 dark:text-gray-400">No friends yet — go to People to connect</p>
      ) : (
        <div className="space-y-3">
          {friends.map((friend) => (
            <FriendCard
              key={friend.id}
              friend={friend}
              onUnfriend={() => {
                unfriend(currentUser.id, friend.id);
                refresh();
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
