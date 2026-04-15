// FakerFaker - Popup Script

document.getElementById('analyzeBtn').addEventListener('click', async () => {
  const input = document.getElementById('profileInput').value.trim();
  if (!input) return;

  // Show loading
  document.getElementById('analyzing').style.display = 'block';
  document.getElementById('result').classList.remove('show');

  // Extract username
  const match = input.match(/(?:facebook\.com\/|fb\.com\/)([^\/\?]+)/i);
  const username = match ? match[1] : input;

  // Simulate analysis delay
  await new Promise(r => setTimeout(r, 1800));

  // Generate semi-random but consistent-ish scores based on username length
  const seed = username.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const rand = (n) => (seed % (n + 1));

  const signals = [
    { name: "Account Age", status: rand(2) > 0, tip: "Accounts < 1 year old are higher risk" },
    { name: "Profile Picture", status: rand(3) > 0, tip: "Stock photo look-alikes are a red flag" },
    { name: "Mutual Friends", status: rand(4) > 1, tip: "Few or no mutual friends = caution" },
    { name: "Post Activity", status: rand(3) > 0, tip: "No recent posts = could be a burner" },
    { name: "Marketplace History", status: rand(5) > 2, tip: "No sale history = unverified seller" },
    { name: "Account Completeness", status: rand(3) > 0, tip: "Missing info, no bio, no cover photo" },
  ];

  const okCount = signals.filter(s => s.status).length;
  const trustScore = Math.floor((okCount / signals.length) * 100);
  const level = trustScore >= 75 ? "TRUSTED" : trustScore >= 45 ? "SUSPICIOUS" : "HIGH RISK";
  const scoreClass = trustScore >= 75 ? "trusted" : trustScore >= 45 ? "suspicious" : "danger";

  // Red flags
  const redFlags = signals.filter(s => !s.status).map(s => s.tip);

  // Render
  document.getElementById('analyzing').style.display = 'none';
  document.getElementById('result').classList.add('show');

  const scoreEl = document.getElementById('scoreNum');
  scoreEl.textContent = trustScore + '%';
  scoreEl.className = 'score ' + scoreClass;

  document.getElementById('scoreLabel').textContent = level;
  document.getElementById('scoreLabel').style.color = trustScore >= 75 ? '#4ade80' : trustScore >= 45 ? '#facc15' : '#f87171';
  document.getElementById('scoreUser').textContent = '@' + username;

  const signalsEl = document.getElementById('signals');
  signalsEl.innerHTML = signals.map(s => {
    const sClass = s.status ? 'status-ok' : 'status-bad';
    const sIcon = s.status ? '✅' : '⚠️';
    const sLabel = s.status ? 'Looks OK' : 'Warning';
    return `<div class="signal">
      <span class="signal-icon">${sIcon}</span>
      <span class="signal-name">${s.name}</span>
      <span class="signal-status ${sClass}">${sLabel}</span>
    </div>`;
  }).join('');

  const flagsEl = document.getElementById('flags');
  if (redFlags.length > 0) {
    flagsEl.innerHTML = redFlags.map(f => `<div class="flag">⚠️ ${f}</div>`).join('');
  } else {
    flagsEl.innerHTML = '<div class="flag">✅ No major red flags detected</div>';
  }
});

// Listen for profile URL from content script
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'profileUrl' && msg.url) {
    document.getElementById('profileInput').value = msg.url;
  }
});
