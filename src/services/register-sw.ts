/**
 * Registers the generated service worker. The path is relative to the calling
 * page because the landing page and the game sit at different depths.
 */
export function registerServiceWorker(path: string): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(path).catch(() => {
      // Offline support is optional; the page works without it
    });
  });
}
