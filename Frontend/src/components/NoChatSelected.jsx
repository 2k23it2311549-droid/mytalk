import { MessageSquare } from "lucide-react";
import React from "react";
import { motion } from "framer-motion";

const NoChatSelected = () => {
  return (
    <div className="w-full flex flex-1 flex-col items-center justify-center p-16"
         style={{ background: 'linear-gradient(180deg, #0f172a 0%, #030712 100%)' }}>
      <motion.div
        className="max-w-md text-center space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Animated Icon */}
        <div className="flex justify-center mb-4">
          <motion.div
            className="w-20 h-20 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(59,130,246,0.15))', border: '1px solid rgba(139,92,246,0.2)' }}
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <MessageSquare className="w-10 h-10 text-accent-purple" />
          </motion.div>
        </div>

        {/* Welcome Text */}
        <h2 className="text-3xl font-bold gradient-text">Welcome to myTalk!</h2>
        <p className="text-text-secondary text-base">
          Select a conversation from the sidebar to start chatting
        </p>

        {/* Decorative dots */}
        <div className="flex justify-center gap-1.5 pt-4">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-accent-purple"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default NoChatSelected;