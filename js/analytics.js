/**
 * Lightweight, cookie-free Netlify-native analytics beacon.
 * Skips tracking on file:// or /stats.html.
 */
(function () {
  function isTrackableEnvironment() {
    if (window.location.protocol === 'file:') return false;
    const p = window.location.pathname || '/';
    if (p.endsWith('/stats.html') || p === '/stats') return false;
    return true;
  }

  function sendTrack(payload) {
    if (!isTrackableEnvironment()) return;
    const body = JSON.stringify(payload);
    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([body], { type: 'application/json' });
        if (navigator.sendBeacon('/api/track', blob)) return;
      }
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true
      }).catch(() => {});
    } catch {
      // Ignore network errors silently
    }
  }

  window.trackEvent = function (event, label) {
    sendTrack({
      path: window.location.pathname || '/',
      event: event || 'custom',
      label: label || '-',
      referrer: document.referrer || '',
      screenWidth: window.innerWidth || 0
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    sendTrack({
      path: window.location.pathname || '/',
      event: 'pageview',
      label: document.documentElement.lang || 'en',
      referrer: document.referrer || '',
      screenWidth: window.innerWidth || 0
    });

    // Track CV downloads
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href$=".pdf"]');
      if (link) {
        const href = link.getAttribute('href') || 'pdf';
        const fileName = href.split('/').pop() || href;
        const eventName = /cv/i.test(fileName) ? 'cv_download' : 'pdf_click';
        window.trackEvent(eventName, fileName);
      }
    });
  });
})();
