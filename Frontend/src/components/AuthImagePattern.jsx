import { motion } from 'framer-motion';

const AuthImagePattern = ({ title, subtitle }) => {
  return (
    <div className="hidden lg:flex items-center justify-center relative overflow-hidden"
         style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
      
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute w-72 h-72 rounded-full opacity-20 blur-3xl"
          style={{ background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)', top: '10%', left: '10%' }}
          animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-96 h-96 rounded-full opacity-15 blur-3xl"
          style={{ background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)', bottom: '10%', right: '10%' }}
          animate={{ x: [0, -25, 0], y: [0, 25, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-64 h-64 rounded-full opacity-10 blur-3xl"
          style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', top: '50%', left: '50%' }}
          animate={{ x: [0, 20, -20, 0], y: [0, -15, 15, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-5"
           style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.3) 1px, transparent 0)', backgroundSize: '40px 40px' }} />

      {/* Content */}
      <motion.div
        className="relative z-10 max-w-md text-center px-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        {/* Floating grid boxes */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[...Array(9)].map((_, i) => (
            <motion.div
              key={i}
              className="aspect-square rounded-2xl"
              style={{
                background: i % 2 === 0
                  ? 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(59,130,246,0.2))'
                  : 'rgba(148,163,184,0.05)',
                border: '1px solid rgba(148,163,184,0.08)',
              }}
              animate={i % 2 === 0 ? { scale: [1, 1.05, 1], opacity: [0.7, 1, 0.7] } : {}}
              transition={{ duration: 3, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
        <h2 className="text-3xl font-bold mb-4 gradient-text">{title}</h2>
        <p className="text-text-secondary text-base">{subtitle}</p>
      </motion.div>
    </div>
  );
};

export default AuthImagePattern;