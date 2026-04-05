/**
 * DetectAI – Content Script for LinkedIn
 * Injects "Analyze" buttons next to posts and shows probability overlays.
 */

const API_URL = "http://localhost:3001/analyze";
const PROCESSED_ATTR = "data-detectai-processed";

// ─── Post selectors (LinkedIn's DOM) ─────────────────────────────────────────
const POST_SELECTORS = [
  ".feed-shared-update-v2",
  ".occludable-update",
  "[data-urn*='activity']"
];

const TEXT_SELECTORS = [
  ".feed-shared-text",
  ".feed-shared-update-v2__description",
  ".update-components-text",
  ".feed-shared-inline-show-more-text"
];

const ACTION_BAR_SELECTORS = [
  ".feed-shared-social-action-bar",
  ".social-actions-bar",
  ".feed-shared-footer",
  ".update-v2-social-activity"
];

// ─── Main ─────────────────────────────────────────────────────────────────────

function processPost(postEl) {
  if (postEl.getAttribute(PROCESSED_ATTR)) return;
  postEl.setAttribute(PROCESSED_ATTR, "true");

  const textEl = TEXT_SELECTORS.reduce((found, sel) => found || postEl.querySelector(sel), null);
  if (!textEl) return;

  const text = textEl.innerText.trim();
  if (!text || text.length < 30) return;

  // Find the action bar (like/comment buttons area)
  const actionBar = ACTION_BAR_SELECTORS.reduce((found, sel) => found || postEl.querySelector(sel), null);
  if (!actionBar) return;

  // Create analyze button
  const btn = document.createElement("button");
  btn.className = "detectai-btn";
  btn.innerHTML = `
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
    </svg>
    AI Check
  `;
  btn.title = "Check if this post is AI-generated";

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    runAnalysis(text, btn, postEl);
  });

  // Wrap and inject
  const wrapper = document.createElement("span");
  wrapper.style.cssText = "display:inline-flex;align-items:center;margin-left:8px;vertical-align:middle;";
  wrapper.appendChild(btn);
  actionBar.appendChild(wrapper);
}

async function runAnalysis(text, btn, postEl) {
  // Prevent duplicate overlays
  const existing = postEl.querySelector(".detectai-overlay");
  if (existing) { existing.remove(); return; }

  btn.disabled = true;
  btn.innerHTML = `<span style="font-size:11px">Analyzing…</span>`;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    if (!res.ok) throw new Error("Server error");
    const data = await res.json();
    showOverlay(data, btn, postEl);
  } catch {
    btn.disabled = false;
    btn.innerHTML = `<span style="font-size:11px;color:#f87171">⚠ Error</span>`;
    setTimeout(() => {
      btn.innerHTML = `
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
        </svg>AI Check`;
      btn.disabled = false;
    }, 2500);
  }
}

function showOverlay(data, btn, postEl) {
  const { score, label, confidence, signals } = data;

  const scoreClass = score >= 65 ? "score-high" : score >= 40 ? "score-mid" : "score-low";

  // Top 5 signals
  const topSignals = [...signals].sort((a, b) => b.score - a.score).slice(0, 5);
  const sigRows = topSignals.map(s => {
    const barClass = s.score >= 65 ? "bar-high" : s.score >= 40 ? "bar-mid" : "bar-low";
    return `
      <div class="detectai-sig-row">
        <span class="detectai-sig-name">${s.icon} ${s.name}</span>
        <div class="detectai-sig-bar-track">
          <div class="detectai-sig-bar-fill ${barClass}" style="width:${s.score}%"></div>
        </div>
      </div>`;
  }).join("");

  const overlay = document.createElement("div");
  overlay.className = "detectai-overlay";
  overlay.innerHTML = `
    <div class="detectai-overlay-header">
      <div class="detectai-logo-sm">Detect<span>AI</span></div>
      <button class="detectai-close" title="Close">✕</button>
    </div>
    <div class="detectai-score-row">
      <div class="detectai-big-score ${scoreClass}">${score}%</div>
      <div class="detectai-verdict-col">
        <div class="detectai-label">${label}</div>
        <div class="detectai-conf">Confidence: ${confidence}</div>
      </div>
    </div>
    <div class="detectai-signals">${sigRows}</div>
    <div class="detectai-footer">DetectAI • linguistic signal analysis</div>
  `;

  // Position relative to post
  postEl.style.position = "relative";
  postEl.appendChild(overlay);

  // Close button
  overlay.querySelector(".detectai-close").addEventListener("click", (e) => {
    e.stopPropagation();
    overlay.remove();
    btn.innerHTML = `
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
      </svg>AI Check`;
    btn.disabled = false;
  });

  // Update button
  btn.innerHTML = `<span>✓ ${score}% AI</span>`;
}

// ─── Observer ─────────────────────────────────────────────────────────────────

function scanPosts() {
  const allSelectors = POST_SELECTORS.join(",");
  document.querySelectorAll(allSelectors).forEach(processPost);
}

// Initial scan
scanPosts();

// Watch for new posts as user scrolls
const observer = new MutationObserver(() => scanPosts());
observer.observe(document.body, { childList: true, subtree: true });
