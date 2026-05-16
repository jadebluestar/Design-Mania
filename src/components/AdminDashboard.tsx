import React, { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { EngineeringBackground } from "./EngineeringBackground";
import { Leaderboard }           from "./Leaderboard";
import { LogOut, Play, Pause, Square, Upload, RefreshCw, Download, RotateCcw, Trash2 } from "lucide-react";
import { debounce } from "../lib/utils";

interface AdminDashboardProps {
  timer: string;
  status: "waiting" | "active" | "paused" | "expired";
  participantCount: number;
  submissionCount: number;
  leaderboard: any[];
  material?: string;
  referenceWeight?: number;
  drawingUrl?: string | null;
  onLogout: () => void;
  onStartCompetition: (material: string, refWeight: number) => Promise<void>;
  onUpdateMaterial?: (material: string, refWeight?: number) => Promise<void>;
  onPauseCompetition: () => Promise<void>;
  onResumeCompetition: () => Promise<void>;
  onStopCompetition: () => Promise<void>;
  onResetCompetition: () => Promise<void>;
  onDeleteAllParticipants: () => Promise<void>;
  onRefreshLeaderboard: () => Promise<void>;
  onExportResults: () => void;
  onUploadDrawing: (file: File) => Promise<void>;
}

export function AdminDashboard({
  timer, status, participantCount, submissionCount, leaderboard,
  material = "", referenceWeight = 0, drawingUrl = null,
  onLogout, onStartCompetition, onUpdateMaterial,
  onPauseCompetition, onResumeCompetition, onStopCompetition,
  onResetCompetition, onDeleteAllParticipants,
  onRefreshLeaderboard, onExportResults, onUploadDrawing,
}: AdminDashboardProps) {
  const [materialType,         setMaterialType]         = useState(material);
  const [referenceWeightInput, setReferenceWeightInput] = useState(referenceWeight ? referenceWeight.toString() : "");
  const [drawingUploaded,      setDrawingUploaded]      = useState(!!drawingUrl);
  const [busy,                 setBusy]                 = useState(false);

  useEffect(() => {
    setMaterialType(material);
    setReferenceWeightInput(referenceWeight ? referenceWeight.toString() : "");
    setDrawingUploaded(!!drawingUrl);
  }, [material, referenceWeight, drawingUrl]);

  const debouncedMaterialUpdate = useCallback(
    debounce((mat: string, weight?: number) => {
      if (onUpdateMaterial && mat.trim()) onUpdateMaterial(mat.trim(), weight);
    }, 1000),
    [onUpdateMaterial]
  );

  const run = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try { await fn(); } catch (err: any) { alert(err.message); } finally { setBusy(false); }
  };

  const handleStart = () => run(async () => {
    if (status === "paused") { await onResumeCompetition(); return; }
    const weight = parseFloat(referenceWeightInput);
    if (!materialType.trim() || !weight || isNaN(weight))
      throw new Error("Enter both material and reference weight first.");
    await onStartCompetition(materialType.trim(), weight);
  });

  const handleReset = () => run(async () => {
    if (!confirm("⚠️ Reset competition?\nThis clears the timer and all submission scores.")) return;
    if (prompt('Type "RESET" to confirm:') !== "RESET") return;
    await onResetCompetition();
    setMaterialType(""); setReferenceWeightInput(""); setDrawingUploaded(false);
  });

  const handleDelete = () => run(async () => {
    if (!confirm("⚠️ DELETE ALL PARTICIPANTS?\nThis permanently removes all participant records.")) return;
    await onDeleteAllParticipants();
  });

  const handleDrawingUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf,.png,.jpg,.jpeg,.dwg,.dxf,.step,.stl";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      run(async () => { await onUploadDrawing(file); setDrawingUploaded(true); });
    };
    input.click();
  };

  const statusColor = { waiting: "cyan", active: "green", paused: "yellow", expired: "red" }[status];

  return (
    <div className="relative w-full min-h-screen overflow-auto pb-20">
      <EngineeringBackground />

      {/* Logout */}
      <div className="fixed top-4 right-4 z-50">
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={onLogout}
          className="flex items-center gap-2 text-cyan-400 font-mono text-sm bg-black/50 px-4 py-2 border-2 border-cyan-500/50">
          <LogOut className="w-4 h-4" /> EXIT
        </motion.button>
      </div>

      {/* Stats bar */}
      <div className="relative z-10 pt-20 pb-4 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "PARTICIPANTS", value: participantCount, color: "cyan" },
            { label: "SUBMISSIONS",  value: submissionCount,  color: "green" },
            { label: "TIMER",        value: timer,            color: statusColor },
          ].map((s, i) => (
            <div key={i} className={`border-2 border-${s.color}-500/50 bg-black/60 p-4`}>
              <p className={`text-${s.color}-400 text-sm font-mono mb-1`}>{s.label}</p>
              <p className="text-3xl font-mono text-white">{s.value}</p>
            </div>
          ))}
          <button onClick={handleDrawingUpload} disabled={busy}
            className="border-2 border-cyan-500/50 hover:border-cyan-400 bg-black/60 p-4 transition-all disabled:opacity-50">
            <Upload className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
            <span className="text-cyan-400 text-xs font-mono block">
              {drawingUploaded ? "✓ DRAWING UPLOADED" : "UPLOAD DRAWING"}
            </span>
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="relative z-10 px-4 pb-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-4 gap-6">

          {/* Controls */}
          <div className="space-y-4">
            <div className="border-2 border-cyan-500/50 bg-black/60 p-5">
              <h3 className="text-cyan-400 font-mono text-sm mb-4 text-center font-bold">COMPETITION CONTROLS</h3>

              <div className="space-y-3 mb-5">
                <div>
                  <label className="text-cyan-400 text-xs font-mono block mb-1">MATERIAL</label>
                  <input type="text" value={materialType}
                    onChange={(e) => { setMaterialType(e.target.value); debouncedMaterialUpdate(e.target.value); }}
                    placeholder="e.g. Steel"
                    className="w-full bg-black/50 border-2 border-cyan-500/50 text-white px-3 py-2 font-mono text-sm focus:outline-none focus:border-cyan-400" />
                </div>
                <div>
                  <label className="text-cyan-400 text-xs font-mono block mb-1">REFERENCE WEIGHT (g)</label>
                  <input type="number" step="0.001" value={referenceWeightInput}
                    onChange={(e) => {
                      setReferenceWeightInput(e.target.value);
                      const w = parseFloat(e.target.value);
                      if (!isNaN(w)) debouncedMaterialUpdate(materialType, w);
                    }}
                    placeholder="0.000"
                    className="w-full bg-black/50 border-2 border-cyan-500/50 text-white px-3 py-2 font-mono text-sm focus:outline-none focus:border-cyan-400" />
                </div>
              </div>

              <div className="space-y-2">
                <button onClick={handleStart} disabled={busy || status === "active"}
                  className="w-full border-2 border-green-500/60 hover:border-green-400 py-2.5 text-green-400 font-mono text-sm font-semibold disabled:opacity-50">
                  <Play className="w-4 h-4 inline mr-2" />
                  {status === "paused" ? "RESUME" : status === "active" ? "ACTIVE" : "START"}
                </button>
                <button onClick={() => run(onPauseCompetition)} disabled={busy || status !== "active"}
                  className="w-full border-2 border-yellow-500/60 hover:border-yellow-400 py-2.5 text-yellow-400 font-mono text-sm font-semibold disabled:opacity-50">
                  <Pause className="w-4 h-4 inline mr-2" />PAUSE
                </button>
                <button onClick={() => run(onStopCompetition)} disabled={busy || status === "waiting" || status === "expired"}
                  className="w-full border-2 border-red-500/60 hover:border-red-400 py-2.5 text-red-400 font-mono text-sm font-semibold disabled:opacity-50">
                  <Square className="w-4 h-4 inline mr-2" />STOP
                </button>
                <button onClick={handleReset} disabled={busy}
                  className="w-full border-2 border-orange-500/60 hover:border-orange-400 py-2.5 text-orange-400 font-mono text-sm font-semibold disabled:opacity-50">
                  <RotateCcw className="w-4 h-4 inline mr-2" />RESET ALL
                </button>
                <button onClick={handleDelete} disabled={busy}
                  className="w-full border-2 border-red-800/60 hover:border-red-700 py-2.5 text-red-500 font-mono text-sm font-semibold disabled:opacity-50">
                  <Trash2 className="w-4 h-4 inline mr-2" />DELETE PARTICIPANTS
                </button>
              </div>
            </div>
          </div>

          {/* Leaderboard */}
          <div className="lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />
                <h3 className="text-cyan-400 font-mono text-sm font-bold">LIVE_LEADERBOARD</h3>
              </div>
              <div className="flex gap-3">
                <button onClick={() => run(onRefreshLeaderboard)}
                  className="flex items-center gap-1 text-cyan-400/60 hover:text-cyan-400 text-xs font-mono">
                  <RefreshCw className="w-4 h-4" />REFRESH
                </button>
                <button onClick={onExportResults}
                  className="flex items-center gap-1 text-green-400/60 hover:text-green-400 text-xs font-mono">
                  <Download className="w-4 h-4" />EXPORT CSV
                </button>
              </div>
            </div>
            <Leaderboard entries={leaderboard} />
          </div>
        </div>
      </div>
    </div>
  );
}