import React, { useState } from "react";
import { SentimentResult } from "../types";
import { Award, Share2, Printer, Star, Heart, Calendar, HelpCircle } from "lucide-react";

interface SentimentTicketProps {
  movieTitle: string;
  reviewText: string;
  result: SentimentResult;
  timestamp: string;
}

export default function SentimentTicket({ movieTitle, reviewText, result, timestamp }: SentimentTicketProps) {
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    // Normalized coords (-1 to 1)
    const mouseX = (e.clientX - rect.left - width / 2) / (width / 2);
    const mouseY = (e.clientY - rect.top - height / 2) / (height / 2);
    
    setCoords({ x: mouseX * 8, y: -mouseY * 8 });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCoords({ x: 0, y: 0 });
  };

  const handleShare = () => {
    const textToCopy = `[Sentix NLP Pass] ${movieTitle.toUpperCase()} Verdict: ${result.verdict} (Score: ${result.score}/100) - "${result.summary}"`;
    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  // Determine sentiment color coding (minimal grayscale accent)
  const getSentimentStyles = (type: string) => {
    switch (type.toLowerCase()) {
      case "positive":
        return { text: "text-zinc-100", bg: "bg-zinc-800/80 border-zinc-700", glow: "shadow-white/5" };
      case "negative":
        return { text: "text-zinc-400", bg: "bg-zinc-950 border-zinc-900", glow: "shadow-black/20" };
      case "mixed":
        return { text: "text-zinc-300", bg: "bg-zinc-900 border-zinc-800", glow: "shadow-zinc-500/5" };
      default:
        return { text: "text-zinc-300", bg: "bg-zinc-900 border-zinc-800", glow: "shadow-transparent" };
    }
  };

  const themeStyle = getSentimentStyles(result.sentiment);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      
      {/* 3D Ticket Body Container */}
      <div className="perspective-container">
        <div
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleMouseLeave}
          className="w-full relative preserve-3d transition-transform duration-300 ease-out flex flex-col md:flex-row rounded-2xl glass-panel border border-zinc-800 shadow-2xl overflow-hidden print:border-zinc-300 print:text-black print:bg-white"
          style={{
            transform: isHovered
              ? `rotateY(${coords.x}deg) rotateX(${coords.y}deg) scale(1.01)`
              : `rotateY(0deg) rotateX(0deg) scale(1)`,
          }}
        >
          {/* Subtle reflection overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.01] via-transparent to-white/[0.04] pointer-events-none rounded-2xl"></div>

          {/* LEFT PANEL: Movie & Main NLP Metrics */}
          <div className="flex-1 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-zinc-800/80 relative print:border-zinc-300">
            
            {/* Ticket Cut-outs Notch (Middle horizontal sides) */}
            <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-8 h-8 rounded-full bg-brand-gray-950 border border-zinc-800 z-20 print:hidden"></div>

            {/* Header ticket metadata */}
            <div className="flex justify-between items-start pb-4 border-b border-zinc-800/40 print:border-zinc-300">
              <div className="space-y-1">
                <span className="font-mono text-[9px] tracking-widest text-zinc-500 uppercase block">SENTIX SECURE PORTAL</span>
                <h3 className="font-display font-semibold text-sm text-white uppercase tracking-[0.15em] print:text-black">
                  SENTIMENT TICKET
                </h3>
              </div>
              <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded text-[10px] font-mono text-zinc-300 print:bg-zinc-100">
                <Calendar className="w-3 h-3 text-zinc-500" />
                {new Date(timestamp).toLocaleDateString()}
              </div>
            </div>

            {/* Movie Info Section */}
            <div className="py-6 space-y-4">
              <div className="space-y-1.5 text-left">
                <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest">SPECIMEN ANALYZED</span>
                <h2 className="font-display text-2xl font-light text-white uppercase tracking-tight print:text-black leading-tight">
                  {movieTitle || "Untitled Cinema Specimen"}
                </h2>
              </div>

              {/* Aggregated Score Badge (Framer Style Shaders layout) */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col items-center justify-center relative shadow-inner print:bg-zinc-100">
                  <span className="font-display text-2xl font-semibold text-white tracking-tighter print:text-black">
                    {result.score}
                  </span>
                  <span className="font-mono text-[8px] text-zinc-500 uppercase">SCORE</span>
                </div>

                <div className="text-left space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase text-zinc-400">CLASSIFICATION:</span>
                    <span className="font-mono text-xs text-white uppercase font-bold tracking-wider print:text-black">
                      {result.sentiment}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase text-zinc-400">VERDICT:</span>
                    <span className="font-mono text-xs text-zinc-300 italic print:text-zinc-600">
                      {result.verdict}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tags list */}
              <div className="flex flex-wrap gap-2 pt-2">
                {result.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="bg-zinc-900/60 border border-zinc-800 text-zinc-300 rounded px-2.5 py-1 text-[9px] font-mono tracking-wide print:bg-zinc-100 print:text-black"
                  >
                    #{tag.toUpperCase()}
                  </span>
                ))}
              </div>
            </div>

            {/* Review text snippet (truncated beautifully) */}
            <div className="border-t border-zinc-800/40 pt-4 text-left print:border-zinc-300">
              <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest block mb-1">RAW CRITIQUE EXTRACT</span>
              <p className="font-sans text-zinc-400 text-[11px] leading-relaxed italic line-clamp-3">
                "{reviewText}"
              </p>
            </div>
          </div>

          {/* RIGHT PANEL: Aspect breakdown & detailed NLP diagnostics */}
          <div className="w-full md:w-[260px] p-6 flex flex-col justify-between bg-zinc-950/40 relative print:bg-white print:w-full">
            
            {/* Ticket Cut-outs Notch (Left horizontal side) */}
            <div className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-brand-gray-950 border border-zinc-800 z-20 print:hidden"></div>

            {/* Title */}
            <div className="pb-4 border-b border-zinc-800/40 flex justify-between items-center print:border-zinc-300">
              <span className="font-mono text-[9px] tracking-widest text-zinc-500 uppercase block">CRITICAL MATRIX</span>
              <Award className="w-4 h-4 text-zinc-500 stroke-[1.5]" />
            </div>

            {/* Aspect Metrics Matrix */}
            <div className="py-5 space-y-4 text-left">
              {[
                { name: "Acting", metric: result.aspects.acting },
                { name: "Direction", metric: result.aspects.direction },
                { name: "Cinematography", metric: result.aspects.cinematography },
                { name: "Screenplay", metric: result.aspects.screenplay },
                { name: "Soundtrack", metric: result.aspects.soundtrack },
              ].map((aspect, idx) => (
                <div key={idx} className="space-y-1 group/item">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[10px] text-zinc-300 font-medium group-hover/item:text-white transition-colors">
                      {aspect.name}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-400 font-semibold">
                      {aspect.metric.score}/100
                    </span>
                  </div>
                  
                  {/* Aspect bar tracker */}
                  <div className="h-1.5 bg-zinc-900 border border-zinc-800/50 rounded-full overflow-hidden print:bg-zinc-100">
                    <div
                      className="h-full bg-white transition-all duration-1000 ease-out opacity-80"
                      style={{ width: `${aspect.metric.score}%` }}
                    ></div>
                  </div>

                  {/* Micro Feedback */}
                  <p className="text-[9px] text-zinc-500 leading-tight font-sans mt-0.5 line-clamp-1">
                    {aspect.metric.feedback}
                  </p>
                </div>
              ))}
            </div>

            {/* Barcode & Printable Metadata */}
            <div className="border-t border-zinc-800/40 pt-4 flex flex-col items-center space-y-2 print:border-zinc-300">
              <div className="w-full h-8 bg-white/5 relative overflow-hidden flex items-center justify-between px-1 opacity-50 print:bg-zinc-100">
                <div className="w-[1px] h-full bg-white"></div>
                <div className="w-[3px] h-full bg-white"></div>
                <div className="w-[1px] h-full bg-white"></div>
                <div className="w-[2px] h-full bg-white"></div>
                <div className="w-[4px] h-full bg-white"></div>
                <div className="w-[1px] h-full bg-white"></div>
                <div className="w-[3px] h-full bg-white"></div>
                <div className="w-[1px] h-full bg-white"></div>
                <div className="w-[2px] h-full bg-white"></div>
                <div className="w-[1px] h-full bg-white"></div>
                <div className="w-[3px] h-full bg-white"></div>
                <div className="w-[1px] h-full bg-white"></div>
              </div>
              <div className="flex justify-between w-full items-center">
                <span className="font-mono text-[7px] text-zinc-600">NLP DIAGNOSTIC PASS</span>
                <span className="font-mono text-[7px] text-zinc-600">CONFIDENCE: {result.confidence}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TICKET SUMMARY STATEMENT BOX */}
      <div className="bg-zinc-950/40 border border-zinc-800 rounded-xl p-5 text-left relative overflow-hidden">
        <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block mb-2">NLP TONE CONSENSUS VERDICT</span>
        <p className="font-sans text-sm text-zinc-200 leading-relaxed italic">
          "{result.summary}"
        </p>
      </div>

      {/* ACTIONS ROW (Print, copy link) */}
      <div className="flex justify-end gap-3 print:hidden">
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-lg border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/40 text-xs font-mono text-zinc-400 hover:text-white transition-all"
        >
          <Share2 className="w-3.5 h-3.5" />
          {isCopied ? "Verdict Copied!" : "Share Report"}
        </button>

        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-lg border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/40 text-xs font-mono text-zinc-400 hover:text-white transition-all"
        >
          <Printer className="w-3.5 h-3.5" />
          Print Pass
        </button>
      </div>
    </div>
  );
}
