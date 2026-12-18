# Phone alerts (web push)

**Flow.** A notification row is created (a reply, a new question, a rep message...) -> a database trigger (`push_on_notification`, migration 014) checks the person turned alerts on and the kind is on the allow-list -> `pg_net` calls `POST /api/push/send` with the shared secret -> the route looks up the person's phones (`push_targets`) and sends an encrypted alert with the `web-push` library -> the phone's service worker (`public/sw.js`, `push` event) shows it; tapping opens the right screen (`notificationclick`).

**Kinds that send alerts:** inquiry, inquiry_answered, rep_chat, rep_request, rep_access, moderation, transfer, notice (urgent notices only), system (health alerts to the Super Admin), test. Anything else (for example bulk promotion notices) deliberately does not, so thousands of alerts are never fired at once. Add a kind by editing the trigger's `when (...)` list.

**Quiet hours / timed status:** quiet reps do not get a notification row, so they get no alert either. Alerts resume automatically when the timer ends.

**Phone support**
- Android (Chrome, Samsung Internet, Firefox): works in the browser and as an installed app.
- iPhone / iPad (iOS 16.4 or newer): ONLY when ClassDesk is added to the Home Screen and opened from there. Alerts cannot be turned on from a Safari tab. Permission must be requested by a tap, which is how the card works.
- If a person denies permission, they must re-allow it in phone Settings.
- Alerts need internet on the phone; they arrive within seconds. If a phone is off, alerts wait up to 24 hours.

**Env vars (Vercel):** `NEXT_PUBLIC_VAPID_PUBLIC_KEY` (all), `VAPID_PRIVATE_KEY`, `PUSH_WEBHOOK_SECRET`, `VAPID_SUBJECT` (production). The same secret is in Supabase Vault as `push_webhook_secret`.

**Limits to remember:** Vercel Hobby functions and Supabase free plan are enough for thousands of alerts a day. The route is called once per notification. If the free plan ever pauses the project, alerts pause too.

**Urgent notices:** posting (or later switching on) Urgent creates one alert for the audience, once per notice, excluding the author. At most 5 alerting urgent notices per author per hour (the notice still posts). Normal notices never alert.

**Not built yet:** an app-icon unread badge, per-person "hide message preview" setting.
