const API_URL = "http://localhost:3001/analyze";

const AI_SAMPLE = `🚀 Excited to share some thoughts on leadership in today's ever-evolving business landscape.

Over the past few years, I've had the privilege of working with some truly exceptional teams, and one thing has become abundantly clear: the most successful organizations are those that leverage synergies across departments while fostering a culture of psychological safety.

Here are 5 key insights I've gathered:

1. Embrace transformative change — It's not just about adapting; it's about proactively shaping the future.
2. Invest in your people — Human capital is your most invaluable asset.
3. Foster open communication — Transparency at all levels drives engagement and accountability.
4. Leverage data-driven decision making — In today's competitive landscape, gut feelings alone are insufficient.
5. Build resilient systems — Robust infrastructure underpins sustainable growth.

At the end of the day, it's about delivering holistic value to all stakeholders. I'd love to hear your thoughts — how are you navigating these challenges in your organization?

#Leadership #Innovation #FutureOfWork #Synergy`;

const HUMAN_SAMPLE = `just got back from the linkedin local meetup in toronto and honestly wasn't expecting much but it was actually pretty great??

met this guy who's been job searching for 8 months and he showed me his application tracker spreadsheet and it was so detailed it made me feel bad about my own job search lol

anyway if you're in toronto and looking to connect with other people who are figuring out their careers, it's worth going. next one is in april i think

also the coffee there was terrible just fyi`;

// ─── State ────────────────────────────────────────────────────────────────────

let isAnalyzing = false;

// ─── DOM refs ─────────────────────────────────────────────────────────────────

const postInput     = document.getElementById("postInput");
const charCount     = document.getElementById("charCount");
const analyzeBtn    = document.getElementById("analyzeBtn");
const btnSpinner    = document.getElementById("btnSpinner");
const btnText       = document.querySelector(".btn-text");
const btnIcon       = document.querySelector(".btn-icon");
const resultsSection = document.getElementById("resultsSection");
const gaugeFill     = document.getElementById("gaugeFill");
const gaugeText     = document.getElementById("gaugeText");
const verdictBadge  = document.getElementById("verdictBadge");
const confidenceValue = document.getElementById("confidenceValue");
const scoreDescription = document.getElementById("scoreDescription");
const scoreStats    = document.getElementById("scoreStats");
const signalsList   = document.getElementById("signalsList");

// ─── Event Listeners ──────────────────────────────────────────────────────────

postInput.addEventListener("input", () => {
  const len = postInput.value.length;
  charCount.textContent = `${len} / 5000 characters`;
});

// ─── Samples ──────────────────────────────────────────────────────────────────

function loadSample(type) {
  postInput.value = type === "ai" ? AI_SAMPLE : HUMAN_SAMPLE;
  charCount.textContent = `${postInput.value.length} / 5000 characters`;
  postInput.focus();
  postInput.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ─── Main Analysis ────────────────────────────────────────────────────────────

async function analyzePost() {
  if (isAnalyzing) return;

  const text = postInput.value.trim();
  if (!text) {
    showError("Please paste a LinkedIn post first.");
    return;
  }
  if (text.length < 20) {
    showError("Post is too short to analyze. Please paste something longer.");
    return;
  }

  clearError();
  setLoading(true);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || `Server error: ${response.status}`);
    }

    const data = await response.json();
    renderResults(data);
  } catch (err) {
    if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
      showError("Cannot connect to the backend server. Make sure it's running: cd backend && node server.js");
    } else {
      showError(err.message);
    }
  } finally {
    setLoading(false);
  }
}

// ─── Render Results ───────────────────────────────────────────────────────────

function renderResults(data) {
  const { score, label, confidence, signals } = data;

  // Show section
  resultsSection.style.display = "block";
  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });

  // Animate gauge
  animateGauge(score);

  // Verdict badge
  verdictBadge.textContent = label;
  verdictBadge.className = "verdict-badge " + getVerdictClass(score);

  // Confidence
  confidenceValue.textContent = confidence;

  // Description
  scoreDescription.textContent = getDescription(score, label);

  // Stats chips
  const activeSignals = signals.filter(s => s.score > 50).length;
  scoreStats.innerHTML = `
    <div class="stat-chip">
      <span class="stat-value">${score}%</span>
      <span class="stat-label">AI Score</span>
    </div>
    <div class="stat-chip">
      <span class="stat-value">${signals.length}</span>
      <span class="stat-label">Signals</span>
    </div>
    <div class="stat-chip">
      <span class="stat-value">${activeSignals}</span>
      <span class="stat-label">Triggered</span>
    </div>
  `;

  // Signal breakdown
  signalsList.innerHTML = "";
  signals
    .sort((a, b) => b.score - a.score)
    .forEach((sig, i) => {
      const row = buildSignalRow(sig, i);
      signalsList.appendChild(row);
    });
}

