(function() {
  // Prevent double injection if the script runs multiple times on the same page
  if (document.getElementById('__aesthetic-scroll-progress-root')) return;

  // Create unique elements
  const container = document.createElement('div');
  container.id = '__aesthetic-scroll-progress-root';
  container.className = '__aesthetic-scroll-progress-container';

  const fill = document.createElement('div');
  fill.className = '__aesthetic-scroll-progress-fill';
  container.appendChild(fill);

  const badge = document.createElement('div');
  badge.className = '__aesthetic-scroll-progress-badge';
  
  // Injected stylesheet with high specificity and !important declarations to bypass host site styles
  const style = document.createElement('style');
  style.textContent = `
    .__aesthetic-scroll-progress-container {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 100% !important;
      height: 4px !important;
      z-index: 2147483647 !important;
      background-color: rgba(255, 255, 255, 0.02) !important;
      pointer-events: none !important;
      display: none;
      transition: opacity 0.3s ease !important;
    }
    .__aesthetic-scroll-progress-fill {
      width: 0%;
      height: 100% !important;
      background: linear-gradient(to right, #00f0ff, #8a2be2, #ff2d55) !important;
      box-shadow: 0 0 10px rgba(0, 240, 255, 0.7), 0 0 5px rgba(255, 45, 85, 0.5) !important;
      border-radius: 0 4px 4px 0 !important;
      transition: width 0.12s cubic-bezier(0.25, 0.8, 0.25, 1) !important;
      pointer-events: none !important;
    }
    .__aesthetic-scroll-progress-badge {
      position: fixed !important;
      top: 10px !important;
      right: 12px !important;
      padding: 5px 12px !important;
      border-radius: 20px !important;
      background: rgba(7, 3, 19, 0.78) !important;
      backdrop-filter: blur(8px) !important;
      -webkit-backdrop-filter: blur(8px) !important;
      border: 1px solid rgba(0, 240, 255, 0.25) !important;
      color: #f2edf9 !important;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
      font-size: 11px !important;
      font-weight: 600 !important;
      letter-spacing: 0.5px !important;
      z-index: 2147483646 !important;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.45) !important;
      pointer-events: auto !important;
      display: none;
      opacity: 0;
      transition: opacity 0.2s ease, border-color 0.2s ease !important;
    }
    .__aesthetic-scroll-progress-badge:hover {
      opacity: 0.15 !important;
      border-color: rgba(255, 45, 85, 0.4) !important;
    }
  `;

  if (!document.head || !document.body) return;
  document.head.appendChild(style);
  document.body.appendChild(container);
  document.body.appendChild(badge);

  let cachedReadingTime = 0;

  // Scans the main text content blocks and calculates a 200 WPM estimation
  function calculateReadingTime() {
    const articleContainer = document.querySelector('article') || 
                             document.querySelector('main') || 
                             document.querySelector('[role="main"]') || 
                             document.body;
    
    const text = articleContainer.innerText || '';
    const words = text.trim().split(/\s+/).filter(word => word.length > 0).length;
    cachedReadingTime = Math.ceil(words / 200);

    if (cachedReadingTime > 0) {
      badge.innerHTML = `⏱️ ${cachedReadingTime} min read`;
    }
  }

  // Progress update calculator
  function updateProgress() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight || 0;
    const clientHeight = document.documentElement.clientHeight || window.innerHeight || 0;

    const maxScroll = scrollHeight - clientHeight;

    // Only render progress bar & badge on pages that have substantial scrolling
    if (maxScroll > 150 && cachedReadingTime > 0) {
      container.style.display = 'block';
      badge.style.display = 'block';
      // If we are at the very top, keep the badge visible but fade it slightly
      badge.style.opacity = '1';
      
      const percentage = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
      fill.style.width = `${percentage}%`;
    } else {
      container.style.display = 'none';
      badge.style.display = 'none';
      badge.style.opacity = '0';
    }
  }

  // Smooth scroll tracking using RequestAnimationFrame to prevent page render-lag
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateProgress();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Update layout when user resizes the browser window
  window.addEventListener('resize', () => {
    updateProgress();
  }, { passive: true });

  // Handle dynamic DOM changes (e.g. infinite scroll, lazy loading, single page apps)
  const mutationObserver = new MutationObserver((mutations) => {
    // If the mutation was caused by our own elements, ignore it to prevent infinite recursive loops
    for (let mutation of mutations) {
      if (mutation.target === container || mutation.target === badge ||
          container.contains(mutation.target) || badge.contains(mutation.target)) {
        return;
      }
    }
    calculateReadingTime();
    updateProgress();
  });
  mutationObserver.observe(document.body, { childList: true, subtree: true });

  // Initial runs
  calculateReadingTime();
  updateProgress();
})();

