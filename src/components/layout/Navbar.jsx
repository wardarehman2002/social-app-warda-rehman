import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useEffect, useState } from 'react';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import { storage } from '../../utils/storage';
import { getTotalUnread } from '../../utils/chatHelpers';

export default function Navbar() {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isDark, setIsDark] = useLocalStorage('darkMode', false);
  const [pendingCount, setPendingCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  // Keep the <html> class in sync with the stored preference (Tailwind dark: strategy).
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Assignment 2 — friend request + unread message badges, refreshed on any
  // localStorage write (including the storage event fired from other tabs).
  useEffect(() => {
    if (!currentUser) return;
    function refreshBadges() {
      const pending = storage
        .getFriendRequests()
        .filter((r) => r.toUserId === currentUser.id && r.status === 'pending');
      setPendingCount(pending.length);
      setUnreadCount(getTotalUnread(currentUser.id));
    }
    refreshBadges();
    window.addEventListener('storage', refreshBadges);
    return () => window.removeEventListener('storage', refreshBadges);
  }, [currentUser]);

  function handleLogout() {
    logout();
    navigate('/');
  }

  const linkClass = ({ isActive }) =>
    `relative rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'
        : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
    }`;

  return (
    <nav className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
          SocialApp
        </Link>

        {isAuthenticated && (
          <div className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={linkClass}>Feed</NavLink>
            <NavLink to="/people" className={linkClass}>People</NavLink>
            <NavLink to="/requests" className={linkClass}>
              Requests
              {pendingCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-bold text-white">
                  {pendingCount}
                </span>
              )}
            </NavLink>
            <NavLink to="/friends" className={linkClass}>Friends</NavLink>
            <NavLink to="/chat" className={linkClass}>
              Chat
              {unreadCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsDark(!isDark)}
            aria-label="Toggle dark mode"
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard/posts"
                className="hidden text-sm font-medium text-gray-700 hover:text-primary-600 dark:text-gray-200 sm:block"
              >
                Dashboard
              </Link>
              <Link to={`/profile/${currentUser.id}`}>
                <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/signup">
                <Button variant="primary" size="sm">
                  Signup
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {isAuthenticated && (
        <div className="flex items-center gap-1 overflow-x-auto border-t border-gray-100 px-4 py-1.5 dark:border-gray-800 md:hidden">
          <NavLink to="/" end className={linkClass}>Feed</NavLink>
          <NavLink to="/people" className={linkClass}>People</NavLink>
          <NavLink to="/requests" className={linkClass}>Requests</NavLink>
          <NavLink to="/friends" className={linkClass}>Friends</NavLink>
          <NavLink to="/chat" className={linkClass}>Chat</NavLink>
        </div>
      )}
    </nav>
  );
}
