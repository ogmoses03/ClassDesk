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

const VERSION = "v4";
const STATIC_CACHE = `classdesk-static-${VERSION}`;
const PAGE_CACHE = `classdesk-pages-${VERSION}`;
const OFFLINE_URL = "/offline";

// Only these exact pages (no search text) are ever saved for offline reading.
const SAVEABLE_PAGES = ["/dashboard", "/dashboard/faqs"];

const MAX_STATIC_ENTRIES = 250;

// Finds the build files (scripts, styles, fonts) a page needs, in both the <script>/<link> tags
// and the data Next.js embeds in the page. Query strings are dropped: these files are named by their content.
function findAssets(text) {
  const found = text.match(/(?:\/_next\/)?static\/(?:chunks|css|media)\/[^"'\s)\\?]+/g) || [];
  return Array.from(
    new Set(
      found
        .map((item) => (item.startsWith("/_next/") ? item : `/_next/${item}`))
        // Only real files. Anything odd is skipped rather than guessed.
        .filter((item) => /\.(?:js|css|woff2?)$/.test(item) && !item.includes("..")),
    ),
  );
}

// Keeps the static cache from growing forever as new versions of the app are released.
async function trimStatic(cache) {
  const keys = await cache.keys();
  const extra = keys.length - MAX_STATIC_ENTRIES;
  if (extra > 0) await Promise.all(keys.slice(0, extra).map((key) => cache.delete(key)));
}

// Saves every build file the given page needs, so the page can start up with no connection.
async function cacheAssetsFor(response) {
  try {
    const html = await response.text();
    const cache = await caches.open(STATIC_CACHE);
    const assets = findAssets(html);
    await Promise.all(
      assets.map(async (asset) => {
        if (await cache.match(asset, { ignoreSearch: true })) return;
        try {
          const res = await fetch(asset);
          if (res.ok) await cache.put(asset, res);
        } catch (error) {
          // Offline right now. It will be saved next time.
        }
      }),
    );

    // Fonts are named inside the style files, so read those too.
    const styles = assets.filter((asset) => asset.endsWith(".css"));
    await Promise.all(
      styles.map(async (asset) => {
        const css = await cache.match(asset, { ignoreSearch: true });
        if (!css) return;
        const fonts = findAssets(await css.clone().text());
        await Promise.all(
          fonts.map(async (font) => {
            if (await cache.match(font, { ignoreSearch: true })) return;
            try {
              const res = await fetch(font);
              if (res.ok) await cache.put(font, res);
            } catch (error) {
              // Same as above.
            }
          }),
        );
      }),
    );
    await trimStatic(cache);
  } catch (error) {
    // Saving files is a bonus. It must never break the page.
  }
}

async function precacheOfflinePage() {
  const cache = await caches.open(STATIC_CACHE);
  const response = await fetch(OFFLINE_URL, { cache: "reload" });
  if (!response.ok) return;
  await cache.put(OFFLINE_URL, response.clone());

  // Keep the styles and scripts the offline page needs, so it looks right without data.
  const html = await response.text();
  const assets = Array.from(new Set(html.match(/\/_next\/static\/[^"'\s)\\]+\.(?:css|js)/g) || []));
  await Promise.all(assets.map((asset) => cache.add(asset).catch(() => undefined)));
  // The logo and icons are kept too, so the page looks complete without a connection.
  await Promise.all(
    ["/icons/logo-mark.png", "/icons/icon-192.png"].map((asset) => cache.add(asset).catch(() => undefined)),
  );
}

// Fetches the Updates and FAQs pages in the background (while online) and keeps a copy for offline reading.
async function savePages(urls) {
  const cache = await caches.open(PAGE_CACHE);
  await Promise.all(
    urls
      .filter((path) => SAVEABLE_PAGES.includes(path))
      .map(async (path) => {
        try {
          const response = await fetch(path, { credentials: "same-origin" });
          if (response.ok && response.type === "basic" && !response.redirected) {
            await cache.put(path, response.clone());
            await cacheAssetsFor(response.clone());
          }
        } catch (error) {
          // Offline right now: keep whatever was saved before.
        }
      }),
  );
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
  const data = event.data;
  if (data === "CLEAR_SAVED_PAGES") event.waitUntil(caches.delete(PAGE_CACHE));
  if (data && data.type === "SAVE_PAGES" && Array.isArray(data.urls)) event.waitUntil(savePages(data.urls));
});

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

async function handleNavigation(event, request, url) {
  const saveable = SAVEABLE_PAGES.includes(url.pathname) && url.search === "";

  try {
    const response = await fetch(request);
    // Only keep a normal, signed-in page. Redirects (for example to the login page) are not saved.
    if (saveable && response.ok && response.type === "basic" && !response.redirected) {
      const cache = await caches.open(PAGE_CACHE);
      await cache.put(url.pathname, response.clone());
      // Also keep the scripts and styles this page needs, or it cannot start up offline.
      event.waitUntil(cacheAssetsFor(response.clone()));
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
    event.respondWith(handleNavigation(event, request, url));
  }
});
