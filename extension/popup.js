const API_URL = "http://localhost:3001/analyze";

document.getElementById("popupBtn").addEventListener("click", popupAnalyze);
document.getElementById("popupInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.ctrlKey) popupAnalyze();
});

async function popupAnalyze() {
  const text = document.getElementById("popupInput").value.trim();
  const resultEl = document.getElementById("result");
  const btn = document.getElementById("popupBtn");

  if (!text || text.length < 20) {
    resultEl.innerHTML = `<div class="error-msg">⚠ Please paste a LinkedIn post (at least 20 characters).</div>`;
    return;
  }

  btn.disabled = true;
  btn.textContent = "Analyzing…";
  resultEl.innerHTML = "";

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    if (!res.ok) throw new Error("Backend error");
    const data = await res.json();
    renderPopupResult(data, resultEl);
  } catch {
    resultEl.innerHTML = `<div class="error-msg">⚠ Cannot reach backend. Start it with:<br><code>cd backend && node server.js</code></div>`;
  } finally {
    btn.disabled = false;
    btn.textContent = "🔍 Analyze Post";
  }
}

function renderPopupResult(data, el) {
  const { score, label, confidence, signals } = data;
  const cls = score >= 65 ? "high" : score >= 40 ? "mid" : "low";
  const topSigs = [...signals].sort((a, b) => b.score - a.score).slice(0, 5);

  const sigHtml = topSigs.map(s => {
    const c = s.score >= 65 ? "high" : s.score >= 40 ? "mid" : "low";
    return `
      <div class="sig-row">
        <span class="sig-name">${s.icon} ${s.name}</span>
        <div class="sig-bar"><div class="sig-fill ${c}" style="width:${s.score}%"></div></div>
      </div>`;
  }).join("");

  el.innerHTML = `
    <div class="result-score">
      <div class="big-num ${cls}">${score}%</div>
      <div>
        <div class="verdict-lbl">${label}</div>
        <div class="conf-lbl">Confidence: ${confidence}</div>
      </div>
    </div>
    <div class="signals-mini">${sigHtml}</div>
  `;
}
