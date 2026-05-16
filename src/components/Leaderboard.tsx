import { motion, AnimatePresence } from "motion/react";
import { Trophy, Medal } from "lucide-react";

interface LeaderboardEntry {
  rank: number;
  name: string;
  weightSubmitted: number;
  score: number;
  time: string;
  isNew?: boolean;
}

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

export function Leaderboard({ entries }: LeaderboardProps) {
  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="text-gray-500 text-sm font-mono w-5 text-center">{rank}</span>;
  };

  return (
    <div className="border border-cyan-500/30 bg-black/60 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-cyan-500/30 bg-cyan-500/5">
              <th className="text-left p-3 text-cyan-400 text-xs font-mono">RANK</th>
              <th className="text-left p-3 text-cyan-400 text-xs font-mono">NAME</th>
              <th className="text-left p-3 text-cyan-400 text-xs font-mono">WEIGHT (g)</th>
              <th className="text-left p-3 text-cyan-400 text-xs font-mono">SCORE</th>
              <th className="text-left p-3 text-cyan-400 text-xs font-mono">TIME</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence mode="popLayout">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="text-gray-500 text-xs font-mono">WAITING_FOR_SUBMISSIONS...</div>
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <motion.tr
                    key={entry.rank}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                    className={`border-b border-cyan-500/20 hover:bg-cyan-500/5 transition-colors ${
                      entry.rank === 1 ? "bg-yellow-500/5" : entry.rank === 2 ? "bg-gray-500/5" : entry.rank === 3 ? "bg-amber-500/5" : ""
                    }`}
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {getRankIcon(entry.rank)}
                      </div>
                    </td>
                    <td className="p-3 text-white text-sm font-mono">{entry.name}</td>
                    <td className="p-3 text-white text-sm font-mono">{entry.weightSubmitted.toFixed(3)}</td>
                    <td className="p-3">
                      <motion.span
                        key={entry.score}
                        initial={{ scale: 1.2, color: "#00ccff" }}
                        animate={{ scale: 1, color: "#ffffff" }}
                        className="text-white font-mono text-sm"
                      >
                        {entry.score}
                      </motion.span>
                    </td>
                    <td className="p-3 text-gray-400 text-xs font-mono">{entry.time}</td>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}
