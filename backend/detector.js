/**
 * Multi-signal AI text detection engine
 * Returns a score 0–100 (higher = more likely AI-generated)
 */

// ─── Signal Definitions ───────────────────────────────────────────────────────

const AI_FILLER_PHRASES = [
  "delve", "delving", "tapestry", "leverage", "leveraging", "game-changer",
  "paradigm", "synergy", "synergies", "cutting-edge", "in today's", "in this day and age",
  "fostering", "foster", "pivotal", "crucial", "it's worth noting", "it is worth noting",
  "it's important to note", "not only", "moreover", "furthermore", "in conclusion",
  "in summary", "to summarize", "as we navigate", "in the ever-evolving",
  "ever-evolving", "ever evolving", "landscape", "nuanced", "nuance",
  "underscore", "underscores", "demystify", "supercharge", "revolutionize",
  "revolutionizing", "holistic", "robust", "seamless", "invaluable",
  "transformative", "unprecedented", "realm", "embark", "embarking",
  "unleash", "unleashing", "unpack", "unpacking", "comprehensive",
  "actionable", "actionable insights", "dive deep", "dive in", "take a deep dive",
  "intricate", "intricately", "at the end of the day", "look no further",
  "rest assured", "harnessing", "harness the power"
];

const LINKEDIN_AI_OPENERS = [
  "excited to share", "thrilled to announce", "humbled to", "proud to share",
  "i am thrilled", "i'm thrilled", "i am excited", "i'm excited",
  "i am proud", "i'm proud", "i am honored", "i'm honored",
  "this is a reminder", "friendly reminder", "hot take:", "unpopular opinion:",
  "🚀", "💡", "🔥", "✅", "🎯", "💪"
];

