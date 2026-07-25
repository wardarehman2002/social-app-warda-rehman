import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useChat, useStorageListener } from '../hooks/useChat';
import { useAI } from '../hooks/useAI';
import { storage } from '../utils/storage';
import ConversationList from '../components/chat/ConversationList';
import MessageBubble from '../components/chat/MessageBubble';
import MessageInput from '../components/chat/MessageInput';
import MediaPreview from '../components/chat/MediaPreview';
import AISuggestionChips from '../components/chat/AISuggestionChips';
import AIChatBanner from '../components/chat/AIChatBanner';
import TypingIndicator from '../components/chat/TypingIndicator';
import Avatar from '../components/ui/Avatar';

export default function ChatPage() {
  const { userId: friendId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { getThread, getAllConversations, sendMessage, markRead, isFriendOf } = useChat();
  const { suggestReplies, generateAutoReply } = useAI();

  const [conversations, setConversations] = useState(() => getAllConversations(currentUser.id));
  const [messages, setMessages] = useState(() => (friendId ? getThread(currentUser.id, friendId) : []));
  const [text, setText] = useState('');
  const [pendingFile, setPendingFile] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [aiThinking, setAiThinking] = useState(false);
  const [aiDropdownOpen, setAiDropdownOpen] = useState(false);
  const [autoReplyOn, setAutoReplyOn] = useState(() => !!storage.getAiSettings()[currentUser.id]?.aiChatEnabled);
  const [suggestionsOn, setSuggestionsOn] = useState(true);

  const bottomRef = useRef(null);
  const lastHandledIdRef = useRef(null);

  const friend = friendId ? storage.getUserById(friendId) : null;

  function refresh() {
    setConversations(getAllConversations(currentUser.id));
    if (friendId) setMessages(getThread(currentUser.id, friendId));
  }

  useStorageListener((event) => {
    if (event.key === 'messages' || event.key === 'friendRequests') refresh();
  });

  useEffect(() => {
    if (friendId) {
      setMessages(getThread(currentUser.id, friendId));
      markRead(currentUser.id, friendId);
      setConversations(getAllConversations(currentUser.id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [friendId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Mode 1 (always on unless the user turns it off) + Mode 2 auto-reply.
  useEffect(() => {
    if (!friend || messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last.senderId !== friend.id) return; // only react to the friend's messages
    if (lastHandledIdRef.current === last.id) return;
    lastHandledIdRef.current = last.id;

    const recent = messages
      .slice(-5)
      .map((m) => `${m.senderId === currentUser.id ? currentUser.name : friend.name}: ${m.content}`)
      .join('\n');

    if (suggestionsOn) {
      suggestReplies({ userName: currentUser.name, friendName: friend.name, recentMessages: recent }).then(
        setSuggestions
      );
    }

    if (autoReplyOn) {
      setAiThinking(true);
      setTimeout(async () => {
        const reply = await generateAutoReply({ userName: currentUser.name, friendName: friend.name, recentMessages: recent });
        setAiThinking(false);
        if (reply) {
          sendMessage({ senderId: currentUser.id, receiverId: friend.id, type: 'text', content: reply, aiGenerated: true });
          refresh();
        } else {
          alert('AI reply failed — please reply manually');
        }
      }, 1500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, friend, autoReplyOn, suggestionsOn]);

  if (friendId && !friend) return <Navigate to="/friends" replace />;
  if (friendId && !isFriendOf(currentUser.id, friendId)) return <Navigate to="/friends" replace />;

  function handleSend() {
    if (!text.trim() && !pendingFile) return;
    if (pendingFile) {
      sendMessage({ senderId: currentUser.id, receiverId: friendId, type: pendingFile.type, content: pendingFile.data });
    }
    if (text.trim()) {
      sendMessage({ senderId: currentUser.id, receiverId: friendId, type: 'text', content: text.trim() });
    }
    setText('');
    setPendingFile(null);
    setSuggestions([]);
    refresh();
  }

  function toggleAiMode(mode) {
    setAiDropdownOpen(false);
    if (mode === 'suggest') {
      setSuggestionsOn(true);
      setAutoReplyOn(false);
      persistAiSetting(false);
    } else if (mode === 'auto') {
      setSuggestionsOn(true);
      setAutoReplyOn(true);
      persistAiSetting(true);
    } else {
      setSuggestionsOn(false);
      setAutoReplyOn(false);
      persistAiSetting(false);
    }
  }

  function persistAiSetting(enabled) {
    const all = storage.getAiSettings();
    storage.setAiSettings({
      ...all,
      [currentUser.id]: { ...(all[currentUser.id] || { aiPersonality: 'friendly' }), aiChatEnabled: enabled },
    });
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-57px)] max-w-5xl">
      <aside className="hidden w-72 shrink-0 border-r border-gray-100 dark:border-gray-800 sm:flex sm:flex-col">
        <h2 className="px-4 pt-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Messages</h2>
        <ConversationList conversations={conversations} activeFriendId={friendId} onSelect={(id) => navigate(`/chat/${id}`)} />
      </aside>

      <main className="flex flex-1 flex-col">
        {!friend ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center text-gray-400">
            <p>Select a conversation to start chatting</p>
            <div className="w-full sm:hidden">
              <ConversationList conversations={conversations} activeFriendId={friendId} onSelect={(id) => navigate(`/chat/${id}`)} />
            </div>
          </div>
        ) : (
          <>
            <header className="flex items-center gap-3 border-b border-gray-100 px-4 py-3 dark:border-gray-800">
              <button onClick={() => navigate('/chat')} className="mr-1 text-gray-400 sm:hidden">←</button>
              <Link to={`/profile/${friend.id}`}>
                <Avatar src={friend.avatar} name={friend.name} size="md" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/profile/${friend.id}`} className="font-semibold text-gray-900 hover:underline dark:text-gray-100">
                  {friend.name}
                </Link>
              </div>

              <div className="relative">
                <button
                  onClick={() => setAiDropdownOpen((o) => !o)}
                  className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  ✨ AI {autoReplyOn ? '· Auto-reply' : suggestionsOn ? '· Suggestions' : '· Off'}
                </button>
                {aiDropdownOpen && (
                  <div className="absolute right-0 z-10 mt-1 w-48 rounded-xl border border-gray-100 bg-white py-1 shadow-card dark:border-gray-700 dark:bg-gray-800">
                    <button onClick={() => toggleAiMode('suggest')} className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700">
                      Suggest replies only
                    </button>
                    <button onClick={() => toggleAiMode('auto')} className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700">
                      Let AI reply for me
                    </button>
                    <button onClick={() => toggleAiMode('off')} className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700">
                      Turn off AI
                    </button>
                  </div>
                )}
              </div>
            </header>

            {autoReplyOn && <AIChatBanner onDisable={() => toggleAiMode('suggest')} />}

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((m) => (
                <MessageBubble key={m.id} message={m} isOwn={m.senderId === currentUser.id} friend={friend} />
              ))}

              {suggestions.length > 0 && (
                <AISuggestionChips
                  suggestions={suggestions}
                  onSelect={(s) => {
                    setText(s);
                    setSuggestions([]);
                  }}
                />
              )}

              {aiThinking && (
                <div className="flex items-center gap-2">
                  <Avatar src={friend.avatar} name={friend.name} size="sm" />
                  <TypingIndicator />
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            <div className="px-3">
              <MediaPreview file={pendingFile} onRemove={() => setPendingFile(null)} />
            </div>
            <MessageInput value={text} onChange={setText} onSend={handleSend} onFileSelect={setPendingFile} hasFile={!!pendingFile} />
          </>
        )}
      </main>
    </div>
  );
}
