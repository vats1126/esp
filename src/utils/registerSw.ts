import { isNativePlatform } from './native';

/**
 * Registers the app-shell service worker strictly in production WEB builds.
 * Skips registration inside packaged Capacitor native apps so the APK always
 * serves its locally bundled assets without stale PWA cache interference.
 */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD) return;
  if (isNativePlatform()) return;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Non-fatal: app works normally without SW support.
    });
  });
}
