import { useEffect } from 'react';
import {
  getMessagesFor,
  appendMessage,
  markConversationRead,
  getConversations,
  areFriends,
} from '../utils/chatHelpers';

/**
 * Pure chat helpers, same no-internal-state style as usePosts.js.
 * Pages own their own useState and call refresh() after every mutation.
 */
export function useChat() {
  function getThread(userId, friendId) {
    return getMessagesFor(userId, friendId);
  }

  function getAllConversations(userId) {
    return getConversations(userId);
  }

  function sendMessage({ senderId, receiverId, type, content, aiGenerated }) {
    const message = appendMessage({ senderId, receiverId, type, content, aiGenerated });
    // The native `storage` event only fires in OTHER tabs, not this one -
    // dispatch it manually here so the sender's own UI (sidebar, badges) updates too.
    window.dispatchEvent(new StorageEvent('storage', { key: 'messages' }));
    return message;
  }

  function markRead(userId, friendId) {
    markConversationRead(userId, friendId);
  }

  function isFriendOf(userIdA, userIdB) {
    return areFriends(userIdA, userIdB);
  }

  return { getThread, getAllConversations, sendMessage, markRead, isFriendOf };
}

/**
 * Subscribes to the browser's native `storage` event, which fires in other
 * tabs whenever localStorage is written from this tab (or another one on the
 * same origin). This is how real-time chat works with no backend.
 * Always cleans up with removeEventListener to avoid memory leaks.
 */
export function useStorageListener(onChange) {
  useEffect(() => {
    function handleStorage(event) {
      onChange(event);
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [onChange]);
}
