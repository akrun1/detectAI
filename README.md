<div align="center">

# 🤖 DetectAI

**LinkedIn AI Post Detector — Multi-Signal Linguistic Analysis Engine**

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Chrome Extension](https://img.shields.io/badge/Chrome-MV3%20Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-brightgreen?style=for-the-badge)](./CONTRIBUTING.md)

*Paste any LinkedIn post and get an instant AI probability score with a full signal breakdown.*

</div>

---

## ✨ What Is DetectAI?

DetectAI is a **browser-native, privacy-first** tool that analyzes LinkedIn posts for signs of AI generation. It uses a weighted, multi-signal linguistic engine — entirely local, no data sent to any external AI API.

**Key principles:**
- 🔒 **Privacy-first** — your text never leaves your machine
- ⚡ **Instant** — analysis runs in milliseconds
- 🧠 **Transparent** — every signal is explained with a score and weight
- 🆓 **Free and open source** — MIT licensed

---

## 🏗️ Architecture

```
detectAI/
├── backend/          # Node.js + Express REST API
│   ├── server.js     # API server (port 3001)
│   ├── detector.js   # Multi-signal detection engine
│   └── package.json
│
├── frontend/         # Vanilla JS web app
│   ├── index.html    # Main UI
│   ├── app.js        # Frontend logic + API calls
│   └── style.css     # Styles
│
└── extension/        # Chrome MV3 browser extension
    ├── manifest.json # Extension config
    ├── popup.html    # Extension popup UI
    ├── popup.js      # Popup logic
    ├── content.js    # LinkedIn page content script
    └── content.css   # Content script styles
```

**Data flow:**

```
User (text input)
      │
      ▼
Frontend / Extension Popup
      │  POST /analyze { text }
      ▼
Backend API (localhost:3001)
      │
      ▼
detector.js → 8 weighted signals → score 0–100
      │
      ▼
JSON response { score, label, confidence, signals[] }
      │
      ▼
UI renders gauge + signal breakdown
```

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm v9+
- Google Chrome (for the extension)

### 1. Clone the Repository

```bash
git clone https://github.com/akrun1/detectAI.git
cd detectAI
```

### 2. Start the Backend

```bash
cd backend
npm install
cp ../.env.example .env   # optional: customize port/CORS origins
node server.js
```

The API is now running at `http://localhost:3001`.

Verify it's working:
```bash
curl http://localhost:3001/health
# → {"status":"ok","version":"1.0.0"}
```

### 3. Open the Frontend

Open `frontend/index.html` directly in your browser (no build step needed):
```bash
open frontend/index.html      # macOS
# or just drag it into Chrome
```

### 4. Load the Chrome Extension (Optional)

1. Open `chrome://extensions` in Chrome
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `extension/` folder from this repo
5. The 🤖 DetectAI icon will appear in your toolbar

> **Note:** The extension calls `localhost:3001` — make sure the backend is running.

---

## 🧠 Detection Engine — How It Works

DetectAI analyzes 8 linguistic signals, each with a calibrated weight:

| Signal | Weight | What It Measures |
|--------|--------|-----------------|
| 💬 Filler & Buzzword Phrases | 25% | Density of AI buzzwords: *leverage, delve, tapestry, synergy...* |
| 🔗 LinkedIn AI Opener Patterns | 15% | Corporate openers: *"Excited to share"*, *"Thrilled to announce"* |
| 📏 Sentence Uniformity (Burstiness) | 15% | AI writes uniform sentence lengths; humans are irregular |
| 📝 Sentence Length Pattern | 10% | AI favors medium-long, well-structured sentences |
| 🔄 Passive Voice Usage | 10% | AI uses passive constructions more frequently |
| ✏️ Punctuation Patterns | 10% | Frequent em-dashes and semicolons typical of AI output |
| 📚 Vocabulary Diversity | 10% | AI text has a characteristic type-token ratio range |
| 📋 Structured List Usage | 5% | Numbered/bulleted lists with AI-post emoji markers |

**Score interpretation:**

| Score | Label | Meaning |
|-------|-------|---------|
| 75–100 | Very Likely AI | Strong multi-signal AI pattern detected |
| 55–74 | Likely AI | Several AI indicators present |
| 40–54 | Uncertain | Mixed signals |
| 20–39 | Likely Human | Mostly human writing patterns |
| 0–19 | Very Likely Human | Strong human writing characteristics |

> ⚠️ **Disclaimer:** This tool is not 100% accurate. Use it as a supplementary signal, not a definitive judgement.

---

## 🔌 API Reference

### `POST /analyze`

Analyze a text for AI-generation probability.

**Request:**
```json
POST http://localhost:3001/analyze
Content-Type: application/json

{
  "text": "Your LinkedIn post text here..."
}
```

**Response:**
```json
{
  "score": 78,
  "label": "Very Likely AI",
  "confidence": "high",
  "signals": [
    {
      "name": "Filler & Buzzword Phrases",
      "description": "Common AI buzzwords like 'leverage', 'delve', 'tapestry'",
      "icon": "💬",
      "score": 85,
      "weight": 25,
      "contribution": 21
    }
  ]
}
```

**Validation:**
- `text` is required, must be a string, minimum 20 characters, maximum 5000 characters
- Returns `400` for invalid/missing input, `500` for internal errors

### `GET /health`

```json
GET http://localhost:3001/health
→ { "status": "ok", "version": "1.0.0" }
```

---

## 🛡️ Security

- **CORS** is restricted to a configurable allowlist (defaults to `localhost` only)
- **Rate limiting**: 30 requests per minute per IP
- **Helmet** HTTP security headers are applied on all routes
- **No external API calls**: all analysis is done locally — your text never leaves your machine

See [SECURITY.md](./SECURITY.md) for vulnerability reporting instructions.

---

## 🤝 Contributing

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on:
- Reporting bugs
- Suggesting features
- Submitting pull requests
- Adding new detection signals

---

## 📄 License

[MIT](./LICENSE) © 2026 Arun K (akrun1)
