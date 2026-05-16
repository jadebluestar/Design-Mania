import React, { useState } from "react";
import { motion } from "motion/react";
import { EngineeringBackground } from "./EngineeringBackground";
import { ArrowLeft } from "lucide-react";

interface LoginScreenProps {
  role: "participant" | "admin";
  onLogin: (data: any) => void;
  onBack: () => void;
}

export function LoginScreen({ role, onLogin, onBack }: LoginScreenProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [college, setCollege] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      if (role === "participant") {
        if (!name.trim() || !email.trim() || !college.trim()) {
          alert("All fields are required.");
          setIsLoading(false);
          return;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          alert("Please enter a valid email address.");
          setIsLoading(false);
          return;
        }
        
        console.log("Participant login:", { name, email, college });
        await onLogin({ name: name.trim(), email: email.trim(), college: college.trim() });
      } else {
        // Admin login
        if (!username.trim() || !password.trim()) {
          alert("Please enter both username and password.");
          setIsLoading(false);
          return;
        }
        
        console.log("Admin login attempt:", { username, password });
        
        // Send BOTH username and password to App.tsx
        await onLogin({ username: username.trim(), password: password.trim() });
      }
    } catch (error: any) {
      console.error("Login error:", error);
      alert(error.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <EngineeringBackground />
      
      <div className="relative z-10 w-full h-full flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <motion.button
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            onClick={onBack}
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-4 font-mono text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            RETURN
          </motion.button>
          
          <div className="bg-black/60 backdrop-blur-xl border border-cyan-500/30 rounded-lg">
            <div className="border-b border-cyan-500/30 px-6 py-4">
              <div className="flex items-center gap-2">
                <motion.div 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-2 h-2 bg-cyan-500 rounded-full"
                />
                <span className="text-cyan-400 text-xs font-mono">
                  {role === "participant" ? "PARTICIPANT_LOGIN" : "ADMIN_LOGIN"}
                </span>
              </div>
            </div>
            
            <div className="p-6">
              <h2 className="text-2xl font-mono font-bold text-white text-center mb-6">
                {role === "participant" ? "ENGINEER ACCESS" : "COMMAND OVERRIDE"}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {role === "participant" ? (
                  <>
                    <div>
                      <label className="text-cyan-400 text-xs font-mono block mb-1">{'>'} FULL NAME</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-black/50 border border-cyan-500/30 text-white px-3 py-2 font-mono text-sm focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-cyan-400 text-xs font-mono block mb-1">{'>'} EMAIL</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-black/50 border border-cyan-500/30 text-white px-3 py-2 font-mono text-sm focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-cyan-400 text-xs font-mono block mb-1">{'>'} COLLEGE</label>
                      <input
                        type="text"
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        className="w-full bg-black/50 border border-cyan-500/30 text-white px-3 py-2 font-mono text-sm focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="text-cyan-400 text-xs font-mono block mb-1">{'>'} USERNAME</label>
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-black/50 border border-cyan-500/30 text-white px-3 py-2 font-mono text-sm focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-cyan-400 text-xs font-mono block mb-1">{'>'} PASSWORD</label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-black/50 border border-cyan-500/30 text-white px-3 py-2 font-mono text-sm focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                  </>
                )}
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isLoading}
                  className="w-full border border-cyan-500/50 hover:border-cyan-400 py-3 text-cyan-400 font-mono text-sm transition-all mt-6 disabled:opacity-50"
                >
                  {isLoading ? "AUTHENTICATING..." : (role === "participant" ? "LOGIN" : "AUTHENTICATE")}
                </motion.button>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
