import { Send, Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";
import { useThemeStore } from '../StoreValues/useThemeStore.js';

const PREVIEWMESSAGES = [
  { id: 1, content: 'Welcome to myTalk settings! 🎨', isSent: false },
  { id: 2, content: 'The UI looks amazing! 🚀', isSent: true },
  { id: 3, content: 'Try the new gradient messages ✨', isSent: false },
  { id: 4, content: 'Love the animations! 💜', isSent: true }
];

const SettingsPage = () => {
  const { theme, setTheme } = useThemeStore();

  return (
    <motion.div
      className="min-h-screen bg-dark-950 pt-20 pb-8 px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold gradient-text">Settings</h1>
          <p className="text-text-muted text-sm mt-2">Customize your myTalk experience</p>
        </div>

        {/* Theme Toggle */}
        <div className="card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4 mt-8">
          <div>
            <h3 className="text-lg font-semibold text-text-primary">Appearance</h3>
            <p className="text-text-muted text-sm mt-1">Choose between light and dark mode</p>
          </div>
          <div className="flex bg-surface-primary rounded-xl p-1 border border-border-subtle">
            <button
              onClick={() => setTheme('light')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                theme === 'light' ? 'bg-white text-dark-900 shadow-sm border border-border-subtle' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              <Sun size={16} /> Light
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                theme === 'dark' ? 'bg-surface-secondary text-text-primary shadow-sm border border-border-subtle' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              <Moon size={16} /> Dark
            </button>
          </div>
        </div>

        {/* Chat Preview */}
        <div className="card overflow-hidden">
          <div className="h-1.5 w-full gradient-bg" />
          <div className="p-4">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Chat Preview</h3>

            {/* Mock Chat */}
            <div className="rounded-xl overflow-hidden border border-border-subtle">
              {/* Chat Header */}
              <div className="glass-panel rounded-none border-x-0 border-t-0 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm gradient-bg">
                    J
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-text-primary">John Doe</h3>
                    <p className="text-xs text-accent-emerald font-medium">Online</p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="p-4 space-y-3 min-h-[200px] max-h-[200px] overflow-y-auto"
                   style={{ background: 'linear-gradient(180deg, #0f172a 0%, #030712 100%)' }}>
                {PREVIEWMESSAGES.map((message, index) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.15 }}
                    className={`flex ${message.isSent ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                        message.isSent
                          ? 'rounded-br-sm text-white'
                          : 'rounded-bl-sm bg-surface-secondary text-text-primary border border-border-subtle'
                      }`}
                      style={message.isSent ? { background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)' } : {}}
                    >
                      <p className="text-sm">{message.content}</p>
                      <p className={`text-[10px] mt-1 ${message.isSent ? 'text-white/50' : 'text-text-muted'}`}>
                        12:00 PM
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Input */}
              <div className="p-3 bg-surface-primary border-t border-border-subtle">
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="input-field flex-1 text-sm rounded-full"
                    placeholder="Type a message..."
                    value="This is a preview"
                    readOnly
                  />
                  <button className="w-10 h-10 rounded-full flex items-center justify-center text-white gradient-bg">
                    <Send size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* App Info */}
        <div className="card p-6 text-center">
          <div className="h-1.5 w-full rounded-full gradient-bg -mt-2 mb-4" />
          <h3 className="text-lg font-semibold gradient-text mb-2">myTalk</h3>
          <p className="text-text-muted text-sm">Premium real-time chat application</p>
          <p className="text-text-muted text-xs mt-2">Version 1.0.0</p>
        </div>
      </div>
    </motion.div>
  );
};

export default SettingsPage;