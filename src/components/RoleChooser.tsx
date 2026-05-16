import { motion } from "motion/react";
import { EngineeringBackground } from "./EngineeringBackground";

interface RoleChooserProps {
  onSelectRole: (role: "participant" | "admin") => void;
}

export function RoleChooser({ onSelectRole }: RoleChooserProps) {
  return (
    <div className="relative w-full h-screen flex items-center justify-center overflow-hidden">
      <EngineeringBackground />
      
      <div className="relative z-10 w-full max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
          >
            <div className="text-cyan-400 text-sm tracking-[0.3em] font-mono mb-4">
              // SELECT ACCESS LEVEL //
            </div>
            <h1 className="text-5xl font-mono font-bold text-white mb-8">
              AUTHENTICATION
            </h1>
            <div className="flex justify-center gap-1 mb-12">
              {[...Array(30)].map((_, i) => (
                <div key={i} className="w-0.5 bg-cyan-400/40" style={{ height: i % 5 === 0 ? '8px' : '4px' }} />
              ))}
            </div>
          </motion.div>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <motion.button
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectRole("participant")}
              className="group relative border border-cyan-500/50 hover:border-cyan-400 bg-black/60 p-8 transition-all"
            >
              <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-cyan-500 group-hover:border-cyan-400" />
              <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-cyan-500 group-hover:border-cyan-400" />
              <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-cyan-500 group-hover:border-cyan-400" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-cyan-500 group-hover:border-cyan-400" />
              
              <h2 className="text-2xl font-mono text-cyan-450 mb-2">PARTICIPANT</h2>
              <p className="text-gray-400 text-xs font-mono">COMPETE & SUBMIT</p>
            </motion.button>
            
            <motion.button
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectRole("admin")}
              className="group relative border border-cyan-500/50 hover:border-cyan-400 bg-black/60 p-8 transition-all"
            >
              <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-cyan-500 group-hover:border-cyan-400" />
              <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-cyan-500 group-hover:border-cyan-400" />
              <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-cyan-500 group-hover:border-cyan-400" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-cyan-500 group-hover:border-cyan-400" />
              
              <h2 className="text-2xl font-mono text-cyan-450 mb-2">ADMIN</h2>
              <p className="text-gray-400 text-xs font-mono">MANAGE COMPETITION</p>
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