function animateGauge(score) {
  const circumference = 408; // 2 * π * 65
  const offset = circumference - (score / 100) * circumference;

  // Color by score
  const color = score >= 65 ? "#f87171"
              : score >= 45 ? "#fbbf24"
              : "#34d399";

  gaugeFill.style.stroke = color;

  // Animate counter
  let current = 0;
  const step = score / 60;
  const timer = setInterval(() => {
    current = Math.min(current + step, score);
    gaugeText.textContent = `${Math.round(current)}%`;
    const currentOffset = circumference - (current / 100) * circumference;
    gaugeFill.style.strokeDashoffset = currentOffset;
    if (current >= score) clearInterval(timer);
  }, 16);
}

function buildSignalRow(sig, index) {
  const row = document.createElement("div");
  row.className = "signal-row";
  row.style.animationDelay = `${index * 0.06}s`;

  const pillClass = sig.score >= 65 ? "pill-high"
                  : sig.score >= 40 ? "pill-medium"
                  : "pill-low";

  const fillClass = sig.score >= 65 ? "fill-high"
                  : sig.score >= 40 ? "fill-medium"
                  : "fill-low";

  const pillLabel = sig.score >= 65 ? `${sig.score}% — high`
                  : sig.score >= 40 ? `${sig.score}% — medium`
                  : `${sig.score}% — low`;

  row.innerHTML = `
    <div class="signal-top">
      <div class="signal-name">
        <span class="signal-icon">${sig.icon}</span>
        ${sig.name}
      </div>
      <span class="signal-score-pill ${pillClass}">${pillLabel}</span>
    </div>
    <div class="signal-desc">${sig.description}</div>
    <div class="signal-bar-track">
      <div class="signal-bar-fill ${fillClass}" style="width: 0%"
           data-target="${sig.score}"></div>
    </div>
  `;

  // Animate bar after DOM insertion
  requestAnimationFrame(() => {
    setTimeout(() => {
      const fill = row.querySelector(".signal-bar-fill");
      if (fill) fill.style.width = `${sig.score}%`;
    }, 50 + index * 60);
  });

  return row;
}

// ─── UI Helpers ───────────────────────────────────────────────────────────────

function getVerdictClass(score) {
  if (score >= 55) return "verdict-ai";
  if (score >= 40) return "verdict-maybe";
  return "verdict-human";
}

function getDescription(score, label) {
  if (score >= 75) return "Multiple strong AI-generation signals detected. This post exhibits highly characteristic patterns of AI-generated content — formulaic structure, buzzword density, and low linguistic variance.";
  if (score >= 55) return "This post shows several patterns commonly associated with AI-generated content. It may be AI-written or heavily AI-edited.";
  if (score >= 40) return "This post has mixed signals. It shares some characteristics with AI-generated content but also contains patterns typical of human writing.";
  if (score >= 20) return "This post appears to be mostly human-written, with only minor signals that might suggest AI assistance.";
  return "This post shows strong signs of authentic human writing — natural language variation, informal tone, and minimal AI-typical buzzwords.";
}

function setLoading(state) {
  isAnalyzing = state;
  analyzeBtn.disabled = state;

  if (state) {
    btnText.textContent = "Analyzing...";
    btnSpinner.classList.add("active");
    btnIcon.style.display = "none";
  } else {
    btnText.textContent = "Analyze Post";
    btnSpinner.classList.remove("active");
    btnIcon.style.display = "";
  }
}

function showError(msg) {
  clearError();
  const banner = document.createElement("div");
  banner.className = "error-banner";
  banner.id = "errorBanner";
  banner.innerHTML = `<span>⚠️</span> ${msg}`;
  const inputCard = document.querySelector(".input-card");
  inputCard.insertAdjacentElement("afterend", banner);
}

function clearError() {
  const existing = document.getElementById("errorBanner");
  if (existing) existing.remove();
}

function resetAnalysis() {
  resultsSection.style.display = "none";
  postInput.value = "";
  charCount.textContent = "0 / 5000 characters";
  gaugeFill.style.strokeDashoffset = "408";
  gaugeText.textContent = "0%";
  clearError();
  postInput.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
