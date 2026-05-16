import { motion } from "motion/react";
import { InteractiveGears } from "./InteractiveGears";

interface WelcomeScreenProps {
  onLogin: () => void;
}

export function WelcomeScreen({ onLogin }: WelcomeScreenProps) {
  return (
    <div className="relative w-full h-screen flex items-center justify-center overflow-hidden">
      <InteractiveGears />
      
      {/* Overlay for text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />
      
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, type: "spring", damping: 20 }}
            className="mb-8 inline-block"
          >
            <div className="p-2 border-4 border-cyan-500/50 rounded-full bg-black/30 backdrop-blur-sm">
              <img 
                src="/logo.png" 
                alt="Logo" 
                className="h-20 w-auto mx-auto object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                }}
              />
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="text-cyan-400 text-sm tracking-[0.3em] font-mono font-bold mb-4">
              PRESENTS
            </div>
            
            <h1 className="text-7xl md:text-8xl font-bold tracking-tighter mb-4">
              <span className="text-white drop-shadow-2xl">DESIGN</span>
              <span className="text-cyan-400 drop-shadow-2xl"> MANIA</span>
            </h1>
            
            <div className="text-gray-300 text-xl font-mono tracking-wide mb-12">
              SPEED MODELLING CHALLENGE
            </div>
          </motion.div>
          
          <motion.button
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, type: "spring" }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLogin}
            className="group relative px-12 py-4 bg-black/50 backdrop-blur-md border-4 border-cyan-500 hover:border-cyan-400 transition-all duration-300"
          >
            <div className="absolute -top-1 -left-1 w-5 h-5 border-t-4 border-l-4 border-cyan-500 group-hover:border-cyan-400" />
            <div className="absolute -top-1 -right-1 w-5 h-5 border-t-4 border-r-4 border-cyan-500 group-hover:border-cyan-400" />
            <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-4 border-l-4 border-cyan-500 group-hover:border-cyan-400" />
            <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-4 border-r-4 border-cyan-500 group-hover:border-cyan-400" />
            
            <span className="relative text-cyan-400 font-mono tracking-wider text-lg font-bold group-hover:text-cyan-300 transition-colors">
              ENTER
            </span>
          </motion.button>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="fixed bottom-0 left-0 right-0 h-10 bg-black/80 backdrop-blur-sm border-t-2 border-cyan-500/30 flex items-center justify-between px-6 text-xs font-mono text-gray-400"
          >
            <div className="text-gray-500 padding-left-200 padding-right-200">
              Built with ❤️ by ASME Student Section KLSGIT
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
