'use strict';
(() => {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }

  let badge = null;
  function syncOnlineBadge() {
    if (navigator.onLine) {
      if (badge) badge.remove(), (badge = null);
      return;
    }
    if (badge) return;
    badge = document.createElement('div');
    badge.id = 'kr-offline-pill';
    badge.setAttribute('role', 'status');
    badge.style.cssText =
      'position:fixed;left:12px;bottom:12px;z-index:990;background:#481332;color:#fff;font:600 12.5px/1.3 system-ui,sans-serif;padding:8px 13px;border-radius:999px;box-shadow:0 6px 20px rgba(72,19,50,.28);border:1px solid #9d4172;';
    badge.textContent = 'Çevrimdışı mod · Önbellekteki araçlar yerel çalışıyor';
    document.body.appendChild(badge);
  }

  window.addEventListener('online', syncOnlineBadge);
  window.addEventListener('offline', syncOnlineBadge);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncOnlineBadge);
  } else {
    syncOnlineBadge();
  }
})();
