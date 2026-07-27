import React, { useState } from "react";
import { Film, Brain, BarChart3, Ticket, ArrowRight, Star } from "lucide-react";

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  // 3D Tilt Card State
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    // Calculate normalized cursor position relative to card center (-1 to 1)
    const mouseX = (e.clientX - rect.left - width / 2) / (width / 2);
    const mouseY = (e.clientY - rect.top - height / 2) / (height / 2);
    
    // Scale rotation angles (e.g. max 15 degrees)
    setCoords({ x: mouseX * 12, y: -mouseY * 12 });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCoords({ x: 0, y: 0 });
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col justify-between px-6 py-8 relative">
      {/* Top Header */}
      <header className="max-w-7xl w-full mx-auto flex justify-between items-center z-10">
        <div className="flex items-center gap-2.5">
          <Film className="w-5 h-5 text-zinc-400 stroke-[1.5]" />
          <span className="font-display font-semibold tracking-[0.2em] text-sm text-zinc-100">SENTIX</span>
        </div>
        <button
          onClick={onStart}
          id="btn-login-header"
          className="font-mono text-xs text-zinc-400 hover:text-white transition-colors duration-200 border border-zinc-800 hover:border-zinc-700 rounded-full px-5 py-2 glass-panel"
        >
          Access Suite
        </button>
      </header>

      {/* Main Hero Grid */}
      <main className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center my-auto py-12">
        {/* Left copy column */}
        <div className="lg:col-span-7 space-y-8 text-left">
          <div className="inline-flex items-center gap-2 border border-zinc-800 rounded-full px-4.5 py-1.5 glass-panel">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse"></span>
            <span className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
              NLP Natural Language Processing Model Enabled
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-white leading-[1.1]">
              Deconstruct the <br />
              <span className="font-normal font-sans italic text-zinc-400">Emotional DNA</span> <br />
              of cinema.
            </h1>
            <p className="text-zinc-400 font-sans text-sm sm:text-base max-w-xl leading-relaxed">
              SENTIX translates subjective film criticism into actionable sentiment diagnostics. 
              Powered by advanced Gemini NLP architectures, we quantify the subtle textures of prose, dialogue analysis, and aspect metrics.
            </p>
          </div>

          {/* Feature Badges */}
          <div className="grid grid-cols-2 gap-4 max-w-lg pt-4">
            <div className="flex gap-3 items-start">
              <Brain className="w-5 h-5 text-zinc-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-display font-medium text-xs text-zinc-200 tracking-wide uppercase">AI Sentiment Extraction</h4>
                <p className="text-[11px] text-zinc-500 font-sans mt-0.5">Captures micro-emotional layers in reviews.</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <BarChart3 className="w-5 h-5 text-zinc-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-display font-medium text-xs text-zinc-200 tracking-wide uppercase">Aspect-By-Aspect Scores</h4>
                <p className="text-[11px] text-zinc-500 font-sans mt-0.5">Separate insights for script, score, acting.</p>
              </div>
            </div>
          </div>

          {/* Launch Action */}
          <div className="pt-6">
            <button
              onClick={onStart}
              id="btn-launch-hero"
              className="group inline-flex items-center gap-3 bg-white hover:bg-zinc-200 text-zinc-950 font-display font-medium text-xs tracking-wider uppercase rounded-full px-8 py-4 transition-all duration-300 shadow-xl shadow-white/5 hover:translate-y-[-2px]"
            >
              Start Sentiment Diagnostics
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Right side: 3D interactive Ticket Mockup */}
        <div className="lg:col-span-5 flex justify-center perspective-container">
          <div
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={handleMouseLeave}
            onClick={onStart}
            className="w-full max-w-[360px] aspect-[5/8] cursor-pointer relative preserve-3d transition-all duration-300 ease-out"
            style={{
              transform: isHovered
                ? `rotateY(${coords.x}deg) rotateX(${coords.y}deg) scale(1.03)`
                : `rotateY(0deg) rotateX(0deg) scale(1)`,
            }}
          >
            {/* The Cinematic Pass Ticket Layout */}
            <div className="absolute inset-0 rounded-2xl glass-panel border border-zinc-800 flex flex-col justify-between p-6 overflow-hidden shadow-2xl shadow-black/80">
              {/* Highlight Overlay */}
              <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.01] via-transparent to-white/[0.05] pointer-events-none rounded-2xl"></div>

              {/* Ticket Jagged top header */}
              <div className="flex justify-between items-start border-b border-zinc-800/80 pb-4">
                <div>
                  <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">PASS NO. 4245-NLP</span>
                  <h3 className="font-display font-semibold text-sm tracking-widest text-white uppercase mt-1">SENTIX SENTIMENT PASS</h3>
                </div>
                <Ticket className="w-5 h-5 text-zinc-500 stroke-[1.5]" />
              </div>

              {/* Main Ticket Movie Poster & Meta */}
              <div className="my-auto space-y-5">
                <div className="h-44 rounded-lg bg-zinc-900 overflow-hidden relative border border-zinc-800 shimmer">
                  <img
                    src="https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&q=80&w=600"
                    alt="Oppenheimer Cinema"
                    className="w-full h-full object-cover grayscale opacity-40 hover:grayscale-0 hover:opacity-70 transition-all duration-500"
                  />
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                    <div>
                      <span className="font-mono text-[9px] text-zinc-400">ANALYZED SPECIMEN</span>
                      <h4 className="font-display font-medium text-xs text-white uppercase mt-0.5">OPPENHEIMER (2023)</h4>
                    </div>
                    <div className="flex items-center gap-1 bg-zinc-950/80 border border-zinc-800 px-2 py-0.5 rounded text-[9px] font-mono text-zinc-300">
                      <Star className="w-2.5 h-2.5 text-zinc-400 fill-zinc-400" />
                      92/100
                    </div>
                  </div>
                </div>

                {/* Simulated Analysis result summary */}
                <div className="space-y-2 text-left">
                  <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-wider block">NLP SUMMARY CONSENSUS</span>
                  <p className="font-sans text-zinc-300 text-xs italic leading-relaxed">
                    "An absolute masterclass in tension and scientific tragedy. Flawless IMAX cinematography and a career-defining performance that feels monumental."
                  </p>
                </div>
              </div>

              {/* Bottom ticket barcode & stamps */}
              <div className="border-t border-zinc-800/80 pt-4 flex justify-between items-center">
                <div className="space-y-1">
                  <span className="font-mono text-[8px] tracking-widest text-zinc-500 uppercase block">CLUSTERING</span>
                  <div className="flex gap-1.5">
                    <span className="bg-zinc-900 border border-zinc-800 rounded px-2 py-0.5 text-[8px] font-mono text-zinc-400">AWESOME SCORE</span>
                    <span className="bg-zinc-900 border border-zinc-800 rounded px-2 py-0.5 text-[8px] font-mono text-zinc-400">TENSION</span>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  {/* Barcode representation */}
                  <div className="h-6 w-24 bg-white/10 relative overflow-hidden flex items-center justify-between px-1 opacity-60">
                    <div className="w-[1px] h-full bg-white"></div>
                    <div className="w-[3px] h-full bg-white"></div>
                    <div className="w-[1px] h-full bg-white"></div>
                    <div className="w-[1px] h-full bg-white"></div>
                    <div className="w-[2px] h-full bg-white"></div>
                    <div className="w-[4px] h-full bg-white"></div>
                    <div className="w-[1px] h-full bg-white"></div>
                    <div className="w-[3px] h-full bg-white"></div>
                    <div className="w-[1px] h-full bg-white"></div>
                    <div className="w-[2px] h-full bg-white"></div>
                    <div className="w-[1px] h-full bg-white"></div>
                  </div>
                  <span className="font-mono text-[7px] text-zinc-600 mt-1">SENTIX-SECURE-ID</span>
                </div>
              </div>
            </div>

            {/* Back reflection card highlights */}
            <div className="absolute inset-0 -z-10 rounded-2xl bg-zinc-500/5 blur-xl group-hover:bg-zinc-400/10 transition-all duration-300"></div>
          </div>
        </div>
      </main>

      {/* Footer / Copyright info */}
      <footer className="max-w-7xl w-full mx-auto flex flex-col sm:flex-row justify-between items-center border-t border-zinc-900 pt-6 gap-4 z-10">
        <span className="font-mono text-[10px] text-zinc-600">
          SENTIX NLP PLATFORM © {new Date().getFullYear()}
        </span>
        <div className="flex gap-6">
          <span className="font-mono text-[10px] text-zinc-500 hover:text-zinc-400 cursor-pointer">TERMS</span>
          <span className="font-mono text-[10px] text-zinc-500 hover:text-zinc-400 cursor-pointer">SANDBOX CLUSTERS</span>
          <span className="font-mono text-[10px] text-zinc-500 hover:text-zinc-400 cursor-pointer">GEMINI FLASH-3.5</span>
        </div>
      </footer>
    </div>
  );
}
