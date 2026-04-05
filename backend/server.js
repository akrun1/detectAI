"use strict";

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { detectAI } = require("./detector");

// ─── Config (from environment with sensible defaults) ─────────────────────────
const PORT = parseInt(process.env.PORT, 10) || 3001;

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map(o => o.trim())
  : [
      "http://localhost:3000",
      "http://localhost:5500",
      "http://127.0.0.1:5500",
      "http://localhost:8080",
      // Allow null for local file:// access (frontend/index.html opened directly)
      "null"
    ];

// ─── App ──────────────────────────────────────────────────────────────────────
const app = express();

// ─── Security Headers (helmet) ────────────────────────────────────────────────
app.use(helmet());

// ─── CORS — Restrict to allowlist ─────────────────────────────────────────────
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. curl, mobile apps) in local context
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error(`CORS policy: origin '${origin}' is not allowed.`));
  },
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"]
}));

// ─── Rate Limiting ────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: (parseInt(process.env.RATE_LIMIT_WINDOW_MINUTES, 10) || 1) * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please wait a moment before trying again."
  }
});
app.use(limiter);

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: "50kb" }));

// ─── Routes ───────────────────────────────────────────────────────────────────

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Main analysis endpoint
app.post("/analyze", (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== "string") {
    return res.status(400).json({
      error: "Missing or invalid 'text' field in request body."
    });
  }

  const trimmed = text.trim();

  if (trimmed.length < 20) {
    return res.status(400).json({
      error: "Text too short. Please provide at least 20 characters."
    });
  }

  if (trimmed.length > 5000) {
    return res.status(400).json({
      error: "Text too long. Please limit input to 5000 characters."
    });
  }

  try {
    const result = detectAI(trimmed);
    res.json(result);
  } catch (err) {
    console.error("Detection error:", err.message);
    res.status(500).json({ error: "Internal server error during analysis." });
  }
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: "Not found." });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.message && err.message.startsWith("CORS policy")) {
    return res.status(403).json({ error: err.message });
  }
  console.error("Unhandled error:", err.message);
  res.status(500).json({ error: "Internal server error." });
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🤖 DetectAI Backend running at http://localhost:${PORT}`);
  console.log(`   POST http://localhost:${PORT}/analyze`);
  console.log(`   GET  http://localhost:${PORT}/health`);
  console.log(`   Allowed origins: ${allowedOrigins.join(", ")}\n`);
});