const EM_DASH_REGEX = /—/g;
const SEMICOLON_REGEX = /;/g;
const PASSIVE_VOICE_PATTERNS = [
  /\b(is|are|was|were|be|been|being)\s+([\w]+ed)\b/gi,
  /\b(has|have|had)\s+been\s+([\w]+ed)\b/gi
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function tokenizeToSentences(text) {
  return text
    .replace(/([.!?])\s+/g, "$1|||")
    .split("|||")
    .map(s => s.trim())
    .filter(s => s.length > 5);
}

function tokenizeToWords(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z\s']/g, " ")
    .split(/\s+/)
    .filter(w => w.length > 1);
}

function average(arr) {
  if (arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function stdDev(arr) {
  if (arr.length < 2) return 0;
  const avg = average(arr);
  const sq = arr.map(x => (x - avg) ** 2);
  return Math.sqrt(average(sq));
}

// ─── Detection Signals ────────────────────────────────────────────────────────

/**
 * Signal 1: Filler phrase density
 * AI loves buzzwords and filler phrases.
 */
function signalFillerPhrases(text) {
  const lower = text.toLowerCase();
  let matches = 0;
  for (const phrase of AI_FILLER_PHRASES) {
    if (lower.includes(phrase)) matches++;
  }
  // Normalize: score rises with density (6x multiplier — 17 of 44 phrases saturates)
  const density = matches / Math.max(AI_FILLER_PHRASES.length, 1);
  return Math.min(density * 6, 1); // cap at 1
}

/**
 * Signal 2: LinkedIn AI opener patterns
 * "Excited to share", emojis with corporate framing, etc.
 */
function signalLinkedInOpeners(text) {
  const lower = text.toLowerCase().slice(0, 250); // check start of post
  let hits = 0;
  for (const opener of LINKEDIN_AI_OPENERS) {
    if (lower.includes(opener.toLowerCase())) hits++;
  }
  return Math.min(hits / 3, 1);
}

/**
 * Signal 3: Burstiness (sentence length variance)
 * Human writing has high variance; AI tends to be uniform.
 */
function signalBurstiness(text) {
  const sentences = tokenizeToSentences(text);
  if (sentences.length < 3) return 0.5; // not enough data
  const lengths = sentences.map(s => s.split(/\s+/).length);
  const sd = stdDev(lengths);
  // Low std dev → more AI-like → higher score
  // Typical human sd > 8, AI sd < 4
  const burstScore = 1 - Math.min(sd / 12, 1);
  return burstScore;
}

/**
 * Signal 4: Average sentence length
 * AI tends toward longer, complete, well-structured sentences.
 */
function signalAvgSentenceLength(text) {
  const sentences = tokenizeToSentences(text);
  if (sentences.length === 0) return 0.5;
  const avgLen = average(sentences.map(s => s.split(/\s+/).length));
  // 18-30 words per sentence → AI-like
  if (avgLen >= 18 && avgLen <= 35) return 0.75;
  if (avgLen > 35) return 0.9;
  return Math.max(0, avgLen / 20) * 0.5;
}

/**
 * Signal 5: Passive voice ratio
 */
function signalPassiveVoice(text) {
  const words = text.split(/\s+/).length;
  let passiveCount = 0;
  for (const pattern of PASSIVE_VOICE_PATTERNS) {
    const matches = text.match(pattern);
    if (matches) passiveCount += matches.length;
  }
  const ratio = passiveCount / Math.max(words / 10, 1);
  return Math.min(ratio, 1);
}

/**
 * Signal 6: Punctuation style (em-dashes, semicolons)
 * AI loves em-dashes and semicolons in a uniform pattern.
 */
function signalPunctuation(text) {
  const sentences = tokenizeToSentences(text);
  const emDashes = (text.match(EM_DASH_REGEX) || []).length;
  const semicolons = (text.match(SEMICOLON_REGEX) || []).length;
  const total = emDashes + semicolons;
  const ratio = total / Math.max(sentences.length, 1);
  return Math.min(ratio * 0.5, 1);
}

/**
 * Signal 7: Vocabulary diversity (TTR - Type-Token Ratio)
 * AI tends to have moderate TTR (not too low, not too high).
 * We look for the "uncanny valley" of vocabulary.
 */
function signalVocabularyDiversity(text) {
  const words = tokenizeToWords(text);
  if (words.length < 20) return 0.4;
  const uniqueWords = new Set(words);
  const ttr = uniqueWords.size / words.length;
  // AI typically has TTR between 0.55–0.75; very low or very high = human
  if (ttr >= 0.55 && ttr <= 0.78) return 0.65;
  if (ttr > 0.78) return 0.2; // very rich vocabulary = human
  return 0.8; // very low diversity = repetitive/AI
}

/**
 * Signal 8: Structural patterns
 * AI often uses numbered lists, bullet structure, headers in LinkedIn posts.
 */
function signalListStructure(text) {
  const lines = text.split("\n").filter(l => l.trim().length > 0);
  const listLines = lines.filter(l =>
    /^[\d]+[.)]\s/.test(l.trim()) ||
    /^[-•*]\s/.test(l.trim()) ||
    /^✅|^➡️|^🔹|^👉/.test(l.trim())
  );
  const ratio = listLines.length / Math.max(lines.length, 1);
  // High structured list ratio → AI LinkedIn post
  return Math.min(ratio * 2, 1);
}

// ─── Main Detector ────────────────────────────────────────────────────────────

function detectAI(text) {
  if (!text || text.trim().length < 20) {
    return {
      score: 0,
      label: "insufficient_text",
      confidence: "low",
      signals: []
    };
  }

  const signals = [
    {
      name: "Filler & Buzzword Phrases",
      description: "Common AI buzzwords like 'leverage', 'delve', 'tapestry'",
      weight: 0.25,
      raw: signalFillerPhrases(text),
      icon: "💬"
    },
    {
      name: "LinkedIn AI Opener Patterns",
      description: "Phrases like 'Excited to share', 'Thrilled to announce'",
      weight: 0.15,
      raw: signalLinkedInOpeners(text),
      icon: "🔗"
    },
    {
      name: "Sentence Uniformity (Low Burstiness)",
      description: "AI writes uniform sentence lengths; humans are irregular",
      weight: 0.15,
      raw: signalBurstiness(text),
      icon: "📏"
    },
    {
      name: "Sentence Length Pattern",
      description: "AI favors medium-long, well-structured sentences",
      weight: 0.10,
      raw: signalAvgSentenceLength(text),
      icon: "📝"
    },
    {
      name: "Passive Voice Usage",
      description: "AI text tends to use passive constructions more frequently",
      weight: 0.10,
      raw: signalPassiveVoice(text),
      icon: "🔄"
    },
    {
      name: "Punctuation Patterns",
      description: "Frequent em-dashes and semicolons typical of AI output",
      weight: 0.10,
      raw: signalPunctuation(text),
      icon: "✏️"
    },
    {
      name: "Vocabulary Diversity",
      description: "AI text has a characteristic type-token ratio range",
      weight: 0.10,
      raw: signalVocabularyDiversity(text),
      icon: "📚"
    },
    {
      name: "Structured List Usage",
      description: "Numbered/bulleted lists with AI-post emoji markers",
      weight: 0.05,
      raw: signalListStructure(text),
      icon: "📋"
    }
  ];

  // Weighted sum
  let weightedScore = 0;
  for (const sig of signals) {
    weightedScore += sig.raw * sig.weight;
  }

  // Co-occurrence calibration boost:
  // When both the strongest AI signals (filler phrases + openers) are high,
  // apply a multiplicative boost that pushes the score into "Likely AI" range.
  const fillerRaw = signals.find(s => s.name.includes("Filler")).raw;
  const openerRaw = signals.find(s => s.name.includes("Opener")).raw;
  const coOccurrenceBonus = fillerRaw > 0.5 && openerRaw > 0.3
    ? (fillerRaw * openerRaw) * 0.20   // max +20% of 1.0 → +20 pts
    : 0;

  const rawWithBonus = Math.min(weightedScore + coOccurrenceBonus, 1);
  const score = Math.round(Math.min(Math.max(rawWithBonus * 100, 0), 100));

  let label, confidence;
  if (score >= 75) { label = "Very Likely AI"; confidence = "high"; }
  else if (score >= 55) { label = "Likely AI"; confidence = "medium"; }
  else if (score >= 40) { label = "Uncertain"; confidence = "low"; }
  else if (score >= 20) { label = "Likely Human"; confidence = "medium"; }
  else { label = "Very Likely Human"; confidence = "high"; }

  return {
    score,
    label,
    confidence,
    signals: signals.map(s => ({
      name: s.name,
      description: s.description,
      icon: s.icon,
      score: Math.round(s.raw * 100),
      weight: Math.round(s.weight * 100),
      contribution: Math.round(s.raw * s.weight * 100)
    }))
  };
}

module.exports = { detectAI };
