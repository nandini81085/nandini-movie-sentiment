import React, { useState } from "react";
import { User } from "../types";
import { Film, LogIn, Sparkles, UserCheck, Shield } from "lucide-react";

interface LoginPageProps {
  onLogin: (user: User) => void;
  onBack: () => void;
}

const AVATARS = [
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80",
];

export default function LoginPage({ onLogin, onBack }: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username || username.trim().length < 3) {
      setError("Username must be at least 3 characters long.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      onLogin({
        username: username.trim(),
        email: email.trim(),
        avatarUrl: selectedAvatar,
      });
      setIsLoading(false);
    }, 1200); // Sleek transition simulated delay
  };

  const handleGuestMode = () => {
    setIsLoading(true);
    setTimeout(() => {
      onLogin({
        username: "Guest Critic",
        email: "guest@sentix.nlp",
        avatarUrl: AVATARS[2],
      });
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen text-slate-100 flex items-center justify-center px-4 relative">
      {/* Container */}
      <div className="w-full max-w-md space-y-8 z-10">
        
        {/* Header Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-zinc-800 glass-panel shadow-inner mb-2 cursor-pointer" onClick={onBack}>
            <Film className="w-5 h-5 text-zinc-300 stroke-[1.5]" />
          </div>
          <h2 className="font-display text-2xl font-light tracking-[0.15em] text-white uppercase">
            SECURE ACCESS
          </h2>
          <p className="font-sans text-xs text-zinc-500 max-w-xs mx-auto">
            Authorize your profile to start cinematic sentiment analysis & print saved passes.
          </p>
        </div>

        {/* glass Card */}
        <div className="glass-panel border border-zinc-800 rounded-2xl p-8 shadow-2xl shadow-black/60 relative overflow-hidden">
          
          {/* Subtle line decoration */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-zinc-700/50 to-transparent"></div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Error Prompt */}
            {error && (
              <div className="bg-red-950/20 border border-red-900/40 text-red-400 p-3 rounded-lg text-xs font-mono text-left">
                [AUTH_ERROR]: {error}
              </div>
            )}

            {/* Username Input */}
            <div className="space-y-1.5 text-left">
              <label className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                Username / Alias
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. CinephileJohn"
                className="w-full bg-zinc-950/80 border border-zinc-800 rounded-lg px-4 py-3 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-zinc-500 focus:border-zinc-500 transition-all text-white placeholder-zinc-700"
                disabled={isLoading}
              />
            </div>

            {/* Email Input */}
            <div className="space-y-1.5 text-left">
              <label className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. john@cinema.com"
                className="w-full bg-zinc-950/80 border border-zinc-800 rounded-lg px-4 py-3 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-zinc-500 focus:border-zinc-500 transition-all text-white placeholder-zinc-700"
                disabled={isLoading}
              />
            </div>

            {/* Avatar Selector */}
            <div className="space-y-2 text-left">
              <label className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase block">
                Select Profile Vector
              </label>
              <div className="flex gap-4.5 justify-start">
                {AVATARS.map((url, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedAvatar(url)}
                    className={`w-11 h-11 rounded-full overflow-hidden border transition-all duration-300 relative ${
                      selectedAvatar === url
                        ? "border-white ring-2 ring-zinc-800 scale-105"
                        : "border-zinc-800 hover:border-zinc-600 scale-95"
                    }`}
                    disabled={isLoading}
                  >
                    <img src={url} alt={`Avatar option ${index + 1}`} className="w-full h-full object-cover grayscale" />
                    {selectedAvatar === url && (
                      <div className="absolute inset-0 bg-white/5 flex items-center justify-center"></div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-3 pt-2">
              <button
                type="submit"
                id="btn-login-submit"
                className="w-full inline-flex items-center justify-center gap-2.5 bg-white hover:bg-zinc-200 text-zinc-950 font-display font-medium text-xs tracking-wider uppercase rounded-lg py-3.5 transition-all duration-200 relative overflow-hidden"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></span>
                    Authenticating Node...
                  </span>
                ) : (
                  <>
                    <LogIn className="w-3.5 h-3.5" />
                    Initialize Portal
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleGuestMode}
                id="btn-login-guest"
                className="w-full inline-flex items-center justify-center gap-2 border border-zinc-800 hover:border-zinc-700 bg-zinc-950/20 hover:bg-zinc-950/50 text-zinc-300 font-mono text-xs rounded-lg py-3.5 transition-all duration-200"
                disabled={isLoading}
              >
                <UserCheck className="w-3.5 h-3.5 text-zinc-500" />
                Bypass Security (Guest Critc)
              </button>
            </div>
          </form>

          {/* Secure disclaimer */}
          <div className="flex items-center justify-center gap-1.5 mt-6 pt-5 border-t border-zinc-900 text-[10px] font-mono text-zinc-600">
            <Shield className="w-3 h-3 stroke-[1.5]" />
            Local Sandbox Protection Activated
          </div>
        </div>

        {/* Back navigation */}
        <div className="text-center">
          <button
            type="button"
            onClick={onBack}
            className="font-mono text-[10px] text-zinc-500 hover:text-zinc-300 uppercase tracking-widest transition-colors"
          >
            ← Return to Landing Page
          </button>
        </div>
      </div>
    </div>
  );
}
