import { X } from "lucide-react";
import { useAuth } from "../StoreValues/useAuth.Store";
import { useChatStore } from "../StoreValues/useChat.Store";
import avatarFallback from "../assets/avatar-default-symbolic.svg";

const ChatHeader = () => {
    const { selectedUser, setSelectedUser } = useChatStore();
    const { onlineUsers } = useAuth();

    if (!selectedUser) return null;

    const isOnline = onlineUsers.includes(selectedUser._id);

    return (
        <div className="glass-panel rounded-none border-x-0 border-t-0 px-4 py-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    {/* Avatar with online indicator */}
                    <div className="relative">
                        <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-border-subtle">
                            <img
                                src={selectedUser.profilePic || avatarFallback}
                                alt={selectedUser.fullName}
                                className="object-cover w-full h-full"
                            />
                        </div>
                        {isOnline && (
                            <div className="absolute -bottom-0.5 -right-0.5 online-dot" />
                        )}
                    </div>
                    {/* Name and status */}
                    <div>
                        <h3 className="font-semibold text-text-primary text-sm">{selectedUser.fullName}</h3>
                        <p className={`text-xs font-medium ${isOnline ? 'text-accent-emerald' : 'text-text-muted'}`}>
                            {isOnline ? "Online" : "Offline"}
                        </p>
                    </div>
                </div>
                {/* Actions */}
                <div className="flex items-center gap-1">
                    {/* Search Input */}
                    {isSearching ? (
                        <div className="flex items-center bg-surface-secondary border border-border-subtle rounded-full px-3 py-1.5 mr-2 w-48 lg:w-64 transition-all">
                            <Search className="w-3.5 h-3.5 text-text-muted mr-1.5 flex-shrink-0" />
                            <input
                                autoFocus
                                type="text"
                                placeholder="Search in chat..."
                                value={searchQuery || ''}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-transparent border-none outline-none text-[13px] text-text-primary placeholder:text-text-muted w-full"
                            />
                            <button onClick={() => { setIsSearching(false); setSearchQuery(''); }} className="ml-1 text-text-muted hover:text-text-primary p-0.5">
                                <X size={14} />
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setIsSearching(true)}
                            className="btn-icon w-8 h-8 mr-1 text-text-muted hover:text-text-primary"
                            title="Search messages"
                        >
                            <Search size={16} />
                        </button>
                    )}

                    {/* Close button */}
                    <button
                        onClick={() => setSelectedUser(null)}
                        className="btn-icon w-8 h-8 text-text-muted hover:text-text-primary"
                        title="Close chat"
                    >
                        <X size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatHeader;
