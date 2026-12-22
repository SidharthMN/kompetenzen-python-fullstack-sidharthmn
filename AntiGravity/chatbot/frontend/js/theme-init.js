// Applied synchronously before first paint to prevent light/dark theme flash (FOUC)
(function () {
  try {
    const saved = localStorage.getItem('aether_theme') || 'system';
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const resolved = saved === 'system' ? (prefersDark ? 'dark' : 'light') : saved;
    document.documentElement.setAttribute('data-bs-theme', resolved);
  } catch (_) {
    document.documentElement.setAttribute('data-bs-theme', 'light');
  }
})();
