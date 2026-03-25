import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Homepage from './pages/Homepage.jsx';
import Signuppage from './pages/Signuppage.jsx';
import Loginpage from './pages/Loginpage.jsx';
import Settingspage from './pages/Settingpage.jsx';
import Profilepage from './pages/Profilepage.jsx';
import { useAuth } from './StoreValues/useAuth.Store.js';
import { Toaster } from 'react-hot-toast';
import ForgotPassword from './pages/ForgotPassword.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import { useThemeStore } from './StoreValues/useThemeStore.js';

const App = () => {
  const { authuser, checkAuth, isCheckAuth } = useAuth();
  const { theme } = useThemeStore();

  useEffect(() => {
    checkAuth();
    document.documentElement.setAttribute('data-theme', theme);
  }, [checkAuth, theme]);

  if (isCheckAuth && !authuser) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-dark-950 overflow-hidden">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col items-center gap-6"
        >
          <div className="relative">
            {/* Outer spinning ring */}
            <motion.div 
               animate={{ rotate: 360 }}
               transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
               className="w-24 h-24 rounded-full border-4 border-transparent border-t-accent-purple border-r-accent-blue opacity-80"
            />
            {/* Inner pulsing logo container */}
            <motion.div 
               animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
               transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
               className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-accent-purple/20 to-accent-blue/20 rounded-full m-2 backdrop-blur-sm border border-white/10"
            >
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.5)]">
                 <span className="text-white font-bold text-xl">m</span>
              </div>
            </motion.div>
          </div>
          <motion.div
             initial={{ y: 10, opacity: 0 }}
             animate={{ y: 0, opacity: 1 }}
             transition={{ delay: 0.2, duration: 0.4 }}
             className="flex flex-col items-center gap-1"
          >
             <h1 className="text-2xl font-bold gradient-text tracking-wide">myTalk</h1>
             <span className="text-text-muted text-sm tracking-widest uppercase font-semibold">Connecting...</span>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950 text-text-primary font-sans">
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={authuser ? <Homepage /> : <Navigate to="/login" />} />
          <Route path="/signup" element={!authuser ? <Signuppage /> : <Navigate to="/" />} />
          <Route path="/login" element={!authuser ? <Loginpage /> : <Navigate to="/" />} />
          <Route path="/settings" element={<Settingspage />} />
          <Route path="/profile" element={authuser ? <Profilepage /> : <Navigate to="/login" />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Routes>
      </AnimatePresence>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            border: '1px solid rgba(148, 163, 184, 0.1)',
            borderRadius: '0.75rem',
            fontFamily: 'Outfit, sans-serif',
          },
        }}
      />
    </div>
  );
};

export default App;
