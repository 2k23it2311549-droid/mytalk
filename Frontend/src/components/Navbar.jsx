import React, { useState, useEffect } from 'react';
import { useAuth } from '../StoreValues/useAuth.Store';
import { Link } from 'react-router-dom';
import { MessageSquare, Settings, User, LogOut, Send, Menu, X, Search } from 'lucide-react';
import { usePeoples } from '../StoreValues/peoples.store';
import avatar from '../assets/avatar-default-symbolic.svg';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { logout, authuser } = useAuth();
  const {
    fetchAllUsers,
    allusers,
    sendFollowRequest,
    isLoadingAllUsers,
    followers,
    sendingRequestUsers,
    pendingrequestUsers,
  } = usePeoples();

  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [isMenuSidebarOpen, setIsMenuSidebarOpen] = useState(false);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      const trimmed = searchQuery.trim();
      if (trimmed) {
        fetchAllUsers(trimmed);
        setShowDropdown(true);
      } else {
        setShowDropdown(false);
      }
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const handleSendRequest = async (userId) => await sendFollowRequest(userId);
  const isUserInList = (userId, list) => list.some(user => user._id === userId);
  const pendingRequestUsersCount = (pendingrequestUsers || []).length;

  return (
    <>
      {/* Navbar - Glassmorphism */}
      <header className="fixed w-full z-50 glass-panel rounded-none border-x-0 border-t-0">
        <div className="container mx-auto flex justify-between items-center px-4 py-3 h-16">
          {/* Left: Brand */}
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMenuSidebarOpen(true)} className="block lg:hidden btn-ghost p-2 rounded-lg">
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center gradient-bg shadow-lg shadow-accent-purple/20 group-hover:shadow-accent-purple/40 transition-shadow">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">myTalk</span>
            </Link>
          </div>

          {/* Right: Desktop nav */}
          <div className="hidden lg:flex items-center gap-3">
            {authuser && (
              <>
                {/* Search */}
                <div className="relative">
                  <div className="flex items-center gap-2 bg-surface-secondary border border-border-subtle rounded-xl px-3 py-2">
                    <Search className="w-4 h-4 text-text-muted" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      className="bg-transparent border-none outline-none text-sm text-text-primary placeholder:text-text-muted w-52"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  {/* Dropdown */}
                  <AnimatePresence>
                    {showDropdown && allusers.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="absolute z-50 top-12 left-0 w-full glass-panel p-2 max-h-60 overflow-auto"
                      >
                        {isLoadingAllUsers ? (
                          <div className="p-3 text-center text-sm text-text-muted">Loading...</div>
                        ) : (
                          allusers.map((user) => {
                            const isFollower = isUserInList(user._id, followers);
                            const isRequested = isUserInList(user._id, sendingRequestUsers);
                            const showSendButton = !isFollower && !isRequested;

                            return (
                              <div key={user._id} className="flex justify-between items-center p-2 hover:bg-surface-tertiary transition-colors rounded-lg">
                                <div className="flex items-center gap-2.5">
                                  <img src={user.profilePicture || avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover ring-1 ring-border-subtle" />
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-text-primary truncate">{user.name}</p>
                                    <p className="text-xs text-text-muted truncate">{user.email}</p>
                                  </div>
                                </div>
                                {showSendButton && (
                                  <button className="btn-primary btn-sm px-3 py-1.5 text-xs" onClick={() => handleSendRequest(user._id)}>
                                    <Send className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            );
                          })
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Profile */}
                <Link to="/profile" className="btn-ghost p-2 rounded-lg relative">
                  <User className="w-5 h-5" />
                  {pendingRequestUsersCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="badge-primary absolute -top-1 -right-1"
                    >
                      {pendingRequestUsersCount}
                    </motion.span>
                  )}
                </Link>

                {/* Logout */}
                <button className="btn-ghost p-2 rounded-lg hover:text-red-400 transition-colors" onClick={logout}>
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            )}
            <Link to="/settings" className="btn-ghost p-2 rounded-lg">
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMenuSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setIsMenuSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <aside className={`fixed top-0 left-0 w-72 h-full z-50 glass-panel rounded-none border-l-0 border-y-0 transform transition-transform duration-300 ${isMenuSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:hidden`}>
        <div className="p-5 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold gradient-text">Menu</h2>
            <button onClick={() => setIsMenuSidebarOpen(false)} className="btn-icon w-8 h-8">
              <X size={16} />
            </button>
          </div>

          {authuser && (
            <>
              {/* Mobile Search */}
              <div className="flex items-center gap-2 bg-surface-secondary border border-border-subtle rounded-xl px-3 py-2">
                <Search className="w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search users..."
                  className="bg-transparent border-none outline-none text-sm text-text-primary placeholder:text-text-muted w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              {showDropdown && allusers.length > 0 && (
                <div className="card p-2 max-h-48 overflow-auto">
                  {isLoadingAllUsers ? (
                    <div className="p-3 text-center text-sm text-text-muted">Loading...</div>
                  ) : (
                    allusers.map((user) => {
                      const isFollower = isUserInList(user._id, followers);
                      const isRequested = isUserInList(user._id, sendingRequestUsers);
                      const showSendButton = !isFollower && !isRequested;
                      return (
                        <div key={user._id} className="flex justify-between items-center p-2 hover:bg-surface-tertiary rounded-lg transition-colors">
                          <div className="flex items-center gap-2.5">
                            <img src={user.profilePicture || avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium">{user.name}</p>
                              <p className="text-xs text-text-muted truncate">{user.email}</p>
                            </div>
                          </div>
                          {showSendButton && (
                            <button className="btn-primary btn-sm px-3 py-1.5 text-xs" onClick={() => handleSendRequest(user._id)}>
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* Mobile nav links */}
              <Link to="/profile" className="btn-ghost w-full justify-start" onClick={() => setIsMenuSidebarOpen(false)}>
                <User className="w-4 h-4" /> Profile
              </Link>
              <Link to="/settings" className="btn-ghost w-full justify-start" onClick={() => setIsMenuSidebarOpen(false)}>
                <Settings className="w-4 h-4" /> Settings
              </Link>
              <button className="btn-danger w-full justify-center" onClick={() => { logout(); setIsMenuSidebarOpen(false); }}>
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </>
          )}
        </div>
      </aside>
    </>
  );
};

export default Navbar;
