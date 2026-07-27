import React, { useState, useEffect } from "react";
import { User } from "./types";
import LandingPage from "./components/LandingPage";
import LoginPage from "./components/LoginPage";
import Dashboard from "./components/Dashboard";
import ShaderBackground from "./components/ShaderBackground";

export default function App() {
  const [page, setPage] = useState<"landing" | "login" | "dashboard">("landing");
  const [user, setUser] = useState<User | null>(null);

  // Check for active session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("sentix_user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setPage("dashboard");
      } catch (e) {
        console.error("Failed to parse saved user session:", e);
      }
    }
  }, []);

  // Handle successful login
  const handleLogin = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    localStorage.setItem("sentix_user", JSON.stringify(authenticatedUser));
    setPage("dashboard");
  };

  // Handle logout
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("sentix_user");
    setPage("landing");
  };

  return (
    <div className="relative min-h-screen selection:bg-white selection:text-zinc-950">
      {/* Immersive Framer Shaders and Satin Grid globally */}
      <ShaderBackground />

      {/* Screen Transitions and Rendering */}
      <div className="relative z-10 transition-all duration-500 ease-in-out">
        {page === "landing" && (
          <LandingPage onStart={() => setPage("login")} />
        )}
        
        {page === "login" && (
          <LoginPage
            onLogin={handleLogin}
            onBack={() => setPage("landing")}
          />
        )}
        
        {page === "dashboard" && user && (
          <Dashboard user={user} onLogout={handleLogout} />
        )}
      </div>
    </div>
  );
}

