/* ============================================================
   PWA.JS — Service Worker Registration + Install Prompt
   Portfolio | Shyam Kishor Sah
   ============================================================ */

/* ── Service Worker Registration ─────────────────────────── */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registration) => {
        console.log('[PWA] Service Worker registered. Scope:', registration.scope);

        // Notify the user if a new version is waiting
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker?.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('[PWA] New content available — reload to update.');
            }
          });
        });
      })
      .catch((error) => {
        console.error('[PWA] Service Worker registration failed:', error);
      });
  });
}

/* ── beforeinstallprompt — Custom Install Button ─────────── */
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  // Prevent the default mini-infobar on mobile Chrome
  e.preventDefault();
  deferredPrompt = e;

  const btn = document.getElementById('pwa-install-btn');
  if (btn) {
    btn.classList.remove('pwa-install-btn--hidden');
    btn.setAttribute('aria-hidden', 'false');
    console.log('[PWA] Install prompt ready — button visible.');
  }
});

function triggerPwaInstall() {
  if (!deferredPrompt) return;

  deferredPrompt.prompt();

  deferredPrompt.userChoice.then((choiceResult) => {
    if (choiceResult.outcome === 'accepted') {
      console.log('[PWA] User accepted the install prompt.');
      hidePwaInstallBtn();
    } else {
      console.log('[PWA] User dismissed the install prompt.');
    }
    deferredPrompt = null;
  });
}

function hidePwaInstallBtn() {
  const btn = document.getElementById('pwa-install-btn');
  if (btn) {
    btn.classList.add('pwa-install-btn--hidden');
    btn.setAttribute('aria-hidden', 'true');
  }
}

// Hide the button once the app is installed
window.addEventListener('appinstalled', () => {
  console.log('[PWA] App installed successfully.');
  hidePwaInstallBtn();
  deferredPrompt = null;
});
