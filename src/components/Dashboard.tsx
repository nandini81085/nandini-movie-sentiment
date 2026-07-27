import React, { useState, useEffect } from "react";
import { User, SentimentResult, SavedAnalysis, BulkAnalysisResult, TasteProfile } from "../types";
import { MOVIE_PRESETS, DEMO_BULK_REVIEWS } from "../data";
import SentimentTicket from "./SentimentTicket";
import { 
  Film, Sparkles, LogOut, FileText, BarChart3, Database, 
  Trash2, Send, Play, RefreshCw, AlertCircle, Info, Heart, Star, Check,
  TrendingUp, Compass, BrainCircuit, Activity
} from "lucide-react";

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

const TICKER_STEPS = [
  "Initializing lexical parser...",
  "Tokenizing critical prose semantics...",
  "Injecting embedding matrix variables...",
  "Decoding syntactic sentence clusters...",
  "Evaluating cinematic aspect parameters...",
  "Assembling final sentiment diagnostics pass..."
];

export default function Dashboard({ user, onLogout }: DashboardProps) {
  // Navigation
  const [activeTab, setActiveTab] = useState<"single" | "bulk" | "ledger">("single");

  // Single Specimen State
  const [movieTitle, setMovieTitle] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [tickerIndex, setTickerIndex] = useState(0);
  const [singleResult, setSingleResult] = useState<SentimentResult | null>(null);
  const [singleError, setSingleError] = useState("");

  // Bulk State
  const [bulkMovieTitle, setBulkMovieTitle] = useState("Oppenheimer (Aggregate)");
  const [bulkReviewsRaw, setBulkReviewsRaw] = useState("");
  const [isBulkAnalyzing, setIsBulkAnalyzing] = useState(false);
  const [bulkResult, setBulkResult] = useState<BulkAnalysisResult | null>(null);
  const [bulkError, setBulkError] = useState("");

  // Ledger History
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>([]);
  const [selectedLedgerItem, setSelectedLedgerItem] = useState<SavedAnalysis | null>(null);

  // Taste Profile State
  const [tasteProfile, setTasteProfile] = useState<TasteProfile | null>(null);
  const [isCompilingTaste, setIsCompilingTaste] = useState(false);
  const [tasteError, setTasteError] = useState("");
  const [hoveredPoint, setHoveredPoint] = useState<SavedAnalysis | null>(null);

  // Load Saved History and cached Taste Profile on mount
  useEffect(() => {
    const raw = localStorage.getItem("sentix_ledger");
    if (raw) {
      try {
        setSavedAnalyses(JSON.parse(raw));
      } catch (e) {
        console.error("Failed to load history:", e);
      }
    }

    const cachedTaste = localStorage.getItem("sentix_taste_profile");
    if (cachedTaste) {
      try {
        setTasteProfile(JSON.parse(cachedTaste));
      } catch (e) {
        console.error("Failed to load cached taste profile:", e);
      }
    }
  }, []);

  // Loading Ticker loop
  useEffect(() => {
    let interval: any;
    if (isAnalyzing || isBulkAnalyzing) {
      setTickerIndex(0);
      interval = setInterval(() => {
        setTickerIndex((prev) => (prev + 1) % TICKER_STEPS.length);
      }, 700);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing, isBulkAnalyzing]);

  // Handle Preset select
  const handleSelectPreset = (presetIdx: number) => {
    const preset = MOVIE_PRESETS[presetIdx];
    setMovieTitle(preset.title);
    setReviewText(preset.presetReview);
    setSingleError("");
  };

  // Run Single Sentiment Analysis
  const handleAnalyzeSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim() || reviewText.trim().length < 5) {
      setSingleError("Please write a movie review of at least 5 characters to analyze.");
      return;
    }

    setIsAnalyzing(true);
    setSingleError("");
    setSingleResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          review: reviewText,
          movieTitle: movieTitle.trim() || "Unspecified Cinema"
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "NLP analysis failed.");
      }

      setSingleResult(data);

      // Save to local ledger history automatically
      const newSaved: SavedAnalysis = {
        id: `ticket_${Date.now()}`,
        movieTitle: movieTitle.trim() || "Unspecified Cinema",
        reviewText,
        timestamp: new Date().toISOString(),
        result: data
      };

      const updatedHistory = [newSaved, ...savedAnalyses];
      setSavedAnalyses(updatedHistory);
      localStorage.setItem("sentix_ledger", JSON.stringify(updatedHistory));

    } catch (err: any) {
      console.error(err);
      setSingleError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Quick preset loading for bulk reviews
  const handleLoadDemoBulk = (category: "positive" | "mixed" | "negative") => {
    const reviews = DEMO_BULK_REVIEWS[category];
    setBulkReviewsRaw(reviews.join("\n\n"));
    setBulkError("");
  };

  // Run Bulk Analysis
  const handleAnalyzeBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedReviews = bulkReviewsRaw
      .split("\n\n")
      .map(r => r.trim())
      .filter(r => r.length > 5);

    if (parsedReviews.length === 0) {
      setBulkError("Please provide at least 1 review of at least 5 characters. Separate multiple reviews with double blank lines.");
      return;
    }

    setIsBulkAnalyzing(true);
    setBulkError("");
    setBulkResult(null);

    try {
      const response = await fetch("/api/analyze-bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviews: parsedReviews,
          movieTitle: bulkMovieTitle.trim() || "Bulk Specimen"
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "NLP batch compilation failed.");
      }

      setBulkResult(data);
    } catch (err: any) {
      console.error(err);
      setBulkError(err.message || "An unexpected error occurred during batch evaluation.");
    } finally {
      setIsBulkAnalyzing(false);
    }
  };

  // Delete saved ticket from history
  const handleDeleteSaved = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = savedAnalyses.filter(item => item.id !== id);
    setSavedAnalyses(filtered);
    localStorage.setItem("sentix_ledger", JSON.stringify(filtered));
    if (selectedLedgerItem?.id === id) {
      setSelectedLedgerItem(null);
    }
  };

  // Clear entire history ledger
  const handleClearLedger = () => {
    if (confirm("Are you sure you want to clear your local sentiment diagnostics history? This cannot be undone.")) {
      setSavedAnalyses([]);
      setTasteProfile(null);
      localStorage.removeItem("sentix_ledger");
      localStorage.removeItem("sentix_taste_profile");
      setSelectedLedgerItem(null);
    }
  };

  // Compile Film Taste Profile using Gemini API
  const handleCompileTasteProfile = async () => {
    if (savedAnalyses.length === 0) return;
    setIsCompilingTaste(true);
    setTasteError("");
    try {
      const response = await fetch("/api/taste-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: savedAnalyses })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to compile cinematic profile.");
      }
      setTasteProfile(data);
      localStorage.setItem("sentix_taste_profile", JSON.stringify(data));
    } catch (err: any) {
      console.error(err);
      setTasteError(err.message || "An unexpected error occurred compiling taste profile.");
    } finally {
      setIsCompilingTaste(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-200 flex flex-col relative pb-16">
      
      {/* Sleek App Navigation Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-30 px-6 py-4">
        <div className="max-w-7xl w-full mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <Film className="w-4 h-4 text-zinc-400 stroke-[1.5]" />
            <span className="font-display font-semibold tracking-[0.25em] text-xs text-zinc-100 uppercase">SENTIX</span>
            <span className="bg-zinc-900 border border-zinc-800 text-zinc-500 rounded px-1.5 py-0.5 text-[8px] font-mono tracking-widest uppercase">
              NLP LABS
            </span>
          </div>

          {/* Tab Selection */}
          <nav className="flex gap-1.5 bg-zinc-900/50 p-1 rounded-lg border border-zinc-800">
            {[
              { id: "single", label: "Single Critique", icon: FileText },
              { id: "bulk", label: "Batch Aggregator", icon: BarChart3 },
              { id: "ledger", label: "Ticket Pass Ledger", icon: Database },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setSelectedLedgerItem(null);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-[11px] font-mono uppercase tracking-wider transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-white text-zinc-950 font-medium shadow-md shadow-black/10"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* User Profile / Logout */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 text-left">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-800 grayscale">
                <img src={user.avatarUrl} alt={user.username} className="w-full h-full object-cover" />
              </div>
              <div className="hidden sm:block">
                <span className="font-display font-semibold text-xs text-white block">{user.username}</span>
                <span className="font-mono text-[8px] text-zinc-500 uppercase">{user.email}</span>
              </div>
            </div>
            
            <button
              onClick={onLogout}
              id="btn-logout"
              className="inline-flex items-center justify-center p-2 rounded-lg border border-zinc-800 hover:border-zinc-700 bg-zinc-950/20 text-zinc-400 hover:text-white transition-colors"
              title="Logout Profile"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container workspace */}
      <main className="max-w-6xl w-full mx-auto px-6 mt-10 flex-grow">
        
        {/* TAB 1: SINGLE SPECIMEN NLP ANALYZER */}
        {activeTab === "single" && (
          <div className="space-y-10 text-left">
            {!singleResult ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                
                {/* Specimen configuration input panel */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="space-y-1.5">
                    <h2 className="font-display text-2xl font-light text-white uppercase tracking-tight">
                      NLP Specimen Scanner
                    </h2>
                    <p className="font-sans text-xs text-zinc-500">
                      Submit any movie review critique. Our model parses linguistic mood patterns, aspect evaluations, and emotional metadata.
                    </p>
                  </div>

                  {singleError && (
                    <div className="bg-red-950/20 border border-red-900/40 text-red-400 p-4 rounded-xl text-xs font-mono flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                      <div>
                        <span className="font-bold uppercase">[NLP_SCAN_FAIL]:</span> {singleError}
                      </div>
                    </div>
                  )}

                  {/* Preset Movies quick selector */}
                  <div className="space-y-2">
                    <span className="font-mono text-[9px] tracking-widest text-zinc-500 uppercase block">
                      CHOOSE A PRECONFIGURED CINEMA SPECIMEN
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {MOVIE_PRESETS.map((movie, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectPreset(idx)}
                          className="group border border-zinc-800 hover:border-zinc-700 rounded-lg p-2.5 text-left bg-zinc-950/40 hover:bg-zinc-950/80 transition-all flex flex-col gap-1 relative overflow-hidden"
                        >
                          <span className="font-display font-medium text-xs text-zinc-200 uppercase truncate">
                            {movie.title}
                          </span>
                          <span className="font-mono text-[9px] text-zinc-600">
                            {movie.year} • {movie.director.split(" ").pop()}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleAnalyzeSingle} className="space-y-5">
                    {/* Movie Title field */}
                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                        Specimen Film Title
                      </label>
                      <input
                        type="text"
                        value={movieTitle}
                        onChange={(e) => setMovieTitle(e.target.value)}
                        placeholder="e.g. Dune: Part Two (Optional)"
                        className="w-full bg-zinc-950/80 border border-zinc-800 rounded-lg px-4 py-3 text-xs font-sans focus:outline-none focus:ring-1 focus:ring-zinc-600 text-white placeholder-zinc-800"
                      />
                    </div>

                    {/* Review Text Area */}
                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                        Specimen Prose Critique
                      </label>
                      <textarea
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Type or paste your complete movie review here (minimum 5 characters)..."
                        className="w-full h-56 bg-zinc-950/80 border border-zinc-800 rounded-lg p-4 text-xs font-sans focus:outline-none focus:ring-1 focus:ring-zinc-600 text-white placeholder-zinc-800 leading-relaxed resize-none"
                      />
                    </div>

                    {/* Analyze Action */}
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5 text-zinc-600 font-mono text-[10px]">
                        <Info className="w-3.5 h-3.5" />
                        Powered by Gemini-3.5-Flash NLP parser
                      </div>
                      
                      <button
                        type="submit"
                        id="btn-analyze-single"
                        disabled={isAnalyzing}
                        className="inline-flex items-center gap-2.5 bg-white hover:bg-zinc-200 text-zinc-950 font-display font-medium text-xs tracking-wider uppercase rounded-lg px-6 py-3.5 transition-all"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Deconstruct Prose
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right educational helper column */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="glass-panel border border-zinc-800 rounded-2xl p-6 space-y-5 text-left">
                    <span className="font-mono text-[10px] tracking-widest text-zinc-500 uppercase block">
                      HOW IT WORKS
                    </span>
                    <h3 className="font-display font-light text-white text-base">
                      Linguistic Core Evaluation
                    </h3>
                    <p className="font-sans text-xs text-zinc-400 leading-relaxed">
                      Linguistic sentiment parsing evaluates syntax tone metrics to differentiate between objective criticism and emotional praise. The pipeline isolates semantic identifiers for movie aspects and returns highly detailed critiques.
                    </p>

                    <div className="border-t border-zinc-900 pt-5 space-y-3 font-sans text-xs">
                      <div className="flex gap-2.5 items-start">
                        <span className="w-5 h-5 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center font-mono text-[10px] text-zinc-400 shrink-0">1</span>
                        <p className="text-zinc-500"><strong className="text-zinc-300">Semantic Tokenization:</strong> Isolates key critique vocabulary.</p>
                      </div>
                      <div className="flex gap-2.5 items-start">
                        <span className="w-5 h-5 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center font-mono text-[10px] text-zinc-400 shrink-0">2</span>
                        <p className="text-zinc-500"><strong className="text-zinc-300">Emotional Intensity Clustering:</strong> Establishes levels of joy, disgust, or awe.</p>
                      </div>
                      <div className="flex gap-2.5 items-start">
                        <span className="w-5 h-5 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center font-mono text-[10px] text-zinc-400 shrink-0">3</span>
                        <p className="text-zinc-500"><strong className="text-zinc-300">Aspect Mapping:</strong> Translates phrases into score targets for direction, sound, and screenplays.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              // RESULT SCREEN
              <div className="space-y-8 animate-fade-in">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-5">
                  <div>
                    <span className="font-mono text-[10px] tracking-widest text-zinc-500 uppercase">DIAGNOSTIC COMPLETE</span>
                    <h2 className="font-display text-2xl font-light text-white uppercase tracking-tight">
                      NLP Sentiment pass printed
                    </h2>
                  </div>
                  <button
                    onClick={() => setSingleResult(null)}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white rounded-lg text-xs font-mono uppercase transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    New Diagnostics Specimen
                  </button>
                </div>

                {/* Sentiment Ticket printable Component */}
                <SentimentTicket
                  movieTitle={movieTitle}
                  reviewText={reviewText}
                  result={singleResult}
                  timestamp={new Date().toISOString()}
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 2: BATCH SENTIMENT ANALYTICS */}
        {activeTab === "bulk" && (
          <div className="space-y-10 text-left">
            {!bulkResult ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                
                {/* Bulk entry panel */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="space-y-1.5">
                    <h2 className="font-display text-2xl font-light text-white uppercase tracking-tight">
                      Batch Sentiment Aggregator
                    </h2>
                    <p className="font-sans text-xs text-zinc-500">
                      Paste a list of critiques to build thematic aggregations, consensus summaries, and critical sentiment distributions.
                    </p>
                  </div>

                  {bulkError && (
                    <div className="bg-red-950/20 border border-red-900/40 text-red-400 p-4 rounded-xl text-xs font-mono flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                      <div>
                        <span className="font-bold uppercase">[NLP_BATCH_FAIL]:</span> {bulkError}
                      </div>
                    </div>
                  )}

                  {/* Demo loads selector */}
                  <div className="space-y-2">
                    <span className="font-mono text-[9px] tracking-widest text-zinc-500 uppercase block">
                      QUICK DEMO LOAD
                    </span>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleLoadDemoBulk("positive")}
                        className="flex-1 border border-zinc-800 hover:border-zinc-700 bg-zinc-950/30 hover:bg-zinc-950/80 rounded-lg p-2.5 text-center font-mono text-[10px] uppercase text-zinc-400"
                      >
                        [+3 Positive Critiques]
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoadDemoBulk("mixed")}
                        className="flex-1 border border-zinc-800 hover:border-zinc-700 bg-zinc-950/30 hover:bg-zinc-950/80 rounded-lg p-2.5 text-center font-mono text-[10px] uppercase text-zinc-400"
                      >
                        [+/-3 Mixed Critiques]
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoadDemoBulk("negative")}
                        className="flex-1 border border-zinc-800 hover:border-zinc-700 bg-zinc-950/30 hover:bg-zinc-950/80 rounded-lg p-2.5 text-center font-mono text-[10px] uppercase text-zinc-400"
                      >
                        [-3 Negative Critiques]
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleAnalyzeBulk} className="space-y-5">
                    {/* Bulk Movie title */}
                    <div className="space-y-1.5">
                      <label className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                        Specimen Film / Cluster Name
                      </label>
                      <input
                        type="text"
                        value={bulkMovieTitle}
                        onChange={(e) => setBulkMovieTitle(e.target.value)}
                        placeholder="e.g. Christopher Nolan's Opus Catalog"
                        className="w-full bg-zinc-950/80 border border-zinc-800 rounded-lg px-4 py-3 text-xs font-sans focus:outline-none focus:ring-1 focus:ring-zinc-600 text-white placeholder-zinc-800"
                      />
                    </div>

                    {/* Bulk Reviews input */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-end">
                        <label className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                          Batch Critiques Source
                        </label>
                        <span className="font-mono text-[8px] text-zinc-600 uppercase">
                          SEPARATE MULTIPLE CRITIQUES WITH BLANK LINES
                        </span>
                      </div>
                      <textarea
                        value={bulkReviewsRaw}
                        onChange={(e) => setBulkReviewsRaw(e.target.value)}
                        placeholder="Review #1 here...&#10;&#10;Review #2 here...&#10;&#10;Review #3 here..."
                        className="w-full h-64 bg-zinc-950/80 border border-zinc-800 rounded-lg p-4 text-xs font-sans focus:outline-none focus:ring-1 focus:ring-zinc-600 text-white placeholder-zinc-800 leading-relaxed resize-none font-mono"
                      />
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[10px] text-zinc-600 inline-flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5" />
                        Analyzing aggregates up to 5 specimens
                      </span>

                      <button
                        type="submit"
                        id="btn-analyze-bulk"
                        disabled={isBulkAnalyzing}
                        className="inline-flex items-center gap-2.5 bg-white hover:bg-zinc-200 text-zinc-950 font-display font-medium text-xs tracking-wider uppercase rounded-lg px-6 py-3.5 transition-all"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Compile Aggregates
                      </button>
                    </div>
                  </form>
                </div>

                {/* Left explanation column */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="glass-panel border border-zinc-800 rounded-2xl p-6 space-y-5 text-left">
                    <span className="font-mono text-[10px] tracking-widest text-zinc-500 uppercase block">
                      BATCH NLP CORE FEATURES
                    </span>
                    <h3 className="font-display font-light text-white text-base">
                      Consensus Matrix Integration
                    </h3>
                    <p className="font-sans text-xs text-zinc-400 leading-relaxed">
                      By parsing multiple film critiques simultaneously, Sentix generates a thematic breakdown map of audience reactions. This helps spot polarizing releases where cinematography is universally acclaimed but screenplays trigger extreme disappointment.
                    </p>

                    <div className="border-t border-zinc-900 pt-5 space-y-4">
                      <div className="space-y-1">
                        <span className="font-mono text-[10px] text-zinc-300 font-medium">Polarization Mapping</span>
                        <p className="text-[11px] text-zinc-500 font-sans leading-relaxed">Identifies conflicts between acting and pacing ratings.</p>
                      </div>
                      <div className="space-y-1">
                        <span className="font-mono text-[10px] text-zinc-300 font-medium">Thematic Extraction Clouds</span>
                        <p className="text-[11px] text-zinc-500 font-sans leading-relaxed">Clusters frequent terms to outline core consensus concepts.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              // BULK RESULTS VIEW
              <div className="space-y-8 animate-fade-in">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-5">
                  <div>
                    <span className="font-mono text-[10px] tracking-widest text-zinc-500 uppercase">COMPILATION SUCCESSFUL</span>
                    <h2 className="font-display text-2xl font-light text-white uppercase tracking-tight">
                      Batch Consensus Analysis
                    </h2>
                  </div>
                  <button
                    onClick={() => setBulkResult(null)}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white rounded-lg text-xs font-mono uppercase transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset Aggregator
                  </button>
                </div>

                {/* Dashboard layout for aggregates */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  
                  {/* Left column: Score / Themes / Consensus */}
                  <div className="lg:col-span-5 space-y-6">
                    
                    {/* Score summary block */}
                    <div className="glass-panel border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between items-center text-center">
                      <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block mb-4">BATCH AVERAGE NLP SCORE</span>
                      <div className="w-32 h-32 rounded-full border border-zinc-800 bg-zinc-950 flex flex-col items-center justify-center relative shadow-2xl">
                        <span className="font-display text-4xl font-semibold text-white tracking-tighter">
                          {bulkResult.averageScore}
                        </span>
                        <span className="font-mono text-[8px] text-zinc-500 uppercase mt-0.5">SCORE LIMIT</span>
                      </div>
                      <span className="font-mono text-xs text-zinc-400 font-semibold tracking-wider uppercase mt-4">
                        {bulkResult.averageScore >= 75 ? "OVERWHELMINGLY POSITIVE CONSENSUS" : bulkResult.averageScore >= 50 ? "MIXED OR OBJECTIVE RECEPTION" : "CRITICAL SHOWER DISAPPOINTMENT"}
                      </span>
                    </div>

                    {/* Consensus Summary */}
                    <div className="glass-panel border border-zinc-800 rounded-2xl p-6 text-left">
                      <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block mb-3">CONSOLIDATED CRITICAL CONSENSUS</span>
                      <p className="font-sans text-sm text-zinc-300 italic leading-relaxed">
                        "{bulkResult.consensus}"
                      </p>
                    </div>

                    {/* Thematic keywords */}
                    <div className="glass-panel border border-zinc-800 rounded-2xl p-6 text-left">
                      <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block mb-3.5">CONCURRING CRITICAL THEMES</span>
                      <div className="flex flex-wrap gap-2">
                        {bulkResult.themes.map((theme, idx) => (
                          <span
                            key={idx}
                            className="bg-zinc-900 border border-zinc-800 text-zinc-300 rounded px-3 py-1 text-[10px] font-mono tracking-wide"
                          >
                            #{theme.toUpperCase()}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right column: Distribution SVG charts & Aspect metrics */}
                  <div className="lg:col-span-7 space-y-6">
                    
                    {/* Distribution Custom SVG chart */}
                    <div className="glass-panel border border-zinc-800 rounded-2xl p-6 text-left space-y-4">
                      <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">SENTIMENT PROSE DISTRIBUTION</span>
                      
                      {/* Simple visual bar stack */}
                      <div className="flex gap-4.5 justify-between items-center py-4">
                        {[
                          { label: "Positive", value: bulkResult.distribution.positive, color: "bg-white text-zinc-950 font-bold" },
                          { label: "Mixed", value: bulkResult.distribution.mixed, color: "bg-zinc-400 text-zinc-950" },
                          { label: "Neutral", value: bulkResult.distribution.neutral, color: "bg-zinc-700 text-zinc-300" },
                          { label: "Negative", value: bulkResult.distribution.negative, color: "bg-zinc-900 text-zinc-500" },
                        ].map((dist, idx) => {
                          const total = (bulkResult.distribution.positive + bulkResult.distribution.mixed + bulkResult.distribution.neutral + bulkResult.distribution.negative) || 1;
                          const percent = Math.round((dist.value / total) * 100);
                          return (
                            <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                              <span className="font-mono text-[10px] text-zinc-400">{dist.label}</span>
                              <div className="w-full h-24 bg-zinc-950 border border-zinc-800 rounded-lg overflow-hidden relative flex flex-col justify-end">
                                <div
                                  className={`w-full ${dist.color} transition-all duration-1000 ease-out`}
                                  style={{ height: `${percent}%` }}
                                ></div>
                              </div>
                              <span className="font-mono text-[11px] text-zinc-200 font-semibold">{dist.value} ({percent}%)</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Aspects benchmarks bar grid */}
                    <div className="glass-panel border border-zinc-800 rounded-2xl p-6 text-left space-y-4">
                      <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">ASPECT BATCH RATINGS MATRIX</span>
                      
                      <div className="space-y-4 pt-2">
                        {[
                          { name: "Acting Performance", score: bulkResult.aspects.acting },
                          { name: "Direction & Flow", score: bulkResult.aspects.direction },
                          { name: "Cinematography Scale", score: bulkResult.aspects.cinematography },
                          { name: "Screenplay/Dialog", score: bulkResult.aspects.screenplay },
                          { name: "Soundtrack/Score", score: bulkResult.aspects.soundtrack },
                        ].map((aspect, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between items-center text-xs font-mono">
                              <span className="text-zinc-400">{aspect.name}</span>
                              <span className="text-zinc-200 font-semibold">{aspect.score}/100</span>
                            </div>
                            <div className="h-2 bg-zinc-950 border border-zinc-900 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-white transition-all duration-1000 ease-out"
                                style={{ width: `${aspect.score}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DIAGNOSTIC PASS LEDGER (Saved Passes) */}
        {activeTab === "ledger" && (
          <div className="space-y-8 text-left">
            {!selectedLedgerItem ? (
              <div className="space-y-6">
                
                {/* Header title */}
                <div className="flex justify-between items-end border-b border-zinc-900 pb-5">
                  <div className="space-y-1">
                    <h2 className="font-display text-2xl font-light text-white uppercase tracking-tight">
                      Diagnostic Pass Ledger
                    </h2>
                    <p className="font-sans text-xs text-zinc-500">
                      Access all previous movie reviews sentiment diagnostics securely archived in local storage.
                    </p>
                  </div>

                  {savedAnalyses.length > 0 && (
                    <button
                      onClick={handleClearLedger}
                      className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-red-400 font-mono text-[10px] uppercase transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Purge Pass Ledger
                    </button>
                  )}
                </div>

                {/* Ledger ledger list layout */}
                {savedAnalyses.length === 0 ? (
                  <div className="border border-dashed border-zinc-800 rounded-2xl py-20 px-6 text-center space-y-4">
                    <Database className="w-10 h-10 text-zinc-700 mx-auto stroke-[1.5]" />
                    <div className="space-y-1">
                      <h4 className="font-display font-medium text-sm text-zinc-400 uppercase tracking-widest">
                        LEDGER LEDGER IS EMPTY
                      </h4>
                      <p className="font-sans text-xs text-zinc-600 max-w-sm mx-auto">
                        No cinematic tickets archived yet. Launch the Single Critique analyzer to write reviews and print passes.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("single")}
                      className="font-mono text-xs text-zinc-900 hover:text-zinc-950 bg-white hover:bg-zinc-200 px-5 py-2.5 rounded-lg uppercase tracking-wide transition-colors"
                    >
                      Scan Your First Specimen
                    </button>
                  </div>
                ) : (
                  <div className="space-y-8 animate-fade-in">
                    {(() => {
                      const chronological = [...savedAnalyses].reverse();
                      const points = chronological.map((item, i) => {
                        const x = chronological.length > 1 ? 40 + (i / (chronological.length - 1)) * 640 : 360;
                        const y = 30 + ((100 - item.result.score) / 100) * 100;
                        return { x, y, item };
                      });

                      const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
                      const areaPath = points.length > 0 
                        ? `${linePath} L ${points[points.length - 1].x} 130 L ${points[0].x} 130 Z`
                        : "";

                      return (
                        <>
                          {/* SENTIMENT TREND VISUALIZATION */}
                          <div className="glass-panel border border-zinc-800 rounded-2xl p-6 space-y-4 text-left">
                            <div className="flex justify-between items-center">
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <TrendingUp className="w-4 h-4 text-zinc-400 stroke-[1.5]" />
                                  <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest">CRITICAL TRAJECTORY</span>
                                </div>
                                <h3 className="font-display font-light text-white text-lg uppercase tracking-tight">
                                  Sentiment Trend Line
                                </h3>
                              </div>
                              <div className="flex gap-4 text-right">
                                <div className="space-y-0.5">
                                  <span className="font-mono text-[8px] text-zinc-500 uppercase">AVG SCORE</span>
                                  <span className="font-mono text-xs text-white font-semibold block">
                                    {Math.round(savedAnalyses.reduce((acc, item) => acc + item.result.score, 0) / savedAnalyses.length)}/100
                                  </span>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="font-mono text-[8px] text-zinc-500 uppercase">ENTRIES</span>
                                  <span className="font-mono text-xs text-white font-semibold block">
                                    {savedAnalyses.length}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* SVG Canvas Container */}
                            <div className="relative pt-4 overflow-hidden">
                              <svg viewBox="0 0 720 160" className="w-full h-auto overflow-visible select-none">
                                <defs>
                                  {/* Glow and Area Gradients */}
                                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.08" />
                                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                                  </linearGradient>
                                  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                                    <feGaussianBlur stdDeviation="3" result="blur" />
                                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                                  </filter>
                                </defs>

                                {/* Y-Axis Horizontal Grid Reference lines */}
                                <line x1="40" y1="30" x2="680" y2="30" stroke="#1d1d20" strokeDasharray="3,3" />
                                <line x1="40" y1="80" x2="680" y2="80" stroke="#1d1d20" strokeDasharray="3,3" />
                                <line x1="40" y1="130" x2="680" y2="130" stroke="#1d1d20" strokeDasharray="3,3" />

                                {/* Y-Axis Labels */}
                                <text x="25" y="34" fill="#52525b" fontSize="8" fontFamily="monospace" textAnchor="end">100</text>
                                <text x="25" y="84" fill="#52525b" fontSize="8" fontFamily="monospace" textAnchor="end">50</text>
                                <text x="25" y="134" fill="#52525b" fontSize="8" fontFamily="monospace" textAnchor="end">0</text>

                                {/* Plot Area Shading */}
                                {areaPath && (
                                  <path d={areaPath} fill="url(#areaGrad)" />
                                )}

                                {/* Plot Stroke Curve line */}
                                {linePath && (
                                  <path d={linePath} fill="none" stroke="#ffffff" strokeWidth="1.5" className="opacity-70" />
                                )}

                                {/* Dot Nodes */}
                                {points.map((pt, idx) => {
                                  const isHoveredNode = hoveredPoint?.id === pt.item.id;
                                  return (
                                    <g key={pt.item.id}>
                                      {/* Interactive hover circle trigger */}
                                      <circle
                                        cx={pt.x}
                                        cy={pt.y}
                                        r={isHoveredNode ? "8" : "4"}
                                        fill={isHoveredNode ? "#ffffff" : "#18181b"}
                                        stroke="#ffffff"
                                        strokeWidth={isHoveredNode ? "2.5" : "1.5"}
                                        className="cursor-pointer transition-all duration-200"
                                        filter={isHoveredNode ? "url(#glow)" : undefined}
                                        onMouseEnter={() => setHoveredPoint(pt.item)}
                                        onMouseLeave={() => setHoveredPoint(null)}
                                        onClick={() => setSelectedLedgerItem(pt.item)}
                                      />
                                    </g>
                                  );
                                })}
                              </svg>

                              {/* Floating tooltip block aligned with cursor or anchored */}
                              <div className="h-10 mt-3 flex justify-between items-center px-2 bg-zinc-950/60 border border-zinc-900 rounded-lg text-xs font-mono text-zinc-500">
                                {hoveredPoint ? (
                                  <div className="flex justify-between w-full items-center px-2 animate-fade-in text-slate-200">
                                    <div className="flex items-center gap-2">
                                      <span className="text-white font-semibold uppercase">{hoveredPoint.movieTitle}</span>
                                      <span className="text-zinc-500 font-light truncate max-w-sm">"{hoveredPoint.result.summary}"</span>
                                    </div>
                                    <div className="flex gap-3 text-right">
                                      <span className="text-[10px] bg-white text-zinc-950 px-1.5 py-0.5 rounded font-bold">{hoveredPoint.result.score}/100</span>
                                      <span className="text-zinc-400 text-[10px] uppercase">{hoveredPoint.result.sentiment}</span>
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-zinc-600 text-[10px] mx-auto uppercase tracking-wider block">
                                    ✦ Hover over nodes to preview specimen sentiments. Click to zoom ticket.
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* TASTE PROFILE GENERATOR */}
                          <div className="glass-panel border border-zinc-800 rounded-2xl p-6 relative overflow-hidden text-left">
                            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-zinc-700/50 to-transparent"></div>
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-zinc-800/60">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <BrainCircuit className="w-4 h-4 text-zinc-400 stroke-[1.5]" />
                                  <span className="font-mono text-[9px] tracking-widest text-zinc-500 uppercase block">CINEMATIC PSYCHOLOGY ENGINE</span>
                                </div>
                                <h3 className="font-display font-light text-white text-lg uppercase tracking-tight">
                                  Linguistic Taste Profiler
                                </h3>
                                <p className="font-sans text-xs text-zinc-500">
                                  Generate a personalized cinema psychology stance, archetypes, and custom movie recommendations based on all your critique history.
                                </p>
                              </div>

                              <button
                                onClick={handleCompileTasteProfile}
                                disabled={isCompilingTaste}
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-display font-medium text-xs tracking-wider uppercase transition-all shrink-0 shadow-lg shadow-black/20"
                              >
                                {isCompilingTaste ? (
                                  <>
                                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                    Decoding Psyche...
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="w-3.5 h-3.5" />
                                    {tasteProfile ? "Update Taste Profile" : "Synthesize Taste Profile"}
                                  </>
                                )}
                              </button>
                            </div>

                            {tasteError && (
                              <div className="mt-4 bg-red-950/20 border border-red-900/40 text-red-400 p-3 rounded-xl text-xs font-mono flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-red-500" />
                                <span>[PROFILE_FAIL]: {tasteError}</span>
                              </div>
                            )}

                            {tasteProfile ? (
                              <div className="mt-6 space-y-6 text-left animate-fade-in">
                                {/* Overview Block */}
                                <div className="space-y-2">
                                  <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">CRITICAL STANCE SUMMARY</span>
                                  <p className="font-sans text-sm text-zinc-300 leading-relaxed font-light">
                                    {tasteProfile.tasteSummary}
                                  </p>
                                </div>

                                {/* Critical Archetype and Stance Tagline */}
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-4 border-t border-zinc-900/60">
                                  <div className="md:col-span-5 space-y-2">
                                    <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">IDENTIFIED CORE ARCHETYPES</span>
                                    <div className="flex flex-wrap gap-2">
                                      {tasteProfile.archetypes.map((archetype, idx) => (
                                        <span
                                          key={idx}
                                          className="bg-zinc-900/80 border border-zinc-800 text-zinc-200 rounded px-2.5 py-1.5 text-[9px] font-mono tracking-wide"
                                        >
                                          ✦ {archetype.toUpperCase()}
                                        </span>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="md:col-span-7 space-y-2">
                                    <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">THE CORE VERDICT TAGLINE</span>
                                    <p className="font-sans text-xs text-zinc-400 italic font-light border-l border-zinc-800 pl-3 leading-relaxed">
                                      "{tasteProfile.criticalStance}"
                                    </p>
                                  </div>
                                </div>

                                {/* Recommended Movies */}
                                <div className="pt-5 border-t border-zinc-900/60 space-y-3">
                                  <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">AI RECOMMENDATIONS FOR YOUR PSYCHE</span>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {tasteProfile.recommendations.map((rec, idx) => (
                                      <div key={idx} className="bg-zinc-950/40 border border-zinc-900 rounded-xl p-4 space-y-2 hover:border-zinc-800 transition-colors">
                                        <div className="flex justify-between items-start">
                                          <h4 className="font-display font-medium text-xs text-white uppercase tracking-tight">
                                            {rec.title}
                                          </h4>
                                          <Compass className="w-3.5 h-3.5 text-zinc-600" />
                                        </div>
                                        <p className="font-sans text-[10px] text-zinc-500 leading-relaxed">
                                          {rec.reason}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="mt-6 border border-dashed border-zinc-900 py-8 text-center rounded-xl">
                                <Sparkles className="w-6 h-6 text-zinc-800 mx-auto mb-2" />
                                <span className="font-mono text-[9px] text-zinc-600 uppercase tracking-wider block">
                                  TASTE SYNTHESIZER READY
                                </span>
                                <p className="font-sans text-[10px] text-zinc-500 max-w-md mx-auto mt-1 leading-relaxed">
                                  Let our AI analyzer parse your critical vocabulary and map your taste preferences. Click the button above to begin.
                                </p>
                              </div>
                            )}
                          </div>
                        </>
                      );
                    })()}

                    {/* The Grid of Saved Tickets */}
                    <div className="space-y-2 text-left pt-4">
                      <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">
                        ARCHIVED SENTIMENT PASS TICKETS
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {savedAnalyses.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => setSelectedLedgerItem(item)}
                            className="group border border-zinc-800 hover:border-zinc-700 rounded-xl p-5 bg-zinc-950/40 hover:bg-zinc-950/80 cursor-pointer transition-all flex justify-between items-center gap-6"
                          >
                            <div className="space-y-2 text-left min-w-0">
                              <span className="font-mono text-[8px] text-zinc-600 uppercase tracking-widest block">
                                PASS NO. {item.id.split("_")[1] || "4245"}
                              </span>
                              <h3 className="font-display font-medium text-sm text-white uppercase tracking-tight truncate">
                                {item.movieTitle}
                              </h3>
                              <p className="font-sans text-xs text-zinc-500 italic line-clamp-1">
                                "{item.result.summary}"
                              </p>
                            </div>

                            <div className="flex items-center gap-4 shrink-0">
                              <div className="text-right">
                                <span className="font-mono text-[11px] text-zinc-400 font-bold block">
                                  {item.result.score}/100
                                </span>
                                <span className="font-mono text-[8px] text-zinc-600 uppercase">
                                  {item.result.sentiment}
                                </span>
                              </div>

                              <button
                                onClick={(e) => handleDeleteSaved(item.id, e)}
                                className="p-1.5 rounded-md text-zinc-600 hover:text-red-400 hover:bg-zinc-900/50 transition-all"
                                title="Purge pass"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              // LEDGER ITEM ZOOM DETAIL
              <div className="space-y-8 animate-fade-in text-left">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-5">
                  <button
                    onClick={() => setSelectedLedgerItem(null)}
                    className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-white font-mono text-[11px] uppercase transition-colors"
                  >
                    ← Return to Pass Ledger
                  </button>

                  <button
                    onClick={(e) => {
                      const idToDelete = selectedLedgerItem.id;
                      handleDeleteSaved(idToDelete, e);
                    }}
                    className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-red-400 font-mono text-[10px] uppercase transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete archived ticket
                  </button>
                </div>

                {/* Sentiment Ticket printable Component */}
                <SentimentTicket
                  movieTitle={selectedLedgerItem.movieTitle}
                  reviewText={selectedLedgerItem.reviewText}
                  result={selectedLedgerItem.result}
                  timestamp={selectedLedgerItem.timestamp}
                />
              </div>
            )}
          </div>
        )}

      </main>

      {/* Loading overlay during analysis execution */}
      {(isAnalyzing || isBulkAnalyzing) && (
        <div className="fixed inset-0 bg-brand-gray-950/80 backdrop-blur-md z-50 flex flex-col justify-center items-center space-y-6">
          <div className="w-16 h-16 rounded-full border-2 border-zinc-800 border-t-white animate-spin"></div>
          
          <div className="space-y-1.5 text-center">
            <h3 className="font-display text-lg font-light tracking-widest text-white uppercase animate-pulse">
              EXECUTING NLP SCANNER...
            </h3>
            <p className="font-mono text-[10px] text-zinc-500 tracking-wider h-4 uppercase">
              [SYSTEM_STATUS]: {TICKER_STEPS[tickerIndex]}
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
