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

## Scaling notes (planning for about 2,000 users)
- Database load is modest: even if most of a 2,000-student faculty opens the app within minutes of an urgent notice, that is only a few requests per second. The shared page-frame call (`app_shell`) and the feed queries are index-backed.
- Notices and FAQs are fetched with an explicit "my class / my faculty / university-wide" filter (row-level security still decides what is visible). Partial indexes back the university-wide path. Keep this pattern for any new list: tell the database where to look, never rely on row-level security alone to narrow a big table.
- Private data cannot be shared between users from a cache, so speed comes from: fewer trips, a nearby server, client-side reuse and instant skeletons.
- Supabase Realtime limits (free plan): 200 concurrent connections, 100 messages/second. Pro: 500 connections. Do not connect every student all the time. Connect only inside a chat room or the rep inbox, and refresh other screens when the app returns to the foreground.
- Free-plan risks before launch: the project pauses after inactivity and has no point-in-time backups. Consider Pro ($25/month) before 2,000 users arrive.
- To measure real speed, enable Vercel Speed Insights and watch p75 time-to-first-byte per page.

## Timed status
`rep_status.until_at` stores when busy / quiet hours end. `get_my_reps()` reports "Active" automatically once it has passed (worked out at read time, so no scheduled job and no lag). Alerts (`notify_inquiry_staff`, `send_rep_message`) follow the same rule.

## Live updates (built for the Supabase free plan)
**How it works.** Database triggers (migration 013) call `live_signal()` when a question gets a new message or changes status, or a rep-chat message is posted. The signal goes to the people involved (never the sender) on a private channel `user:<their id>` and contains only "something changed". The open screen (`components/live-sync.tsx`) then refreshes itself the normal, access-checked way. No message text ever travels over the live channel.

**Free-plan limits and how we stay under them** (Supabase Realtime, free: 200 concurrent connections, 100 messages/second, 100 channel joins/second):
- A connection exists only while the person is inside a chat or the rep inbox AND the screen is on. It is released 20 s after the screen goes off, and when they leave the chat.
- Realistic peak is tens, not hundreds, of connections. If the 200 limit is ever reached, the extra people's chats refresh every 12 s instead (still works, just not instant).
- Only chat and inquiry events are signalled. Bulk events (for example nightly promotion) are deliberately NOT signalled, because thousands at once would exceed 100 messages/second.
- Everything else (Updates, FAQs, Alerts, rep status) refreshes when you return to the app after more than 15 s away, or when the network returns.

**Security.** `realtime.messages` allows each person to receive only their own `user:<id>` topic. There is no insert policy, so phones cannot broadcast. Dashboard setting to add: Realtime, Settings, turn OFF "Allow public access" (private channels only).

**Known limits**
- Live only while the app is open and on screen. Closed or sleeping app: nothing arrives until you open it (that is what push notifications are for).
- Needs WebSockets: fine on current iPhone Safari (iOS 15+), Chrome, Samsung Internet and installed home-screen apps. On bad networks it reconnects by itself and catches up.
- No typing indicators or "seen" ticks (presence is capped at 20 messages/second on the free plan).
- Supabase creates today's message partition the first time someone connects. Before the first-ever connection, signals are silently skipped (saving a message is never affected).
- A hostile student could open many connections to fill the 200 limit. Effect: other chats fall back to 12-second refresh, nothing breaks.

## Opening the app (iPhone launch)
- Branded splash screens (`public/splash`, registered in `app/layout.tsx`) replace the blank black screen iPhones show while a Home Screen app starts. They only apply to apps added to the Home Screen AFTER this release (remove and re-add).
- `app/loading.tsx` paints a navy logo screen immediately, so the phone never waits on a blank page while the signed-in page is prepared.
- Students open on a saved copy of Updates; reps are sent straight to a saved copy of their inbox (the service worker redirects `/dashboard` to `/rep/inbox` when the app is launched, no server trip), then the page refreshes in the background.
- **iPhone launch height bug (WebKit 301108 / 254868 / 313800):** with a see-through status bar and `viewport-fit=cover`, iOS launches Home Screen apps one status-bar short (pale band, nav bar floating high until the first drag). Fixed by sizing `html, body` to `100vh` in standalone mode (`app/globals.css`). Do NOT try to measure and shift fixed elements in JavaScript: the missing strip cannot be drawn on, and the value goes stale without any event.

## "This may already be answered" popup
`suggest_answers(text)` (migration 016) searches FAQs and updates from the last 120 days that the student may see. It needs at least two meaningful words in the typed text and a result must share at least half of them (minimum two), so loosely related items stay quiet. It matches shared words, not meaning, so FAQ questions should be written in the words students use.

## Cold start without a blank screen
- `public/launch.html` (navy + logo) is saved by the service worker and shown the instant the installed app opens on `/dashboard` (only when no ClassDesk window is open yet). It reads `cd-home` from localStorage (written by `SavePages`) and hands over to `/rep/inbox` or `/dashboard`, where the saved copy (or the network) takes over.
- The login-check middleware now runs on the Edge runtime (no separate cold-starting server function per request).
- If a cold start is still slow, the remaining time is the server waking up (Vercel Hobby has no warm instances): check Speed Insights and Vercel runtime logs.

## Rep inbox at scale
- `rep_inbox` (migration 018) finds the page of conversations first, from index `inquiries_inbox_idx`, then looks up student/class/latest message for just those 30 rows. Cost no longer grows with history. Measured with 6,000 conversations: Resolved 158 ms -> 9 ms (Pending 32 -> 10 ms). Keyset paging (`p_after_at`, `p_after_id`, `p_limit`, max 60) powers "Show older".
- The first page of every tab (Pending, Answered, Resolved, All) is loaded together in parallel, so switching tabs is instant and never replaces the screen with a skeleton (`app/rep/inbox/inbox-client.tsx`). The topic filter shows what is already loaded immediately and confirms with the server. The URL is updated with `history.replaceState`, so refreshes and closing a conversation keep you on the same tab.
- Live refreshes replace the first page but keep older pages the rep already loaded.
- Pattern for any long list: select the page of ids from an indexed table first, join details afterwards, never `limit` after the joins.

## One chat per student per rep (migration 019)
- An `inquiries` row is now the whole chat between one student and one rep role (unique on `student_id, recipient`). A new message from either side continues it: a student's message sets it back to Pending (and refreshes `pending_since`), a rep's reply sets it to Answered (also when it was Resolved). Old duplicate conversations were merged in time order (nothing deleted except the empty shells).
- Ordering: Pending = longest waiting first (`pending_since`); Answered / Resolved / All = latest activity first (`last_activity_at`, kept up to date by triggers). `rep_inbox` returns `sort_at` and uses it as the paging cursor.
- Rules now: no "3 open conversations" cap (it can never exceed the 3 rep roles), no one-follow-up cap. Kept: no more than 5 unanswered messages in a row, blocks/pauses, alumni cannot send, rate limits. A short reply such as "ok" is fine inside an existing chat; the first message to a rep must still be a proper question (5+ characters).
- The topic tag shows the latest topic; it changes only when a Resolved or Answered chat is reopened with a different topic selected.

## Reachability (vercel.app blocked on some networks)
If a network cannot open `*.vercel.app` (while vercel.com still works) the cause is the provider's DNS or filtering, not the app. Test: other network, other DNS (1.1.1.1 / 8.8.8.8). Fix path: custom domain first; if the block is on Vercel's IP addresses, put Cloudflare in front of the domain.
