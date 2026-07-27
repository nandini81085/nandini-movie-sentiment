export type SentimentType = "positive" | "negative" | "neutral" | "mixed";

export interface AspectMetric {
  score: number;
  feedback: string;
}

export interface AspectBreakdown {
  acting: AspectMetric;
  direction: AspectMetric;
  cinematography: AspectMetric;
  soundtrack: AspectMetric;
  screenplay: AspectMetric;
}

export interface EmotionMetric {
  name: string;
  intensity: number;
}

export interface SentimentResult {
  sentiment: SentimentType;
  score: number;
  confidence: number;
  summary: string;
  verdict: string;
  tags: string[];
  aspects: AspectBreakdown;
  emotions: EmotionMetric[];
}

export interface BulkAnalysisResult {
  averageScore: number;
  distribution: {
    positive: number;
    neutral: number;
    negative: number;
    mixed: number;
  };
  themes: string[];
  aspects: {
    acting: number;
    direction: number;
    cinematography: number;
    soundtrack: number;
    screenplay: number;
  };
  consensus: string;
}

export interface User {
  username: string;
  email: string;
  avatarUrl: string;
}

export interface SavedAnalysis {
  id: string;
  movieTitle: string;
  reviewText: string;
  timestamp: string;
  result: SentimentResult;
}

export interface MoviePreset {
  title: string;
  year: number;
  director: string;
  image: string;
  presetReview: string;
}

export interface TasteRecommendation {
  title: string;
  reason: string;
}

export interface TasteProfile {
  tasteSummary: string;
  archetypes: string[];
  criticalStance: string;
  recommendations: TasteRecommendation[];
}

