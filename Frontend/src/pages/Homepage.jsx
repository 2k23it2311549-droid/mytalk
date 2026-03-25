import React from 'react';
import SideBar from '../components/SideBar';
import NoChatSelected from '../components/NoChatSelected';
import ChatContainer from '../components/ChatContainer';
import { useChatStore } from '../StoreValues/useChat.Store';
import { motion } from 'framer-motion';

const Homepage = () => {
    const { selectedUser } = useChatStore();

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen pt-16 bg-dark-950"
        >
            <div className="flex items-center justify-center px-0 lg:px-4 py-0 lg:py-4 h-[calc(100vh-4rem)]">
                <div className="w-full h-full lg:max-w-6xl flex overflow-hidden lg:rounded-2xl border border-border-subtle bg-surface-primary shadow-2xl shadow-black/30">
                    <SideBar />
                    {!selectedUser ? <NoChatSelected /> : <ChatContainer />}
                </div>
            </div>
        </motion.div>
    );
};

export default Homepage;
