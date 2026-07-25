import { storage, generateId } from '../utils/storage';
import { getFriendsOf, getRelationship, getMutualFriendsCount } from '../utils/chatHelpers';

/**
 * Collection of pure friend-system helpers, mirroring the style of usePosts.js:
 * no internal state - callers keep their own state and re-read after mutations.
 */
export function useFriends() {
  function getFriends(userId) {
    return getFriendsOf(userId);
  }

  function getReceivedRequests(userId) {
    return storage.getFriendRequests().filter((r) => r.toUserId === userId && r.status === 'pending');
  }

  function getSentRequests(userId) {
    return storage.getFriendRequests().filter((r) => r.fromUserId === userId && r.status === 'pending');
  }

  function getRelationshipWith(currentUserId, otherUserId) {
    return getRelationship(currentUserId, otherUserId);
  }

  function getMutualCount(userIdA, userIdB) {
    return getMutualFriendsCount(userIdA, userIdB);
  }

  /**
   * "People You May Know" - everyone except the current user and existing friends,
   * sorted: users who requested ME first, then no-connection, then already-sent-by-me.
   */
  function getPeopleSuggestions(currentUserId) {
    const users = storage.getUsers().filter((u) => u.id !== currentUserId);
    const friendIds = getFriendsOf(currentUserId).map((f) => f.id);
    const candidates = users.filter((u) => !friendIds.includes(u.id));

    const rank = { received: 0, none: 1, sent: 2 };
    return candidates
      .map((u) => ({ user: u, relationship: getRelationship(currentUserId, u.id) }))
      .filter((entry) => entry.relationship !== 'friends')
      .sort((a, b) => rank[a.relationship] - rank[b.relationship]);
  }

  function sendRequest(fromUserId, toUserId) {
    const requests = storage.getFriendRequests();
    const newRequest = {
      id: generateId('req'),
      fromUserId,
      toUserId,
      status: 'pending',
      sentAt: new Date().toISOString(),
      respondedAt: null,
    };
    storage.setFriendRequests([...requests, newRequest]);
    return newRequest;
  }

  function acceptRequest(requestId) {
    const updated = storage
      .getFriendRequests()
      .map((r) => (r.id === requestId ? { ...r, status: 'accepted', respondedAt: new Date().toISOString() } : r));
    storage.setFriendRequests(updated);
  }

  function rejectRequest(requestId) {
    const updated = storage
      .getFriendRequests()
      .map((r) => (r.id === requestId ? { ...r, status: 'rejected', respondedAt: new Date().toISOString() } : r));
    storage.setFriendRequests(updated);
  }

  function cancelRequest(requestId) {
    storage.setFriendRequests(storage.getFriendRequests().filter((r) => r.id !== requestId));
  }

  /** Unfriend = remove the accepted request between the two users entirely. */
  function unfriend(userIdA, userIdB) {
    storage.setFriendRequests(
      storage
        .getFriendRequests()
        .filter(
          (r) =>
            !(
              (r.fromUserId === userIdA && r.toUserId === userIdB) ||
              (r.fromUserId === userIdB && r.toUserId === userIdA)
            )
        )
    );
  }

  return {
    getFriends,
    getReceivedRequests,
    getSentRequests,
    getRelationshipWith,
    getMutualCount,
    getPeopleSuggestions,
    sendRequest,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    unfriend,
  };
}
