import React from "react";

export default function ShaderBackground() {
  return (
    <div id="shader-background" className="fixed inset-0 -z-50 overflow-hidden bg-brand-gray-950">
      {/* Noise Grain Overlays */}
      <div className="absolute inset-0 opacity-[0.02] mix-blend-overlay pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>

      {/* Grid Pattern (motionsites.com style) */}
      <div className="absolute inset-0 satin-grid opacity-60 pointer-events-none"></div>

      {/* Lucid Dreaming Shaders (Monochrome Glowing Orbs) */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-zinc-800/20 blur-[120px] mix-blend-screen pointer-events-none animate-glow-1"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[600px] h-[600px] rounded-full bg-zinc-900/40 blur-[160px] mix-blend-screen pointer-events-none animate-glow-2"></div>

      {/* Center Subtle Grid Vignette */}
      <div className="absolute inset-0 bg-radial-vignette pointer-events-none bg-[radial-gradient(circle_at_center,transparent_20%,#020617_85%)]"></div>
    </div>
  );
}
