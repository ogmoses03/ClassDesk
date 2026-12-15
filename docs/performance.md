# ClassDesk speed notes

Goal: every tap feels instant, like WhatsApp. Rules we follow:

1. **Never wait on the network to show something.** Every screen has a `loading.tsx` skeleton, the tapped tab lights up immediately, and a thin progress line starts on every in-app link tap.
2. **One database trip per page frame.** `app_shell()` (migration 011) returns profile, reps, unread counts, rep roles and admin flag together. Pages share it through `lib/shell.ts`. Do not add per-layout queries; add the field to `app_shell()` instead.
3. **Check login locally.** `lib/auth.ts` and the middleware use `getClaims()` (verifies the signed token on our server, no trip to Supabase).
4. **Server next to the database.** `vercel.json` pins functions to London (`lhr1`), matching Supabase eu-west-2.
5. **Reuse what was just seen.** `staleTimes.dynamic = 30s` keeps visited screens; `RefreshIfStale` quietly fetches the newest copy when a cached screen is a few seconds old.
6. **Open instantly.** The installed app opens `/dashboard`; the service worker shows the saved copy at once (students only) and refreshes it in the background. Caches are versioned per release (`/sw.js?v=<commit>`).
7. **Keep server calls off the tap path.** Server actions queue in front of page changes, so `ReadOnVisit` only calls the server when the screen you opened is one an unread notification points to.
8. Landing-page numbers are cached for 5 minutes for everyone.

When adding a page: give it a skeleton, fetch independent data with `Promise.all`, and never `await` one query after another unless the second needs the first.
