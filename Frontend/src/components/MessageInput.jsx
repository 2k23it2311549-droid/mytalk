import React, { useRef, useState, useEffect } from 'react';
import { useChatStore } from '../StoreValues/useChat.Store';
import { Image, X, Send, Smile } from 'lucide-react';
import Picker from '@emoji-mart/react';
import data from '@emoji-mart/data';
import toast from 'react-hot-toast';
import { useAuth } from '../StoreValues/useAuth.Store';
import { motion, AnimatePresence } from 'framer-motion';

const MessageInput = () => {
    const [text, setText] = useState('');
    const [imagePreview, setImagePreview] = useState(null);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [emojiSearchResults, setEmojiSearchResults] = useState([]);
    const [showAutocomplete, setShowAutocomplete] = useState(false);
    const [searchWord, setSearchWord] = useState('');
    const [isSending, setIsSending] = useState(false);
    const fileInputRef = useRef(null);
    const emojiRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    const { sendMessage, sendTypingIndicator, typingUsers, selectedUser } = useChatStore();
    const { authuser } = useAuth();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (emojiRef.current && !emojiRef.current.contains(event.target)) {
                setShowEmojiPicker(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const match = text.match(/:([a-zA-Z0-9_+-]+)?$/);
        if (match) {
            const query = match[1];
            if (query && query.length >= 1) {
                setSearchWord(query);
                const results = data.emojis
                    ? Object.values(data.emojis)
                        .filter((e) => e.shortcodes?.some((code) => code.startsWith(query)))
                        .slice(0, 8)
                    : [];
                setEmojiSearchResults(results);
                setShowAutocomplete(true);
            } else {
                setShowAutocomplete(false);
            }
        } else {
            setShowAutocomplete(false);
        }
    }, [text]);

    const handleTextChange = (e) => {
        setText(e.target.value);
        sendTypingIndicator(true);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => sendTypingIndicator(false), 1000);
    };

    const insertEmojiFromAutocomplete = (emoji) => {
        const newText = text.replace(/:([a-zA-Z0-9_+-]+)?$/, emoji.native);
        setText(newText);
        setShowAutocomplete(false);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            toast.error('Please select a valid image file.');
            return;
        }
        const reader = new FileReader();
        reader.onloadend = () => setImagePreview(reader.result);
        reader.readAsDataURL(file);
    };

    const removeImage = () => {
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = null;
    };

    const handleSendMessages = async (e) => {
        e.preventDefault();
        if (!text.trim() && !imagePreview) {
            return toast.error('Please enter a message or select an image.');
        }
        if (isSending) return;
        setIsSending(true);
        sendTypingIndicator(false);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        try {
            await sendMessage({ text: text.trim(), image: imagePreview || null });
            setText('');
            setImagePreview(null);
            if (fileInputRef.current) fileInputRef.current.value = null;
        } catch (error) {
            console.error(error);
            toast.error('Failed to send message.');
        } finally {
            setIsSending(false);
        }
    };

    const addEmoji = (emoji) => {
        setText((prev) => prev + (emoji.native || emoji.emoji));
    };

    const isUserTyping = selectedUser && typingUsers[selectedUser._id];

    return (
        <div className="p-3 bg-surface-primary border-t border-border-subtle">
            {/* Emoji Picker */}
            <AnimatePresence>
                {showEmojiPicker && (
                    <motion.div
                        ref={emojiRef}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-16 left-4 z-50"
                    >
                        <Picker data={data} onEmojiSelect={addEmoji} theme="dark" />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Emoji Autocomplete */}
            <AnimatePresence>
                {showAutocomplete && emojiSearchResults.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className="absolute bottom-16 left-4 z-50 glass-panel p-2 w-60"
                    >
                        {emojiSearchResults.map((emoji) => (
                            <button
                                key={emoji.id}
                                onClick={() => insertEmojiFromAutocomplete(emoji)}
                                className="flex items-center gap-2 px-2 py-1.5 w-full hover:bg-surface-tertiary text-left rounded-lg transition-colors"
                            >
                                <span className="text-xl">{emoji.native}</span>
                                <span className="text-sm text-text-muted">:{emoji.id}:</span>
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Image Preview */}
            <AnimatePresence>
                {imagePreview && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="mb-3 flex items-center gap-2"
                    >
                        <div className="relative">
                            <img src={imagePreview} alt="Preview" className="w-20 h-20 object-cover rounded-xl border border-border-subtle" />
                            <button
                                onClick={removeImage}
                                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 transition-colors"
                                type="button"
                            >
                                <X className="w-3 h-3 text-white" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Typing indicator */}
            <AnimatePresence>
                {isUserTyping && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-sm text-text-muted mb-2 flex items-center gap-1.5"
                    >
                        <span className="text-xs">typing</span>
                        {[0, 1, 2].map((i) => (
                            <motion.span
                                key={i}
                                className="w-1.5 h-1.5 rounded-full bg-accent-purple inline-block"
                                animate={{ y: [0, -4, 0] }}
                                transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                            />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Input Form */}
            <form onSubmit={handleSendMessages} className="flex items-center gap-2">
                <div className="flex flex-1 gap-2 items-center">
                    <input
                        type="text"
                        className="input-field flex-1 rounded-full px-4 py-2.5 text-sm"
                        placeholder="Type a message..."
                        value={text}
                        onChange={handleTextChange}
                    />

                    <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />

                    <button
                        type="button"
                        className={`btn-icon w-9 h-9 ${imagePreview ? 'text-accent-emerald ring-accent-emerald/30' : ''}`}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Image size={18} />
                    </button>

                    <button
                        type="button"
                        className="btn-icon w-9 h-9"
                        onClick={() => setShowEmojiPicker((prev) => !prev)}
                    >
                        <Smile size={18} />
                    </button>
                </div>

                <motion.button
                    type="submit"
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)' }}
                    disabled={(!text.trim() && !imagePreview) || isSending}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    {isSending ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <Send size={18} />
                    )}
                </motion.button>
            </form>
        </div>
    );
};

export default MessageInput;
