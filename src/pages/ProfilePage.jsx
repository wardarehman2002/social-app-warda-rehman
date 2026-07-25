import { Navigate, useParams } from 'react-router-dom';
import { storage } from '../utils/storage';
import { useAuth } from '../hooks/useAuth';
import { usePosts } from '../hooks/usePosts';
import { useFriends } from '../hooks/useFriends';
import ProfileHeader from '../components/profile/ProfileHeader';
import PostCard from '../components/post/PostCard';
import Button from '../components/ui/Button';

export default function ProfilePage() {
  const { userId } = useParams();
  const { currentUser } = useAuth();
  const { getPublicPostsByUser } = usePosts();
  const { getRelationshipWith, sendRequest, acceptRequest, rejectRequest, cancelRequest, unfriend } = useFriends();

  const user = storage.getUserById(userId);

  if (!user) {
    return <Navigate to="/404" replace />;
  }

  const posts = getPublicPostsByUser(userId);
  const isOwner = currentUser?.id === userId;
  const relationship = currentUser ? getRelationshipWith(currentUser.id, userId) : 'none';

  function findRequestBetween() {
    return storage
      .getFriendRequests()
      .find(
        (r) =>
          (r.fromUserId === currentUser.id && r.toUserId === userId) ||
          (r.fromUserId === userId && r.toUserId === currentUser.id)
      );
  }

  function handleAdd() {
    sendRequest(currentUser.id, userId);
    window.location.reload();
  }

  function handleAccept() {
    const req = findRequestBetween();
    if (req) acceptRequest(req.id);
    window.location.reload();
  }

  function handleReject() {
    const req = findRequestBetween();
    if (req) rejectRequest(req.id);
    window.location.reload();
  }

  function handleCancel() {
    const req = findRequestBetween();
    if (req) cancelRequest(req.id);
    window.location.reload();
  }

  function handleUnfriend() {
    unfriend(currentUser.id, userId);
    window.location.reload();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <ProfileHeader user={user} isOwner={isOwner} />

      {currentUser && !isOwner && (
        <div className="mt-4 flex gap-2">
          {relationship === 'none' && (
            <Button size="sm" onClick={handleAdd}>Add Friend</Button>
          )}
          {relationship === 'sent' && (
            <Button size="sm" variant="secondary" onClick={handleCancel}>Request Sent</Button>
          )}
          {relationship === 'received' && (
            <>
              <Button size="sm" onClick={handleAccept}>Accept</Button>
              <Button size="sm" variant="ghost" onClick={handleReject}>Reject</Button>
            </>
          )}
          {relationship === 'friends' && (
            <>
              <Button size="sm" onClick={() => (window.location.href = `/chat/${userId}`)}>Message</Button>
              <Button size="sm" variant="ghost" onClick={handleUnfriend}>Unfriend</Button>
            </>
          )}
        </div>
      )}

      <h2 className="mb-3 mt-6 font-semibold text-gray-900 dark:text-gray-100">Posts</h2>

      {posts.length === 0 ? (
        <p className="text-center text-gray-500 dark:text-gray-400">No public posts yet</p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
