import React, { useEffect, useState } from 'react';
import { useChatStore } from '../StoreValues/useChat.Store';
import { useAuth } from '../StoreValues/useAuth.Store';
import { Users, Search, Image } from 'lucide-react';
import avatar from '../assets/avatar-default-symbolic.svg';
import SidebarSkelton from './skelton/SidebarSkelton.jsx';
import { motion } from 'framer-motion';

const SideBar = () => {
    const { getFollowedUser, user: chatUsers, selectedUser, setSelectedUser, isUserLoading, subscribeToSidebar, unsubscribeFromSidebar } = useChatStore();
    const { onlineUsers, authuser } = useAuth();
    const [showOnlineOnly, setShowOnlineOnly] = useState(false);

    useEffect(() => {
        getFollowedUser();
        subscribeToSidebar();
        return () => unsubscribeFromSidebar();
    }, [getFollowedUser, subscribeToSidebar, unsubscribeFromSidebar]);

    const filteredUsers = showOnlineOnly
        ? chatUsers.filter(user => onlineUsers.includes(user._id))
        : chatUsers;

    if (isUserLoading) return <SidebarSkelton />;

    return (
        <aside className="h-full w-20 lg:w-72 flex flex-col bg-surface-primary border-r border-border-subtle">
            {/* Header */}
            <div className="p-3 lg:p-4 border-b border-border-subtle">
                <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                         style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(59,130,246,0.15))' }}>
                        <Users className="w-4 h-4 text-accent-purple" />
                    </div>
                    <span className="hidden lg:block font-semibold text-text-primary">Chats</span>
                </div>

                {/* Online filter */}
                <div className="hidden lg:flex items-center gap-2">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={showOnlineOnly}
                            onChange={(e) => setShowOnlineOnly(e.target.checked)}
                            className="custom-checkbox"
                        />
                        <span className="text-xs text-text-secondary">Online only</span>
                    </label>
                    <span className="text-xs text-accent-emerald font-medium">
                        ({onlineUsers.length - 1} online)
                    </span>
                </div>
            </div>

            {/* User List */}
            <div className="flex-1 overflow-y-auto py-2 px-2">
                {filteredUsers.map((user, index) => {
                    const isOnline = onlineUsers.includes(user._id);
                    const isSelected = selectedUser?._id === user._id;

                    return (
                        <motion.button
                            key={user._id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            onClick={() => setSelectedUser(user)}
                            className={`
                                w-full flex items-center gap-3 p-2.5 rounded-xl mb-1 transition-all duration-200
                                ${isSelected
                                    ? 'bg-gradient-to-r from-accent-purple/15 to-accent-blue/10 border border-accent-purple/20'
                                    : 'hover:bg-surface-secondary border border-transparent'
                                }
                            `}
                        >
                            {/* Avatar */}
                            <div className="relative flex-shrink-0">
                                <img
                                    src={user.profilePic || avatar}
                                    alt={user.fullName}
                                    className={`w-10 h-10 rounded-full object-cover ring-2 transition-all ${
                                        isSelected ? 'ring-accent-purple/50' : 'ring-border-subtle'
                                    }`}
                                />
                                {isOnline && (
                                    <div className="absolute -bottom-0.5 -right-0.5 online-dot" />
                                )}
                            </div>

                            {/* Info */}
                            <div className="hidden lg:block text-left flex-1 min-w-0">
                                <div className="flex justify-between items-center mb-0.5">
                                    <p className="text-sm font-medium text-text-primary truncate">{user.fullName}</p>
                                    {user.lastMessage && (
                                        <span className={`text-[10px] flex-shrink-0 ${user.unreadCount > 0 ? 'text-accent-blue font-bold' : 'text-text-muted'}`}>
                                            {new Date(user.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    )}
                                </div>
                                <div className="flex justify-between items-center gap-2">
                                    <p className={`text-xs truncate ${user.unreadCount > 0 ? 'text-text-primary font-medium' : 'text-text-muted'}`}>
                                        {user.lastMessage ? (
                                            <span className="flex items-center gap-1">
                                                {user.lastMessage.senderId === authuser?._id && <span className="text-[10px]">✓</span>}
                                                {user.lastMessage.image ? (
                                                    <span className="flex items-center gap-1"><Image size={10}/> Photo</span>
                                                ) : user.lastMessage.text}
                                            </span>
                                        ) : user.email}
                                    </p>
                                    {user.unreadCount > 0 && (
                                        <span className="bg-accent-blue text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center flex-shrink-0">
                                            {user.unreadCount}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </motion.button>
                    );
                })}

                {filteredUsers.length === 0 && (
                    <div className="text-center py-8 px-2">
                        <p className="text-text-muted text-sm">No users found</p>
                    </div>
                )}
            </div>
        </aside>
    );
};

export default SideBar;
