import { useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { useAuth } from '../hooks/useAuth';
import { useFriends } from '../hooks/useFriends';
import { storage } from '../utils/storage';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';

export default function FriendRequestsPage() {
  const { currentUser } = useAuth();
  const { getReceivedRequests, getSentRequests, acceptRequest, rejectRequest, cancelRequest } = useFriends();
  const [tab, setTab] = useState('received');
  const [received, setReceived] = useState(() => getReceivedRequests(currentUser.id));
  const [sent, setSent] = useState(() => getSentRequests(currentUser.id));

  function refresh() {
    setReceived(getReceivedRequests(currentUser.id));
    setSent(getSentRequests(currentUser.id));
  }

  const tabs = [
    { key: 'received', label: 'Received' },
    { key: 'sent', label: 'Sent' },
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="mb-4 text-xl font-bold text-gray-900 dark:text-gray-100">Friend Requests</h1>

      <div className="mb-4 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={clsx(
              'rounded-xl px-4 py-2 text-sm font-medium transition-colors',
              tab === t.key
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'received' &&
        (received.length === 0 ? (
          <p className="py-10 text-center text-gray-500 dark:text-gray-400">No received requests</p>
        ) : (
          <div className="space-y-3">
            {received.map((req) => {
              const sender = storage.getUserById(req.fromUserId);
              if (!sender) return null;
              return (
                <div key={req.id} className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-soft dark:border-gray-700 dark:bg-gray-800">
                  <Link to={`/profile/${sender.id}`}>
                    <Avatar src={sender.avatar} name={sender.name} size="md" />
                  </Link>
                  <Link to={`/profile/${sender.id}`} className="flex-1 font-semibold text-gray-900 hover:underline dark:text-gray-100">
                    {sender.name}
                  </Link>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => { acceptRequest(req.id); refresh(); }}>Accept</Button>
                    <Button size="sm" variant="ghost" onClick={() => { rejectRequest(req.id); refresh(); }}>Reject</Button>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

      {tab === 'sent' &&
        (sent.length === 0 ? (
          <p className="py-10 text-center text-gray-500 dark:text-gray-400">No sent requests</p>
        ) : (
          <div className="space-y-3">
            {sent.map((req) => {
              const receiver = storage.getUserById(req.toUserId);
              if (!receiver) return null;
              return (
                <div key={req.id} className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-soft dark:border-gray-700 dark:bg-gray-800">
                  <Link to={`/profile/${receiver.id}`}>
                    <Avatar src={receiver.avatar} name={receiver.name} size="md" />
                  </Link>
                  <Link to={`/profile/${receiver.id}`} className="flex-1 font-semibold text-gray-900 hover:underline dark:text-gray-100">
                    {receiver.name}
                  </Link>
                  <Button size="sm" variant="ghost" onClick={() => { cancelRequest(req.id); refresh(); }}>Cancel Request</Button>
                </div>
              );
            })}
          </div>
        ))}
    </div>
  );
}
