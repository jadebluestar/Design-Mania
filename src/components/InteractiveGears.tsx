import { motion, useMotionValue, useTransform, animate } from "motion/react";
import { useEffect, useState } from "react";

interface GearProps {
  size: number;
  color: string;
  speed: number;
  reverse?: boolean;
  x: number;
  y: number;
  delay?: number;
}

function Gear({ size, color, speed, reverse = false, x, y, delay = 0 }: GearProps) {
  const rotation = useMotionValue(0);
  
  useEffect(() => {
    const controls = animate(rotation, reverse ? -360 : 360, {
      duration: speed,
      repeat: Infinity,
      ease: "linear",
      delay,
    });
    return controls.stop;
  }, [rotation, speed, reverse, delay]);
  
  const rotate = useTransform(rotation, (v) => `${v}deg`);
  
  return (
    <motion.div
      className="absolute"
      style={{
        width: size,
        height: size,
        left: x,
        top: y,
        rotate,
        filter: "drop-shadow(0 0 10px rgba(0,200,255,0.3))"
      }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          <linearGradient id={`grad-${color}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.8" />
            <stop offset="100%" stopColor={color} stopOpacity="0.3" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="42" fill="none" stroke={`url(#grad-${color})`} strokeWidth="4" strokeDasharray="8 8" />
        <circle cx="50" cy="50" r="32" fill="none" stroke={color} strokeWidth="3" strokeOpacity="0.6" />
        <circle cx="50" cy="50" r="10" fill={color} fillOpacity="0.3" stroke={color} strokeWidth="2" />
        <line x1="50" y1="8" x2="50" y2="18" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="50" y1="82" x2="50" y2="92" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="8" y1="50" x2="18" y2="50" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="82" y1="50" x2="92" y2="50" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="22" y1="22" x2="29" y2="29" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="71" y1="71" x2="78" y2="78" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="22" y1="78" x2="29" y2="71" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="71" y1="29" x2="78" y2="22" stroke={color} strokeWidth="4" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}

function FloatingParticle({ delay }: { delay: number }) {
  const [position, setPosition] = useState({ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight });
  
  useEffect(() => {
    const interval = setInterval(() => {
      setPosition({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);
  
  return (
    <motion.div
      className="absolute w-1 h-1 bg-cyan-400 rounded-full"
      initial={{ x: position.x, y: position.y, opacity: 0 }}
      animate={{ 
        y: position.y - 100,
        opacity: [0, 1, 0],
        scale: [1, 1.5, 1]
      }}
      transition={{ 
        duration: 3, 
        repeat: Infinity, 
        delay,
        ease: "easeOut"
      }}
      style={{ filter: "drop-shadow(0 0 3px #00ccff)" }}
    />
  );
}

function MovingScanLine() {
  return (
    <motion.div
      className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
      animate={{ y: ["0%", "100%", "0%"] }}
      transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      style={{ filter: "drop-shadow(0 0 5px #00ccff)" }}
    />
  );
}

function RotatingRing({ size, color, speed, delay = 0 }: { size: number; color: string; speed: number; delay?: number }) {
  const rotation = useMotionValue(0);
  
  useEffect(() => {
    const controls = animate(rotation, 360, {
      duration: speed,
      repeat: Infinity,
      ease: "linear",
      delay,
    });
    return controls.stop;
  }, [rotation, speed, delay]);
  
  const rotate = useTransform(rotation, (v) => `${v}deg`);
  
  return (
    <motion.div
      className="absolute top-1/2 left-1/2 rounded-full border-2"
      style={{
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        borderColor: color,
        rotate,
        filter: `drop-shadow(0 0 5px ${color})`
      }}
    />
  );
}

export function InteractiveGears() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);
  
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      {/* Animated gradient background */}
      <motion.div 
        className="absolute inset-0 bg-black"
        animate={{ 
          background: [
            "radial-gradient(circle at 20% 50%, rgba(0,150,255,0.15) 0%, black 100%)",
            "radial-gradient(circle at 80% 50%, rgba(0,200,255,0.15) 0%, black 100%)",
            "radial-gradient(circle at 40% 80%, rgba(0,150,255,0.15) 0%, black 100%)",
            "radial-gradient(circle at 20% 50%, rgba(0,150,255,0.15) 0%, black 100%)"
          ]
        }}
        transition={{ duration: 10, repeat: Infinity }}
      />
      
      {/* Grid background */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 200, 255, 0.2) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 200, 255, 0.2) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px"
        }}
      />
      
      {/* Gears */}
      <Gear size={120} color="#00ccff" speed={8} x="5%" y="15%" />
      <Gear size={80} color="#00f5d4" speed={6} reverse x="18%" y="25%" delay={1} />
      <Gear size={60} color="#ff6600" speed={5} x="8%" y="45%" delay={2} />
      
      <Gear size={100} color="#00ccff" speed={7} reverse x="85%" y="10%" />
      <Gear size={70} color="#00f5d4" speed={5} x="72%" y="22%" delay={1.5} />
      <Gear size={50} color="#ffffff" speed={4} reverse x="88%" y="40%" delay={0.5} />
      
      <Gear size={90} color="#ff6600" speed={6} x="75%" y="75%" />
      <Gear size={55} color="#00ccff" speed={4.5} reverse x="62%" y="82%" delay={1} />
      
      <Gear size={70} color="#00f5d4" speed={5.5} x="15%" y="75%" />
      <Gear size={45} color="#ffffff" speed={3.5} reverse x="28%" y="85%" delay={0.8} />
      
      {/* Rotating rings */}
      <RotatingRing size={400} color="#00ccff" speed={25} />
      <RotatingRing size={300} color="#00f5d4" speed={20} delay={2} />
      <RotatingRing size={200} color="#ff6600" speed={15} delay={4} />
      
      {/* Mouse-following glow */}
      <motion.div
        className="fixed w-64 h-64 rounded-full pointer-events-none"
        animate={{ x: mousePosition.x - 128, y: mousePosition.y - 128 }}
        transition={{ type: "spring", damping: 10, stiffness: 100 }}
        style={{
          background: "radial-gradient(circle, rgba(0,200,255,0.1) 0%, transparent 70%)",
          filter: "blur(20px)"
        }}
      />
      
      {/* Particles */}
      {[...Array(30)].map((_, i) => (
        <FloatingParticle key={i} delay={i * 0.2} />
      ))}
      
      {/* Scanning line */}
      <MovingScanLine />
    </div>
  );
}
