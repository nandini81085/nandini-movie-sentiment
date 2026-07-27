import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy initialization of GoogleGenAI client to prevent startup crashes if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in the environment variables. Please check your Secrets settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON requests
  app.use(express.json({ limit: "10mb" }));

  // API Endpoint: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // API Endpoint: NLP Movie Review Sentiment Analysis
  app.post("/api/analyze", async (req, res) => {
    const { review, movieTitle } = req.body;

    if (!review || typeof review !== "string" || review.trim().length < 5) {
      return res.status(400).json({
        error: "Please provide a valid movie review of at least 5 characters.",
      });
    }

    try {
      const ai = getAiClient();
      const prompt = `Analyze the movie review sentiment and key details below${
        movieTitle ? ` for the movie "${movieTitle}"` : ""
      }.
Review to analyze:
"${review}"

Perform a deep natural language processing (NLP) sentiment breakdown. Deliver the response in the specified strict JSON schema format.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `You are an elite NLP sentiment analysis model specializing in film criticism and cinematic emotional semantics. Analyze reviews thoroughly. Be extremely honest.
Evaluate movie review text and produce detailed metrics including:
1. Overall sentiment classification ("positive", "negative", "neutral", "mixed")
2. Sentiment intensity score (0 to 100, where 0 is absolute disappointment/hatred, 50 is completely objective/unemotional, and 100 is cinematic ecstasy)
3. Confidence level of your analysis (0 to 100)
4. A highly creative, cinematic, slightly witty 1-sentence summary of the review's tone.
5. Critical aspect ratings (0-100) and custom detailed feedback for Acting, Direction, Cinematography, Soundtrack, and Screenplay. If an aspect is not mentioned in the review, estimate a neutral/plausible default score (around 50) and explain in the feedback that it was inferred/unmentioned.
6. A breakdown of individual emotions detected (such as "Joy", "Anger", "Disappointment", "Excitement", "Boredom", "Awe") with their estimated intensities (0 to 100).
7. Suggest 3 highly relevant tags (e.g. "Visual Masterpiece", "Pacing Disaster", "Must-Watch", "Boring Clichés").
8. A review verdict string (e.g. "4.5/5 Stars", "Rotten Tomatoes Flop", "Average Sunday Watch", "Golden Standard").`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sentiment: {
                type: Type.STRING,
                description: "The main sentiment classification: positive, negative, neutral, mixed.",
              },
              score: {
                type: Type.INTEGER,
                description: "Sentiment score from 0 (terrible) to 100 (unbelievable masterpiece). 50 is perfectly neutral.",
              },
              confidence: {
                type: Type.INTEGER,
                description: "Confidence of NLP model analysis from 0 to 100.",
              },
              summary: {
                type: Type.STRING,
                description: "A witty, creative 1-sentence summary summarizing the reviewer's vibe.",
              },
              verdict: {
                type: Type.STRING,
                description: "Cinematic verdict rating representation (e.g., '4.8 / 5 Golden Stars' or 'Rotten Flop').",
              },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of 3 highly descriptive tags.",
              },
              aspects: {
                type: Type.OBJECT,
                properties: {
                  acting: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      feedback: { type: Type.STRING },
                    },
                    required: ["score", "feedback"],
                  },
                  direction: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      feedback: { type: Type.STRING },
                    },
                    required: ["score", "feedback"],
                  },
                  cinematography: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      feedback: { type: Type.STRING },
                    },
                    required: ["score", "feedback"],
                  },
                  soundtrack: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      feedback: { type: Type.STRING },
                    },
                    required: ["score", "feedback"],
                  },
                  screenplay: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      feedback: { type: Type.STRING },
                    },
                    required: ["score", "feedback"],
                  },
                },
                required: ["acting", "direction", "cinematography", "soundtrack", "screenplay"],
              },
              emotions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    intensity: { type: Type.INTEGER },
                  },
                  required: ["name", "intensity"],
                },
                description: "Array of emotions detected and their intensity scores.",
              },
            },
            required: [
              "sentiment",
              "score",
              "confidence",
              "summary",
              "verdict",
              "tags",
              "aspects",
              "emotions",
            ],
          },
        },
      });

      const responseText = response.text?.trim() || "{}";
      const result = JSON.parse(responseText);
      res.json(result);
    } catch (err: any) {
      console.error("Gemini API NLP Analysis Error:", err);
      res.status(500).json({
        error: "Failed to perform sentiment analysis.",
        details: err.message || "An unexpected error occurred during API evaluation.",
      });
    }
  });
  // API Endpoint: Simulate Bulk Analyze reviews (converts bulk reviews and aggregates stats quickly)
  app.post("/api/analyze-bulk", async (req, res) => {
    const { reviews, movieTitle } = req.body;

    if (!Array.isArray(reviews) || reviews.length === 0) {
      return res.status(400).json({ error: "Please provide an array of reviews." });
    }

    try {
      const ai = getAiClient();
      const combinedReviewsText = reviews
        .slice(0, 5) // Limit to max 5 for efficiency and to fit standard sizes
        .map((rev, idx) => `[Review #${idx + 1}]: "${rev}"`)
        .join("\n\n");

      const prompt = `Analyze this batch of movie reviews for "${movieTitle || "the selected movie"}".
Reviews in batch:
${combinedReviewsText}

Provide an aggregated NLP sentiment report for this entire collection. Deliver the response in the specified strict JSON schema format.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `You are an elite NLP batch analyzer. You evaluate collections of movie reviews, calculate group metrics, identify key themes, and perform overall emotional clustering.
Evaluate the batch and produce:
1. Aggregated average sentiment score (0 to 100)
2. Distribution counts: how many reviews are Positive, Neutral, Negative, Mixed
3. Key major recurring theme keywords
4. A collective breakdown of average aspect scores (Acting, Direction, Cinematography, Soundtrack, Screenplay)
5. A brief 2-sentence meta-analysis summarizing the consensus and any polarizing elements among the reviews.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              averageScore: { type: Type.INTEGER },
              distribution: {
                type: Type.OBJECT,
                properties: {
                  positive: { type: Type.INTEGER },
                  neutral: { type: Type.INTEGER },
                  negative: { type: Type.INTEGER },
                  mixed: { type: Type.INTEGER },
                },
                required: ["positive", "neutral", "negative", "mixed"],
              },
              themes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              aspects: {
                type: Type.OBJECT,
                properties: {
                  acting: { type: Type.INTEGER },
                  direction: { type: Type.INTEGER },
                  cinematography: { type: Type.INTEGER },
                  soundtrack: { type: Type.INTEGER },
                  screenplay: { type: Type.INTEGER },
                },
                required: ["acting", "direction", "cinematography", "soundtrack", "screenplay"],
              },
              consensus: { type: Type.STRING },
            },
            required: ["averageScore", "distribution", "themes", "aspects", "consensus"],
          },
        },
      });

      const responseText = response.text?.trim() || "{}";
      const result = JSON.parse(responseText);
      res.json(result);
    } catch (err: any) {
      console.error("Bulk NLP Analysis Error:", err);
      res.status(500).json({
        error: "Failed to perform bulk sentiment aggregation.",
        details: err.message,
      });
    }
  });

  // API Endpoint: Analyze Movie taste patterns and history trends using Gemini API
  app.post("/api/taste-profile", async (req, res) => {
    const { history } = req.body;

    if (!Array.isArray(history) || history.length === 0) {
      return res.status(400).json({ error: "Please provide an array of saved reviews history." });
    }

    try {
      const ai = getAiClient();
      const formattedHistory = history
        .slice(0, 15) // Limit history items for prompt safety
        .map((item, idx) => `[Entry #${idx + 1}]: Film: "${item.movieTitle}", Score: ${item.result.score}/100, Sentiment: ${item.result.sentiment}, Summary: "${item.result.summary}"`)
        .join("\n\n");

      const prompt = `Analyze the movie review history and taste patterns of this user.
Saved review entries:
${formattedHistory}

Provide a comprehensive, high-quality, creative, and professional natural language overview of their critical taste patterns, style of analysis, and consistent favorites or pain points. Deliver the response in the specified strict JSON schema format.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `You are an elite cinematic psychologist and taste profiling agent. Analyze the user's movie selection and review history. Look for:
1. Genre preference and critical leniency vs severity (are they tough to please or generous?)
2. Consistent technical elements they value highly (e.g., stellar direction, beautiful cinematography, writing details) based on reviews.
3. A general tone breakdown (e.g. they write academic prose, expressive fan comments, highly emotional rants).
4. Provide a beautifully structured critique style analysis.
5. Create three highly unique critical archetypes they match (e.g., "The Technical Purist", "The Escapist Spectator", "The Emotion Hunter").
6. Suggest 3 movie recommendations that perfectly match their tastes.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tasteSummary: { type: Type.STRING, description: "A beautifully written, highly personalized 2-paragraph overview of their film taste." },
              archetypes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 highly unique critical archetypes they represent."
              },
              criticalStance: { type: Type.STRING, description: "A single witty sentence describing their stance (e.g., 'A meticulous visual enthusiast with a soft spot for sweeping orchestral orchestrations but zero patience for pacing issues.')" },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ["title", "reason"],
                }
              }
            },
            required: ["tasteSummary", "archetypes", "criticalStance", "recommendations"],
          }
        }
      });

      const responseText = response.text?.trim() || "{}";
      const result = JSON.parse(responseText);
      res.json(result);
    } catch (err: any) {
      console.error("Taste Profile Error:", err);
      res.status(500).json({
        error: "Failed to compile your cinematic taste profile.",
        details: err.message,
      });
    }
  });;

  // Serve static assets or mount Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start full-stack server:", err);
  process.exit(1);
});
