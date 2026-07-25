import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useFriends } from '../hooks/useFriends';
import { storage } from '../utils/storage';
import FriendRequestCard from '../components/friends/FriendRequestCard';

export default function PeoplePage() {
  const { currentUser } = useAuth();
  const { getPeopleSuggestions, getMutualCount, sendRequest, acceptRequest, rejectRequest } = useFriends();
  const [suggestions, setSuggestions] = useState(() => getPeopleSuggestions(currentUser.id));

  function refresh() {
    setSuggestions(getPeopleSuggestions(currentUser.id));
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="mb-4 text-xl font-bold text-gray-900 dark:text-gray-100">People You May Know</h1>

      {suggestions.length === 0 ? (
        <p className="py-10 text-center text-gray-500 dark:text-gray-400">No suggestions right now — check back later.</p>
      ) : (
        <div className="space-y-3">
          {suggestions.map(({ user, relationship }) => {
            return (
              <FriendRequestCard
                key={user.id}
                user={user}
                relationship={relationship}
                mutualCount={getMutualCount(currentUser.id, user.id)}
                onAdd={() => {
                  sendRequest(currentUser.id, user.id);
                  refresh();
                }}
                onAccept={() => {
                  const req = findIncomingRequest(currentUser.id, user.id);
                  if (req) acceptRequest(req.id);
                  refresh();
                }}
                onReject={() => {
                  const req = findIncomingRequest(currentUser.id, user.id);
                  if (req) rejectRequest(req.id);
                  refresh();
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

// Small local helper — find the pending request FROM `otherUserId` TO `currentUserId`.
function findIncomingRequest(currentUserId, otherUserId) {
  return storage
    .getFriendRequests()
    .find((r) => r.fromUserId === otherUserId && r.toUserId === currentUserId && r.status === 'pending');
}
