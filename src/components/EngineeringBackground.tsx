import { motion } from "motion/react";

export function EngineeringBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Animated gradient background */}
      <motion.div 
        className="absolute inset-0 bg-black"
        animate={{ 
          background: [
            'radial-gradient(circle at 20% 50%, rgba(0,200,255,0.15) 0%, black 100%)',
            'radial-gradient(circle at 80% 50%, rgba(0,200,255,0.15) 0%, black 100%)',
            'radial-gradient(circle at 40% 80%, rgba(0,200,255,0.15) 0%, black 100%)',
            'radial-gradient(circle at 20% 50%, rgba(0,200,255,0.15) 0%, black 100%)'
          ]
        }}
        transition={{ duration: 12, repeat: Infinity }}
      />
      
      {/* Engineering grid - primary */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 200, 255, 0.12) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 200, 255, 0.12) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px'
        }}
      />
      
      {/* Engineering grid - secondary fine grid */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 200, 255, 0.05) 0.5px, transparent 0.5px),
            linear-gradient(90deg, rgba(0, 200, 255, 0.05) 0.5px, transparent 0.5px)
          `,
          backgroundSize: '15px 15px'
        }}
      />
      
      {/* Animated circles */}
      <motion.div 
        className="absolute top-1/2 left-1/2 w-[600px] h-[600px] rounded-full border border-cyan-500/20"
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 180, 360]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        style={{ x: '-50%', y: '-50%' }}
      />
      <motion.div 
        className="absolute top-1/2 left-1/2 w-[400px] h-[400px] rounded-full border border-cyan-500/15"
        animate={{ 
          scale: [1, 1.3, 1],
          rotate: [360, 180, 0]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        style={{ x: '-50%', y: '-50%' }}
      />
      <motion.div 
        className="absolute top-1/2 left-1/2 w-[200px] h-[200px] rounded-full border border-cyan-500/10"
        animate={{ 
          scale: [1, 1.4, 1],
          rotate: [0, -180, -360]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        style={{ x: '-50%', y: '-50%' }}
      />
      
      {/* Floating particles */}
      {[...Array(50)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-0.5 h-0.5 bg-cyan-400 rounded-full"
          initial={{ 
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight 
          }}
          animate={{ 
            y: [null, -200],
            x: [null, Math.random() * 200 - 100],
            opacity: [0, 0.8, 0]
          }}
          transition={{ 
            duration: 4 + Math.random() * 6,
            repeat: Infinity,
            delay: Math.random() * 10
          }}
        />
      ))}
      
      {/* Scanning line */}
      <motion.div 
        className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
        animate={{ y: ['0%', '100%', '0%'] }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}