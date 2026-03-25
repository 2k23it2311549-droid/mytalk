import { create } from 'zustand';
import { axiosInstance } from "../lib/axios";
import toast from 'react-hot-toast';
import { useAuth } from './useAuth.Store';

// Generate consistent chat ID between two users
const getChatId = (userId1, userId2) => {
    const sortedIds = [userId1.toString(), userId2.toString()].sort();
    return `chat_${sortedIds[0]}_${sortedIds[1]}`;
};

export const useChatStore = create((set, get) => ({
    messages: [],
    user: [],
    isUserLoading: false,
    selectedUser: null,
    isMessagesLoading: false,
    isLoadingMore: false,
    hasMoreMessages: true,
    pagination: {
        page: 1,
        hasMore: false,
        unreadCount: 0,
    },
    typingUsers: {}, // Track typing status per chat

    // Get followed users
    getFollowedUser: async () => {
        try {
            set({ isUserLoading: true });
            const res = await axiosInstance.get('/message/followers');
            const followersArray = res.data.followers || [];

            const simplifiedFollowers = followersArray.map(follower => ({
                _id: follower._id,
                fullName: follower.fullName,
                email: follower.email,
                profilePic: follower.profilePic,
                isOnline: follower.isOnline,
                lastSeen: follower.lastSeen,
            }));
            
            set({ user: simplifiedFollowers });
        } catch (error) {
            console.error('Error fetching followers:', error);
            toast.error(error.response?.data?.message || "Failed to fetch users");
            set({ user: [] });
        } finally {
            set({ isUserLoading: false });
        }
    },

    // Get all users (for starting new conversations)
    getAllUsers: async (search = '', page = 1) => {
        try {
            set({ isUserLoading: true });
            const res = await axiosInstance.get(`/message/alluser?search=${search}&page=${page}`);
            return res.data;
        } catch (error) {
            console.error('Error fetching users:', error);
            toast.error(error.response?.data?.message || "Failed to fetch users");
            return { alluser: [], pagination: {} };
        } finally {
            set({ isUserLoading: false });
        }
    },

    // Get messages with pagination
    getMessages: async (userId, loadMore = false) => {
        const { messages, pagination } = get();
        
        if (loadMore && !get().hasMoreMessages) return;
        
        set({ 
            isMessagesLoading: !loadMore, 
            isLoadingMore: loadMore 
        });

        try {
            // For initial load, use page 1; for loadMore, use next page
            const page = loadMore ? pagination.page + 1 : 1;
            const res = await axiosInstance.get(`/message/get-message/${userId}?page=${page}&limit=20`);
            
            const newMessages = res.data.messages || [];
            const paginationData = res.data.pagination || {};

            if (loadMore) {
                // Prepend older messages
                set({ 
                    messages: [...newMessages, ...messages],
                    pagination: { 
                        page: paginationData.page, 
                        hasMore: paginationData.hasMore,
                        unreadCount: paginationData.unreadCount,
                    },
                    hasMoreMessages: paginationData.hasMore,
                });
            } else {
                set({ 
                    messages: newMessages,
                    pagination: { 
                        page: paginationData.page, 
                        hasMore: paginationData.hasMore,
                        unreadCount: paginationData.unreadCount,
                    },
                    hasMoreMessages: paginationData.hasMore !== false,
                });
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
            toast.error(error.response?.data?.message || "Failed to fetch messages");
            if (!loadMore) set({ messages: [] });
        } finally {
            set({ 
                isMessagesLoading: false, 
                isLoadingMore: false 
            });
        }
    },

    // Load more messages (lazy loading)
    loadMoreMessages: async () => {
        const { selectedUser, hasMoreMessages, isLoadingMore } = get();
        if (!selectedUser || !hasMoreMessages || isLoadingMore) return;
        await get().getMessages(selectedUser._id, true);
    },

    // Set selected user
    setSelectedUser: (selectedUser) => {
        set({ 
            selectedUser, 
            messages: [],
            pagination: { page: 1, hasMore: false, unreadCount: 0 },
            hasMoreMessages: true,
        });
    },

    // Send message
    sendMessage: async (messageData) => {
        const { selectedUser, messages } = get();
        if (!selectedUser) return;

        try {
            const res = await axiosInstance.post(
                `/message/send-message/${selectedUser._id}`,
                messageData
            );
            
            if (res.data.success) {
                const newMessage = res.data.data;
                set((state) => ({ 
                    messages: [...state.messages, newMessage],
                    // Update last message in sidebar
                    user: state.user.map(u => {
                        if (u._id === selectedUser._id) {
                            return {
                                ...u,
                                lastMessage: {
                                    text: newMessage.text,
                                    image: newMessage.image ? "Photo" : null,
                                    createdAt: newMessage.createdAt,
                                    senderId: newMessage.senderId
                                }
                            };
                        }
                        return u;
                    }).sort((a, b) => new Date(b.lastMessage?.createdAt || 0) - new Date(a.lastMessage?.createdAt || 0))
                }));
                return newMessage;
            }
        } catch (error) {
            console.error("Failed to send message:", error);
            toast.error(error.response?.data?.message || "Failed to send message");
            throw error;
        }
    },

    // Edit message
    editMessage: async (id, text) => {
        try {
            const res = await axiosInstance.put(`/message/edit-message/${id}`, { text });
            if (res.data.success) {
                const { messages } = get();
                const updatedMessages = messages.map(msg => 
                    msg._id === id ? { ...msg, text, isEdited: true } : msg
                );
                set({ messages: updatedMessages });
                return res.data.data;
            }
        } catch (error) {
            console.error("Failed to edit message:", error);
            toast.error(error.response?.data?.message || "Failed to edit message");
            throw error;
        }
    },

    // Delete message
    deleteMessage: async (id) => {
        try {
            const res = await axiosInstance.delete(`/message/delete-message/${id}`);
            if (res.data.success) {
                const { messages } = get();
                const updatedMessages = messages.filter(msg => msg._id !== id);
                set({ messages: updatedMessages });
                return true;
            }
        } catch (error) {
            console.error("Failed to delete message:", error);
            toast.error(error.response?.data?.message || "Failed to delete message");
            throw error;
        }
    },

    // Mark messages as seen
    markMessagesSeen: async () => {
        const { selectedUser, messages } = get();
        if (!selectedUser) return;

        const currentUserId = useAuth.getState().authuser?._id;
        const chatId = getChatId(currentUserId, selectedUser._id);

        try {
            await axiosInstance.put('/message/mark-seen', { chatId });
            
            // Update local message status and reset unread count in sidebar
            const updatedMessages = messages.map(msg => {
                if (msg.receiverId === currentUserId) {
                    return { ...msg, status: 'seen', read: true };
                }
                return msg;
            });
            const updatedUserList = get().user.map(u => {
                if (u._id === selectedUser._id) {
                    return { ...u, unreadCount: 0 };
                }
                return u;
            });
            set({ messages: updatedMessages, user: updatedUserList });
        } catch (error) {
            console.error("Error marking messages as seen:", error);
        }
    },

    // Global subscription for sidebar updates (unread counts, last messages)
    subscribeToSidebar: () => {
        const socket = useAuth.getState().socket;
        if (!socket) return;

        socket.off("newMessage");
        socket.on("newMessage", (message) => {
            const { messages, user, selectedUser } = get();
            const currentUserId = useAuth.getState().authuser?._id;
            const isFromOther = message.senderId !== currentUserId;
            const otherUserId = isFromOther ? message.senderId : message.receiverId;
            const isChatOpen = selectedUser && selectedUser._id === otherUserId;

            // Check if message belongs to current chat
            const chatId = selectedUser ? getChatId(currentUserId, selectedUser._id) : null;
            if (chatId && (message.chatId === chatId || isChatOpen)) {
                const exists = messages.some(m => m._id === message._id);
                if (!exists) {
                    set({ messages: [...messages, message] });
                }
            }

            // Update sidebar user list (lastMessage and unreadCount)
            const updatedUserList = user.map(u => {
                if (u._id === otherUserId) {
                    return {
                        ...u,
                        lastMessage: {
                            text: message.text,
                            image: message.image ? "Photo" : null,
                            createdAt: message.createdAt,
                            senderId: message.senderId,
                        },
                        unreadCount: (isFromOther && !isChatOpen) ? (u.unreadCount || 0) + 1 : u.unreadCount
                    };
                }
                return u;
            });

            updatedUserList.sort((a, b) => new Date(b.lastMessage?.createdAt || 0) - new Date(a.lastMessage?.createdAt || 0));
            set({ user: updatedUserList });

            // Play sound if not from us and chat is not open
            if (isFromOther && !isChatOpen) {
                try {
                    const audio = new Audio('/sounds/notification.mp3');
                    audio.play().catch(() => {});
                } catch (e) { /* ignore */ }
            }
        });
    },

    unsubscribeFromSidebar: () => {
        const socket = useAuth.getState().socket;
        if (socket) socket.off("newMessage");
    },

    // Subscribe to active chat specific events
    subscribeMessages: () => {
        const { selectedUser } = get();
        if (!selectedUser) return;

        const socket = useAuth.getState().socket;
        if (!socket) return;

        const currentUserId = useAuth.getState().authuser?._id;
        const chatId = getChatId(currentUserId, selectedUser._id);

        // Join chat room

        // Listen for typing indicator
        socket.on("userTyping", ({ userId, isTyping }) => {
            if (userId === selectedUser._id) {
                set({ typingUsers: { ...get().typingUsers, [selectedUser._id]: isTyping } });
            }
        });

        // Listen for message status updates
        socket.on("messageStatusUpdate", ({ messageId, status }) => {
            const { messages } = get();
            const updatedMessages = messages.map(msg => {
                if (msg._id === messageId) {
                    return { ...msg, status };
                }
                return msg;
            });
            set({ messages: updatedMessages });
        });

        // Listen for messages seen
        socket.on("messagesSeen", ({ chatId: seenChatId }) => {
            if (seenChatId === chatId) {
                const { messages } = get();
                const updatedMessages = messages.map(msg => {
                    if (msg.senderId === currentUserId) {
                        return { ...msg, status: 'seen', read: true };
                    }
                    return msg;
                });
                set({ messages: updatedMessages });
            }
        });

        // Listen for message edited
        socket.on("messageEdited", ({ messageId, newText }) => {
            const { messages } = get();
            const updatedMessages = messages.map(msg => 
                msg._id === messageId ? { ...msg, text: newText, isEdited: true } : msg
            );
            set({ messages: updatedMessages });
        });

        // Listen for message deleted
        socket.on("messageDeleted", ({ messageId }) => {
            const { messages } = get();
            const updatedMessages = messages.filter(msg => msg._id !== messageId);
            set({ messages: updatedMessages });
        });
    },

    // Unsubscribe from active chat
    unsubscribeMessages: () => {
        const socket = useAuth.getState().socket;
        if (socket) {
            const { selectedUser } = get();
            if (selectedUser) {
                const currentUserId = useAuth.getState().authuser?._id;
                const chatId = getChatId(currentUserId, selectedUser._id);
                socket.emit('leaveChat', { chatId });
            }
            socket.off("userTyping");
            socket.off("messageStatusUpdate");
            socket.off("messagesSeen");
            socket.off("messageEdited");
            socket.off("messageDeleted");
        }
        set({ typingUsers: {} });
    },

    // Send typing indicator
    sendTypingIndicator: (isTyping) => {
        const socket = useAuth.getState().socket;
        const { selectedUser } = get();
        
        if (!socket || !selectedUser) return;

        const currentUserId = useAuth.getState().authuser?._id;
        const chatId = getChatId(currentUserId, selectedUser._id);

        socket.emit('typing', { 
            chatId, 
            userId: currentUserId, 
            isTyping 
        });
    },
}));
