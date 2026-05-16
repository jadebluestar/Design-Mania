import { motion } from "motion/react";
import { EngineeringBackground } from "./EngineeringBackground";
import { LogOut, Download, Upload, AlertCircle, CheckCircle } from "lucide-react";
import { useState } from "react";

interface ParticipantDashboardProps {
  participantData: {
    name: string;
    email: string;
    college: string;
  };
  timer: string;
  status: "waiting" | "active" | "paused" | "expired";
  materialType: string;
  drawingUrl: string | null;
  hasSubmitted: boolean;
  onLogout: () => void;
  onUpload: (file: File, weight: number) => void;
  onDownloadDrawing: () => void;
  onCheckStatus: () => void;
}

export function ParticipantDashboard({ 
  participantData, 
  timer, 
  status,
  materialType,
  drawingUrl,
  hasSubmitted,
  onLogout,
  onUpload,
  onDownloadDrawing,
  onCheckStatus
}: ParticipantDashboardProps) {
  const [weightCalculation, setWeightCalculation] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };
  
  const handleSubmit = async () => {
    if (!uploadedFile) {
      alert("Please select a CAD file to upload.");
      return;
    }
    
    const weight = parseFloat(weightCalculation);
    if (!weight || isNaN(weight) || weight <= 0) {
      alert("Please enter your calculated weight before uploading!");
      return;
    }

    const maxSize = 50 * 1024 * 1024;
    if (uploadedFile.size > maxSize) {
      alert("File is too large. Maximum size is 50MB.");
      return;
    }

    await onUpload(uploadedFile, weight);
    setUploadedFile(null);
    setWeightCalculation("");
  };

  const statusConfig = {
    waiting: { color: "orange", text: "AWAITING_START" },
    active: { color: "green", text: "ACTIVE" },
    paused: { color: "yellow", text: "PAUSED" },
    expired: { color: "red", text: "EXPIRED" },
  };

  const currentStatus = statusConfig[status];

  return (
    <div className="relative w-full min-h-screen overflow-auto pb-20">
      <EngineeringBackground />
      
      {/* Logout Button */}
      <div className="fixed top-4 right-4 z-50">
        <motion.button
          whileHover={{ scale: 1.05, backgroundColor: "rgba(0, 0, 0, 0.7)" }}
          whileTap={{ scale: 0.95 }}
          onClick={onLogout}
          className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-all font-mono text-base bg-black/50 px-4 py-2 border-2 border-cyan-500/50"
        >
          <LogOut className="w-4 h-4" />
          EXIT
        </motion.button>
      </div>
      
      {/* Main Content */}
      <div className="relative z-10 pt-20 px-4 max-w-7xl mx-auto">
        
        {/* User Info Bar */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="border-2 border-cyan-500/50 bg-black/60 p-4 mb-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />
              <span className="text-cyan-400 text-sm font-mono font-semibold">OPERATOR: {participantData.name}</span>
            </div>
            <span className="text-gray-500 text-sm font-mono">{participantData.college}</span>
          </div>
        </motion.div>
        
        {/* Top Action Row */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: "rgba(0, 0, 0, 0.8)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                if (uploadedFile) {
                  handleSubmit();
                } else {
                  document.getElementById('cad-upload')?.click();
                }
              }}
              disabled={status !== "active" || hasSubmitted}
              className="w-full h-24 border-2 border-green-500/60 hover:border-green-400 bg-black/60 disabled:opacity-50 transition-all"
            >
              <Upload className="w-6 h-6 text-green-400 mx-auto mb-2" />
              <span className="text-green-400 text-sm font-mono font-semibold">
                {hasSubmitted ? "SUBMITTED" : uploadedFile ? "SUBMIT MODEL" : "UPLOAD CAD"}
              </span>
            </motion.button>
            <input
              type="file"
              id="cad-upload"
              className="hidden"
              accept=".step,.stp,.stl,.iges,.igs,.zip,.rar"
              onChange={handleFileSelect}
              disabled={hasSubmitted}
            />
          </motion.div>
          
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: "rgba(0, 0, 0, 0.8)" }}
              whileTap={{ scale: 0.98 }}
              onClick={onDownloadDrawing}
              disabled={!drawingUrl}
              className="w-full h-24 border-2 border-cyan-500/60 hover:border-cyan-400 bg-black/60 disabled:opacity-50 transition-all"
            >
              <Download className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
              <span className="text-cyan-400 text-sm font-mono font-semibold">
                {drawingUrl ? "DOWNLOAD DRAWING" : "NO DRAWING"}
              </span>
            </motion.button>
          </motion.div>
          
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.02, backgroundColor: "rgba(0, 0, 0, 0.8)" }}
            className={`border-2 border-${currentStatus.color}-500/60 bg-black/60 p-4 text-center transition-all`}
          >
            <p className={`text-${currentStatus.color}-400 text-sm font-mono mb-1 font-semibold`}>COMPETITION TIMER</p>
            <p className="text-4xl font-mono text-white font-bold">{timer}</p>
            <p className={`text-${currentStatus.color}-400 text-xs font-mono mt-1`}>{currentStatus.text}</p>
          </motion.div>
        </div>
        
        {/* Material & Weight Inputs */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="border-2 border-cyan-500/50 bg-black/60 p-5"
          >
            <label className="text-cyan-400 text-sm font-mono block mb-2 font-semibold">{'>'} MATERIAL TYPE</label>
            <input
              type="text"
              value={materialType || "WAITING_FOR_ADMIN..."}
              readOnly
              className="w-full bg-black/50 border-2 border-cyan-500/50 text-white px-3 py-2 font-mono text-base cursor-not-allowed"
            />
          </motion.div>
          
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="border-2 border-cyan-500/50 bg-black/60 p-5"
          >
            <label className="text-cyan-400 text-sm font-mono block mb-2 font-semibold">{'>'} WEIGHT CALCULATION (g)</label>
            <input
              type="number"
              step="0.001"
              value={weightCalculation}
              onChange={(e) => setWeightCalculation(e.target.value)}
              placeholder="0.000"
              disabled={!materialType || materialType === "WAITING_FOR_ADMIN..." || status === "expired" || hasSubmitted}
              className="w-full bg-black/50 border-2 border-cyan-500/50 text-white px-3 py-2 font-mono text-base focus:outline-none focus:border-cyan-400 disabled:opacity-50 transition-colors"
            />
          </motion.div>
        </div>
        
        {/* File Selected Indicator */}
        {uploadedFile && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.02, backgroundColor: "rgba(0, 0, 0, 0.8)" }}
            className="border-2 border-green-500/60 bg-black/60 p-4 mb-6 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <div>
                  <p className="text-green-400 text-sm font-mono font-semibold">FILE_SELECTED</p>
                  <p className="text-gray-400 text-sm font-mono">{uploadedFile.name}</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setUploadedFile(null)}
                disabled={hasSubmitted}
                className="text-red-400 text-sm font-mono hover:text-red-300 disabled:opacity-50 transition-all font-semibold"
              >
                REMOVE
              </motion.button>
            </div>
          </motion.div>
        )}
        
        {/* Instructions */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="border-2 border-cyan-500/50 bg-black/60 p-6 mb-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />
            <h3 className="text-cyan-400 font-mono text-base font-bold">COMPETITION_PROTOCOL</h3>
          </div>
          
          <ul className="space-y-2">
            {[
              "Await admin signal to start competition",
              "Timer begins automatically on start",
              "Download 2D drawing reference",
              "Create accurate 3D CAD model",
              "Enter calculated weight and upload file",
              "Verify submission before timer expires"
            ].map((instruction, i) => (
              <li key={i} className="flex items-start gap-2 text-gray-300 text-base font-mono">
                <span className="text-cyan-400">❯</span>
                <span>{instruction}</span>
              </li>
            ))}
          </ul>
        </motion.div>
        {uploadedFile && weightCalculation && !hasSubmitted && status === "active" && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-6"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              className="w-full border-2 border-green-500/60 hover:border-green-400 bg-green-500/20 py-4 text-green-400 font-mono text-lg font-bold transition-all"
            >
               FINAL SUBMIT TO LEADERBOARD
            </motion.button>
          </motion.div>
        )}
        
        {/* Check Status Button */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          
        </motion.div>
      </div>
    </div>
  );
}
