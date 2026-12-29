// The worker only exists in production builds. The game also works without
// storage access, such as in a browser that disallows service workers.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/game-worker.js').catch(() => {})
}
