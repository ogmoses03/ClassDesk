/* ClassDesk service worker.
 *
 * What it does:
 *  - Keeps the app's build files so ClassDesk opens fast and works on weak data.
 *  - Saves the Updates and FAQs pages after you open them, so you can read them offline.
 *  - Shows a calm "You are offline" page when something has not been opened before.
 *
 * What it never does:
 *  - It never saves conversations with reps, the rep workspace, the admin panel, notifications,
 *    profile details or anything that is sent to the server.
 *  - Signing in or out clears every saved page, so nothing carries over to the next person
 *    who uses the same phone.
 */

const VERSION = "v1";
const STATIC_CACHE = `classdesk-static-${VERSION}`;
const PAGE_CACHE = `classdesk-pages-${VERSION}`;
const OFFLINE_URL = "/offline";

// Only these exact pages (no search text) are ever saved for offline reading.
const SAVEABLE_PAGES = ["/dashboard", "/dashboard/faqs"];

async function precacheOfflinePage() {
  const cache = await caches.open(STATIC_CACHE);
  const response = await fetch(OFFLINE_URL, { cache: "reload" });
  if (!response.ok) return;
  await cache.put(OFFLINE_URL, response.clone());

  // Keep the styles and scripts the offline page needs, so it looks right without data.
  const html = await response.text();
  const assets = Array.from(new Set(html.match(/\/_next\/static\/[^"'\s)\\]+\.(?:css|js)/g) || []));
  await Promise.all(assets.map((asset) => cache.add(asset).catch(() => undefined)));
  await cache.add("/icons/icon-192.png").catch(() => undefined);
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheOfflinePage().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("classdesk-") && key !== STATIC_CACHE && key !== PAGE_CACHE)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "CLEAR_SAVED_PAGES") event.waitUntil(caches.delete(PAGE_CACHE));
});

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function handleNavigation(request, url) {
  const saveable = SAVEABLE_PAGES.includes(url.pathname) && url.search === "";

  try {
    const response = await fetch(request);
    // Only keep a normal, signed-in page. Redirects (for example to the login page) are not saved.
    if (saveable && response.ok && response.type === "basic" && !response.redirected) {
      const cache = await caches.open(PAGE_CACHE);
      await cache.put(url.pathname, response.clone());
    }
    return response;
  } catch (error) {
    if (saveable) {
      const saved = await caches.match(url.pathname, { cacheName: PAGE_CACHE });
      if (saved) return saved;
    }
    const offline = await caches.match(OFFLINE_URL, { cacheName: STATIC_CACHE });
    return offline || Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Signing in or out: forget every saved page.
  if (url.pathname.startsWith("/auth/") || url.pathname === "/login" || url.pathname === "/signup") {
    event.waitUntil(caches.delete(PAGE_CACHE));
    return;
  }

  if (request.method !== "GET") return;

  // Build files and icons never change for a given address, so serve them from the phone.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request, url));
  }
});
