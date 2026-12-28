/* One-time rescue for installs made before the script cache was fixed.
 *
 * The old worker kept startup code in "notebot-scripts-v2" and refreshed it in
 * the background. After a release those files no longer existed, the host answered
 * with index.html, and that HTML was saved over the working code: the next visit
 * was a blank screen until a hard reload.
 *
 * A blank page can't show the "Update available" card, so this worker doesn't
 * wait to be asked. If the old cache is there it takes over, deletes it and
 * reloads the open pages once. Installs without that cache are never touched and
 * keep the normal prompt. Imported by the generated sw.js (see vite.config.ts). */

const LEGACY_CACHES = ["notebot-scripts", "notebot-scripts-v1", "notebot-scripts-v2"];

async function legacyCaches() {
  const names = await caches.keys();
  return names.filter(name => LEGACY_CACHES.includes(name));
}

self.addEventListener("install", event => {
  event.waitUntil(
    legacyCaches().then(found => {
      // Not awaited: it only settles once this install has finished.
      if (found.length > 0) void self.skipWaiting();
    })
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      const found = await legacyCaches();
      if (found.length === 0) return;
      await Promise.all(found.map(name => caches.delete(name)));

      const windows = await self.clients.matchAll({ type: "window" });
      for (const client of windows) {
        // Not awaited: a navigation waits for this activation to finish.
        void client.navigate(client.url).catch(() => {});
      }
    })()
  );
});
