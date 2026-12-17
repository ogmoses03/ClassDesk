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

// The page registers this file as /sw.js?v=<release id>, so every release gets fresh caches.
const VERSION = (new URL(self.location.href).searchParams.get("v") || "dev").slice(0, 40);
const FRESH_MS = 60 * 60 * 1000; // a saved page is shown instantly for up to an hour, then refreshed in the background
const STATIC_CACHE = `classdesk-static-${VERSION}`;
const PAGE_CACHE = `classdesk-pages-${VERSION}`;
const OFFLINE_URL = "/offline";

// Only these exact pages (no search text) are ever saved for offline reading.
const SAVEABLE_PAGES = ["/dashboard", "/dashboard/faqs", "/rep/inbox"];

const MAX_STATIC_ENTRIES = 250;

// Remembers when a page was saved, so we know whether it is recent enough to show instantly.
async function stamp(response) {
  const headers = new Headers(response.headers);
  headers.set("x-cd-saved-at", String(Date.now()));
  return new Response(await response.blob(), { status: response.status, statusText: response.statusText, headers });
}

function isRecent(response) {
  return Date.now() - Number(response.headers.get("x-cd-saved-at") || 0) < FRESH_MS;
}

// The page tells us where this person starts: students on /dashboard, reps on /rep/inbox.
// That decides which saved page may be shown instantly when the app opens.
async function setHome(home) {
  const clean = home === "/rep/inbox" || home === "/dashboard" ? home : "";
  const cache = await caches.open(PAGE_CACHE);
  await cache.put("/__home", new Response(clean));
}

async function getHome() {
  const hit = await caches.match("/__home", { cacheName: PAGE_CACHE });
  return hit ? await hit.text() : "";
}

async function hasOpenWindow() {
  const windows = await clients.matchAll({ type: "window", includeUncontrolled: true });
  return windows.length > 0;
}

// Fetches the newest copy of a page and keeps it for next time. If we were sent to the login page,
// the session has ended, so every saved page is forgotten.
async function refreshSaved(path) {
  try {
    const response = await fetch(path, { credentials: "same-origin" });
    if (response.redirected) {
      await caches.delete(PAGE_CACHE);
      return;
    }
    if (response.ok && response.type === "basic") {
      const cache = await caches.open(PAGE_CACHE);
      await cache.put(path, await stamp(response.clone()));
      await cacheAssetsFor(response.clone());
    }
  } catch (error) {
    // Offline right now: keep what we have.
  }
}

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
  if (extra <= 0) return;
  // Never remove the pages the app needs to open and to work offline, even though they were saved first.
  const keep = new Set([OFFLINE_URL, "/launch.html", "/icons/logo-mark.png", "/icons/icon-192.png"]);
  const removable = keys.filter((key) => !keep.has(new URL(key.url).pathname));
  await Promise.all(removable.slice(0, extra).map((key) => cache.delete(key)));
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
  // The tiny page shown the instant the installed app opens.
  await cache.add("/launch.html").catch(() => undefined);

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
            await cache.put(path, await stamp(response.clone()));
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
  if (data && data.type === "SAVE_PAGES" && Array.isArray(data.urls)) {
    event.waitUntil(setHome(data.home).then(() => savePages(data.urls)));
  }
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
  const plain = url.search === "";
  const saveable = SAVEABLE_PAGES.includes(url.pathname) && plain;
  const home = plain ? await getHome() : "";

  // The installed app opens on /dashboard. Show a tiny saved launch screen (navy and logo) at once, which then
  // moves on to your real home page. This replaces the blank screen while the server wakes up. Only when no
  // ClassDesk window is open yet, so ordinary navigation and reloads are untouched.
  if (url.pathname === "/dashboard" && plain && !(await hasOpenWindow())) {
    const launch = await caches.match("/launch.html", { cacheName: STATIC_CACHE });
    if (launch) return launch;
  }

  // Opening your home screen: show the saved copy immediately (the screen appears at once, even on slow data)
  // and fetch the newest one in the background. The page then refreshes itself if the copy was old.
  const instant = saveable && (home === "/rep/inbox" ? url.pathname === "/rep/inbox" : home === "/dashboard");
  if (instant) {
    const saved = await caches.match(url.pathname, { cacheName: PAGE_CACHE });
    if (saved && isRecent(saved)) {
      event.waitUntil(refreshSaved(url.pathname));
      return saved;
    }
  }

  try {
    const response = await fetch(request);
    // Only keep a normal, signed-in page. Redirects (for example to the login page) are not saved.
    if (saveable && response.ok && response.type === "basic" && !response.redirected) {
      const cache = await caches.open(PAGE_CACHE);
      await cache.put(url.pathname, await stamp(response.clone()));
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


// ===== Phone alerts =====
// The server sends a small encrypted message; we must always show a notification for it.
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (error) {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = String(data.title || "ClassDesk").slice(0, 80);
  const options = {
    body: String(data.body || "").slice(0, 160),
    icon: "/icons/icon-192.png",
    // Alerts about the same screen replace each other instead of piling up.
    tag: typeof data.tag === "string" ? data.tag : undefined,
    renotify: true,
    data: { url: typeof data.url === "string" ? data.url : "/dashboard" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const raw = event.notification.data && event.notification.data.url;
  // Only ever open pages inside ClassDesk.
  const url = typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\") ? raw : "/dashboard";

  event.waitUntil(
    (async () => {
      const windows = await clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of windows) {
        if (new URL(client.url).origin !== self.location.origin) continue;
        try {
          await client.focus();
          if ("navigate" in client) await client.navigate(url);
          return;
        } catch (error) {
          // Fall through and open a fresh window.
        }
      }
      await clients.openWindow(url);
    })(),
  );
});
