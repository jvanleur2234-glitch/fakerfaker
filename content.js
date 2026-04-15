// FakerFaker - Content Script
// Runs on Facebook pages, detects profile URLs

(function() {
  // Only run once
  if (window.fakerFakerLoaded) return;
  window.fakerFakerLoaded = true;

  // Find the current profile URL from the page
  function getCurrentProfileUrl() {
    // Check URL bar
    const url = window.location.href;
    if (url.includes('facebook.com/') || url.includes('web.facebook.com/')) {
      // Extract profile from URL
      const match = url.match(/(?:facebook\.com\/|web\.facebook\.com\/)(?:profile\.php\?id=([^&]+)|([^\/\?]+))/);
      if (match) {
        return 'https://www.facebook.com/' + (match[1] || match[2]);
      }
    }
    return null;
  }

  // Check if on a profile page
  function isProfilePage() {
    const url = window.location.href;
    return (url.includes('/profile.php') || url.match(/\/([a-zA-Z0-9.]{1,50})(?:$|\?|\/)/)) && !url.includes('/groups/') && !url.includes('/pages/') && !url.includes('/watch/') && !url.includes('/marketplace/');
  }

  // Inject floating button on profile pages
  function addFakerFakerButton() {
    if (document.getElementById('fakerfaker-btn')) return;

    const btn = document.createElement('div');
    btn.id = 'fakerfaker-btn';
    btn.innerHTML = '🎭 FakerFaker';
    btn.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: linear-gradient(135deg, #dc2626, #991b1b);
      color: white;
      padding: 12px 18px;
      border-radius: 99px;
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      z-index: 999999;
      box-shadow: 0 4px 20px rgba(220, 38, 38, 0.5);
      transition: transform 0.2s;
    `;

    btn.addEventListener('click', () => {
      const url = getCurrentProfileUrl();
      if (url) {
        // Send to popup
        chrome.runtime.sendMessage({ type: 'profileUrl', url });
        // Open popup
        chrome.runtime.sendMessage({ type: 'openPopup' });
      }
    });

    document.body.appendChild(btn);
  }

  // Watch for page changes (Facebook is SPA)
  let lastUrl = location.href;
  new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      if (isProfilePage()) {
        setTimeout(addFakerFakerButton, 1000);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });

  // Initial check
  if (isProfilePage()) {
    setTimeout(addFakerFakerButton, 1500);
  }
})();
