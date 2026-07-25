// utils/chatHelpers.js
// Pure helper functions for the Assignment 2 friend system and chat.
// No React state here - callers (hooks/pages) own their own state and
// re-read from storage after every mutation, same pattern as usePosts.js.

import { storage, generateId } from './storage';

/**
 * Always sort both user IDs alphabetically so A->B and B->A produce the
 * SAME conversation id regardless of who opens the chat first.
 */
export function getConversationId(userId1, userId2) {
  return [userId1, userId2].sort().join('_');
}

export function areFriends(userId1, userId2) {
  return storage
    .getFriendRequests()
    .some(
      (r) =>
        r.status === 'accepted' &&
        ((r.fromUserId === userId1 && r.toUserId === userId2) ||
          (r.fromUserId === userId2 && r.toUserId === userId1))
    );
}

export function getFriendsOf(userId) {
  const requests = storage.getFriendRequests();
  const friendIds = requests
    .filter((r) => r.status === 'accepted' && (r.fromUserId === userId || r.toUserId === userId))
    .map((r) => (r.fromUserId === userId ? r.toUserId : r.fromUserId));
  return storage.getUsers().filter((u) => friendIds.includes(u.id));
}

/**
 * Relationship of `otherUserId` as seen FROM `currentUserId`.
 * Returns: 'self' | 'friends' | 'sent' | 'received' | 'none'
 */
export function getRelationship(currentUserId, otherUserId) {
  if (currentUserId === otherUserId) return 'self';

  const rel = storage
    .getFriendRequests()
    .find(
      (r) =>
        (r.fromUserId === currentUserId && r.toUserId === otherUserId) ||
        (r.fromUserId === otherUserId && r.toUserId === currentUserId)
    );

  if (!rel || rel.status === 'rejected') return 'none';
  if (rel.status === 'accepted') return 'friends';
  if (rel.fromUserId === currentUserId) return 'sent';
  return 'received';
}

export function getMutualFriendsCount(userIdA, userIdB) {
  const friendsA = getFriendsOf(userIdA).map((u) => u.id);
  const friendsB = getFriendsOf(userIdB).map((u) => u.id);
  return friendsA.filter((id) => friendsB.includes(id)).length;
}

// ---- messages / conversations ----

export function getMessagesFor(userId, friendId) {
  const conversationId = getConversationId(userId, friendId);
  return storage
    .getMessages()
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

export function appendMessage({ senderId, receiverId, type = 'text', content, aiGenerated = false }) {
  const message = {
    id: generateId('msg'),
    conversationId: getConversationId(senderId, receiverId),
    senderId,
    receiverId,
    type,
    content,
    timestamp: new Date().toISOString(),
    read: false,
    aiGenerated,
  };
  storage.setMessages([...storage.getMessages(), message]);
  return message;
}

export function markConversationRead(userId, friendId) {
  const conversationId = getConversationId(userId, friendId);
  storage.setMessages(
    storage
      .getMessages()
      .map((m) => (m.conversationId === conversationId && m.receiverId === userId ? { ...m, read: true } : m))
  );
}

/** Sorted by most recent message first, one row per friend. */
export function getConversations(userId) {
  const messages = storage.getMessages();

  return getFriendsOf(userId)
    .map((friend) => {
      const conversationId = getConversationId(userId, friend.id);
      const thread = messages
        .filter((m) => m.conversationId === conversationId)
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      const lastMessage = thread[thread.length - 1] || null;
      const unreadCount = thread.filter((m) => m.receiverId === userId && !m.read).length;
      return { friend, conversationId, lastMessage, unreadCount };
    })
    .sort((a, b) => {
      const ta = a.lastMessage ? new Date(a.lastMessage.timestamp) : 0;
      const tb = b.lastMessage ? new Date(b.lastMessage.timestamp) : 0;
      return tb - ta;
    });
}

export function getTotalUnread(userId) {
  return getConversations(userId).reduce((sum, c) => sum + c.unreadCount, 0);
}
