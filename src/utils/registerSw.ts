/**
 * Registers the app-shell service worker strictly in production builds.
 * Avoids interfering with Vite dev server or causing reload loops.
 */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD) return;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Non-fatal: app works normally without SW support.
    });
  });
}
