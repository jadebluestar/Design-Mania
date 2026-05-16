import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { WelcomeScreen }        from "./components/WelcomeScreen";
import { RoleChooser }          from "./components/RoleChooser";
import { LoginScreen }          from "./components/LoginScreen";
import { ParticipantDashboard } from "./components/ParticipantDashboard";
import { AdminDashboard }       from "./components/AdminDashboard";
import { useCompetition }       from "./hooks/useCompetition";
import { exportToCSV }          from "./lib/csv";

type Screen = "welcome" | "role-chooser" | "login" | "dashboard";
type Role   = "participant" | "admin" | null;

interface ParticipantData {
  name: string;
  email: string;
  college: string;
  hasSubmitted: boolean;
}

export default function App() {
  const [currentScreen,  setCurrentScreen]  = useState<Screen>("welcome");
  const [role,           setRole]           = useState<Role>(null);
  const [participantData,setParticipantData] = useState<ParticipantData | null>(null);
  const [isLoggingIn,    setIsLoggingIn]    = useState(false);

  const competition = useCompetition();

  // ── login ─────────────────────────────────────────────────────────
  const handleLogin = async (data: any) => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    try {
      if (role === "participant") {
        const participant = await competition.registerParticipant(
          data.name, data.email, data.college
        );
        setParticipantData({
          name:         participant.name,
          email:        participant.email,
          college:      participant.college,
          hasSubmitted: participant.has_submitted ?? false,
        });
        setCurrentScreen("dashboard");
      } else if (role === "admin") {
        if (data.username === "admin" && data.password === "bigdawgs69") {
          setCurrentScreen("dashboard");
        } else {
          throw new Error("Invalid admin credentials.");
        }
      }
    } catch (err: any) {
      alert(err.message || "Login failed.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setCurrentScreen("welcome");
    setRole(null);
    setParticipantData(null);
  };

  // ── participant: CAD upload ───────────────────────────────────────
  const handleParticipantUpload = async (file: File, weight: number) => {
    if (!participantData) return;
    try {
      const result = await competition.submitCAD(participantData.email, file, weight);
      setParticipantData(prev => prev ? { ...prev, hasSubmitted: true } : prev);
      alert(`✅ Submission successful!\nYour score: ${result.score}/100`);
    } catch (err: any) {
      alert(`❌ ${err.message}`);
      throw err;
    }
  };

  const handleDownloadDrawing = () => {
    if (competition.drawingUrl) {
      window.open(competition.drawingUrl, '_blank');
    } else {
      alert("No drawing available yet. Wait for the admin to upload it.");
    }
  };

  const handleCheckStatus = () => {
    const p = participantData;
    alert(
      `COMPETITION STATUS\n` +
      `──────────────────\n` +
      `Status:   ${competition.status.toUpperCase()}\n` +
      `Timer:    ${competition.formattedTime}\n` +
      `Material: ${competition.material || 'Not set'}\n` +
      `Ref Wt:   ${competition.referenceWeight}g\n` +
      `\nYOUR STATUS\n` +
      `──────────────────\n` +
      `Name:      ${p?.name}\n` +
      `College:   ${p?.college}\n` +
      `Submitted: ${p?.hasSubmitted ? 'YES ✅' : 'NO ⏳'}`
    );
  };

  // ── admin: delete all participants ────────────────────────────────
  const handleDeleteAllParticipants = async () => {
    if (!confirm("⚠️ DELETE ALL PARTICIPANTS?\nThis cannot be undone!")) return;
    try {
      await competition.deleteAllParticipants();
      alert("All participants deleted.");
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  // ── admin: export CSV ─────────────────────────────────────────────
  const handleExport = () => {
    exportToCSV(competition.leaderboard, `results_${new Date().toISOString().slice(0,10)}.csv`);
  };

  // ── render ────────────────────────────────────────────────────────
  return (
    <div className="w-full h-screen overflow-hidden bg-black">
      <AnimatePresence mode="wait">

        {currentScreen === "welcome" && (
          <motion.div key="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <WelcomeScreen onLogin={() => setCurrentScreen("role-chooser")} />
          </motion.div>
        )}

        {currentScreen === "role-chooser" && (
          <motion.div key="role-chooser" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <RoleChooser onSelectRole={(r) => { setRole(r); setCurrentScreen("login"); }} />
          </motion.div>
        )}

        {currentScreen === "login" && role && (
          <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <LoginScreen
              role={role}
              onLogin={handleLogin}
              onBack={() => { setCurrentScreen("role-chooser"); setRole(null); }}
            />
          </motion.div>
        )}

        {currentScreen === "dashboard" && role === "admin" && (
          <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AdminDashboard
              timer={competition.formattedTime}
              status={competition.status}
              participantCount={competition.participantCount}
              submissionCount={competition.submissionCount}
              leaderboard={competition.leaderboard}
              material={competition.material}
              referenceWeight={competition.referenceWeight}
              drawingUrl={competition.drawingUrl}
              onLogout={handleLogout}
              onStartCompetition={competition.start}
              onUpdateMaterial={competition.updateMaterial}
              onPauseCompetition={competition.pause}
              onResumeCompetition={competition.resume}
              onStopCompetition={competition.stop}
              onResetCompetition={competition.reset}
              onDeleteAllParticipants={handleDeleteAllParticipants}
              onRefreshLeaderboard={competition.refresh}
              onExportResults={handleExport}
              onUploadDrawing={competition.uploadDrawing}
            />
          </motion.div>
        )}

        {currentScreen === "dashboard" && role === "participant" && participantData && (
          <motion.div key="participant" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ParticipantDashboard
              participantData={participantData}
              timer={competition.formattedTime}
              status={competition.status}
              materialType={competition.material || "Waiting for admin..."}
              drawingUrl={competition.drawingUrl}
              hasSubmitted={participantData.hasSubmitted}
              onLogout={handleLogout}
              onUpload={handleParticipantUpload}
              onDownloadDrawing={handleDownloadDrawing}
              onCheckStatus={handleCheckStatus}
            />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}