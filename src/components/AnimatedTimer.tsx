import { motion, AnimatePresence } from "motion/react";

interface AnimatedTimerProps {
  time: string;
  status: "waiting" | "active" | "paused" | "expired";
}

export function AnimatedTimer({ time, status }: AnimatedTimerProps) {
  const digits = time.split("");
  
  const statusColors = {
    waiting: "border-orange-500/50",
    active: "border-green-500/50",
    paused: "border-yellow-500/50",
    expired: "border-red-500/50",
  };

  return (
    <div className={`relative p-6 border-2 ${statusColors[status]} bg-black/60`}>
      <div className="flex items-center justify-center gap-1">
        {digits.map((digit, index) => (
          <div key={index} className="relative overflow-hidden">
            {digit === ":" ? (
              <div className="text-5xl mx-1 text-cyan-400">:</div>
            ) : (
              <div className="relative h-20 w-14 flex items-center justify-center">
                <AnimatePresence mode="popLayout">
                  <motion.div
                    key={digit}
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 30,
                    }}
                    className="absolute text-6xl text-white font-mono"
                  >
                    {digit}
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
