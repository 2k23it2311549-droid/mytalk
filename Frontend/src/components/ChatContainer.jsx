import React, { useEffect, useRef } from 'react';
import { useChatStore } from '../StoreValues/useChat.Store';
import { useAuth } from '../StoreValues/useAuth.Store';
import ChatHeader from './ChatHeader';
import MessageInput from './MessageInput';
import MessagesSkelton from './skelton/MessageseSkelton.jsx';
import avatarFallback from '../assets/avatar-default-symbolic.svg';
import { motion, AnimatePresence } from 'framer-motion';
import { Pencil, Trash2 } from 'lucide-react';

const ChatContainer = () => {
    const { messages, getMessages, isMessagesLoading, selectedUser, subscribeMessages, unsubscribeMessages, markMessagesSeen, editMessage, deleteMessage, typingUsers } = useChatStore();
    const { authuser } = useAuth();
    const messageEndRef = useRef(null);
    const [searchQuery, setSearchQuery] = React.useState('');
    const [isSearching, setIsSearching] = React.useState(false);

    const [editingMessageId, setEditingMessageId] = React.useState(null);
    const [editValue, setEditValue] = React.useState('');

    const handleEdit = async (msgId) => {
        if (!editValue.trim()) return;
        try {
            await editMessage(msgId, editValue);
            setEditingMessageId(null);
        } catch (error) {
            // Error managed by store toast
        }
    };

    const handleDelete = async (msgId) => {
        if (window.confirm("Delete this message?")) {
            await deleteMessage(msgId);
        }
    };

    const isTyping = selectedUser ? typingUsers[selectedUser._id] : false;

    useEffect(() => {
        getMessages(selectedUser._id);
        subscribeMessages();
        return () => unsubscribeMessages();
    }, [selectedUser._id, getMessages, subscribeMessages, unsubscribeMessages]);

    useEffect(() => {
        if (messageEndRef.current && messages) {
            messageEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    useEffect(() => {
        if (selectedUser && messages.length > 0) {
            markMessagesSeen();
        }
    }, [selectedUser, messages.length]);

    if (isMessagesLoading) {
        return (
            <div className="flex flex-1 flex-col overflow-auto">
                <ChatHeader />
                <MessagesSkelton />
                <MessageInput />
            </div>
        );
    }

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const filteredMessages = messages.filter(msg => 
        msg.text && msg.text.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex flex-1 flex-col overflow-auto">
            <ChatHeader 
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                isSearching={isSearching}
                setIsSearching={setIsSearching}
            />

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3"
                 style={{ background: 'linear-gradient(180deg, #0f172a 0%, #030712 100%)' }}>
                <AnimatePresence initial={false}>
                    {filteredMessages.length === 0 && searchQuery ? (
                        <div className="flex justify-center items-center h-full text-text-muted">
                            No messages match your search.
                        </div>
                    ) : null}
                    {filteredMessages.map((message, index) => {
                        const isOwn = message.senderId === authuser._id;
                        return (
                            <motion.div
                                key={message._id}
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.2 }}
                                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`flex items-end gap-2 max-w-[75%] group ${isOwn ? 'flex-row-reverse' : ''}`}>
                                    {/* Avatar */}
                                    <img
                                        src={isOwn ? authuser.profilePicture || avatarFallback : selectedUser.profilePic || avatarFallback}
                                        alt=""
                                        className="w-7 h-7 rounded-full object-cover ring-1 ring-border-subtle flex-shrink-0"
                                    />

                                    {/* Bubble */}
                                    <div
                                        className={`relative rounded-2xl px-4 py-2.5 ${
                                            isOwn
                                                ? 'rounded-br-sm text-white'
                                                : 'rounded-bl-sm bg-surface-secondary text-text-primary border border-border-subtle'
                                        }`}
                                        style={isOwn ? { background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)' } : {}}
                                    >
                                        {/* Image */}
                                        {message.image && (
                                            <img
                                                src={message.image}
                                                alt="Shared"
                                                className="rounded-xl mb-2 max-w-[250px] cursor-pointer hover:opacity-90 transition-opacity"
                                                onClick={() => window.open(message.image, '_blank')}
                                            />
                                        )}

                                        {/* Text or Edit Input */}
                                        {editingMessageId === message._id ? (
                                            <div className="flex flex-col gap-2 mt-1 min-w-[150px]">
                                                <input 
                                                    type="text" 
                                                    value={editValue} 
                                                    onChange={(e) => setEditValue(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleEdit(message._id)}
                                                    className="text-sm bg-black/20 text-white rounded px-2 py-1.5 outline-none w-full border border-white/20 focus:border-white/50"
                                                    autoFocus
                                                />
                                                <div className="flex justify-end gap-2 mt-1">
                                                    <button onClick={() => setEditingMessageId(null)} className="text-[10px] bg-black/30 hover:bg-black/40 px-3 py-1.5 rounded transition-colors font-medium">Cancel</button>
                                                    <button onClick={() => handleEdit(message._id)} className="text-[10px] bg-white text-accent-purple hover:bg-white/90 px-3 py-1.5 rounded transition-colors font-bold shadow-sm">Save</button>
                                                </div>
                                            </div>
                                        ) : (
                                            message.text && (
                                                <p className="text-sm leading-relaxed">{message.text}</p>
                                            )
                                        )}

                                        {/* Time + Status */}
                                        <div className={`flex items-center gap-1.5 mt-1.5 ${isOwn ? 'justify-end' : ''}`}>
                                            {message.isEdited && <span className="text-[10px] text-white/50 italic mr-1">edited</span>}
                                            <span className={`text-[10px] ${isOwn ? 'text-white/60' : 'text-text-muted'}`}>
                                                {formatTime(message.createdAt)}
                                            </span>
                                            {isOwn && message.status && (
                                                <span className="text-[10px] text-white/60">
                                                    {message.status === 'seen' ? '✓✓' : '✓'}
                                                </span>
                                            )}
                                        </div>

                                        {/* Actions Menu Trigger (Hover) */}
                                        {isOwn && editingMessageId !== message._id && (
                                            <div className="absolute -left-16 top-1/2 -translate-y-1/2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                                <button onClick={() => { setEditingMessageId(message._id); setEditValue(message.text || ""); }} className="p-1.5 rounded-full bg-surface-secondary text-text-muted hover:text-accent-blue border border-border-subtle shadow-sm transition-colors" title="Edit">
                                                    <Pencil size={12} />
                                                </button>
                                                <button onClick={() => handleDelete(message._id)} className="p-1.5 rounded-full bg-surface-secondary text-text-muted hover:text-red-400 border border-border-subtle shadow-sm transition-colors" title="Delete">
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>

                {/* Typing Indicator Bubble */}
                <AnimatePresence>
                    {isTyping && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="flex justify-start mt-2"
                        >
                            <div className="flex items-end gap-2 max-w-[75%]">
                                <img
                                    src={selectedUser.profilePic || avatarFallback}
                                    alt=""
                                    className="w-7 h-7 rounded-full object-cover ring-1 ring-border-subtle flex-shrink-0"
                                />
                                <div className="rounded-2xl rounded-bl-sm bg-surface-secondary border border-border-subtle px-4 py-3 flex items-center gap-1.5 h-[38px]">
                                    {[0, 1, 2].map((i) => (
                                        <motion.span
                                            key={i}
                                            className="w-1.5 h-1.5 rounded-full bg-text-muted inline-block"
                                            animate={{ y: [0, -4, 0] }}
                                            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div ref={messageEndRef} />
            </div>

            <MessageInput />
        </div>
    );
};

export default ChatContainer;
