# ClassDesk launch checklist

Read top to bottom. Do each phase fully before starting the next. "You" = the owner. Click paths are written for a phone.

## What is already done (verified)
- Security: hostile-student tests, rate limits, class-code lockouts, private data hidden from the public API (see `docs/security-review.md`).
- Speed: server in London next to the database, one-trip page frame, instant tabs, paged inbox (9 ms with 6,000 chats), saved launch screen (see `docs/performance.md`).
- Live updates and phone alerts built to stay inside free-plan limits (`docs/push-notifications.md`).
- Encrypted nightly backup workflow (`docs/backups-and-restore.md`), Privacy Policy and Terms pages (`/privacy`, `/terms`), error reporting, health page (`/admin/health`), health endpoint (`/api/health`) and automatic phone alerts to you when something looks wrong.

## What no one has proven yet
There has been no full-app load test and no automated tests. Android alerts and live message delivery have not been confirmed on real phones. The pilot in Phase 1 is how these get proven safely.

---

## Phase 0. Before you invite anyone (about 1 hour)

### A. Login settings (Supabase)
Open supabase.com, project **classdesk**.
1. **Authentication**, **Sign In / Providers**, **User Signups**: **Allow new users to sign up = ON.** (If this is OFF, nobody new can join, including with Google.)
2. Same page, **Email** provider: turn it **OFF** (Google only).
3. **Authentication**, **URL Configuration**: Site URL = `https://classdesk-app.vercel.app`. Under Redirect URLs keep only the production address; delete localhost and any Codespaces or wildcard entries.
4. **Realtime**, **Settings**: turn **OFF** "Allow public access".
5. Do not enable "Allow anonymous sign-ins" or "manual linking".

### B. Google sign-in
1. console.cloud.google.com, your project, **APIs & Services**, **OAuth consent screen** (or "Google Auth Platform", **Audience**).
2. Publishing status must be **In production**, not "Testing". In Testing, only 100 named test users can sign in and sign-ins expire after 7 days. Press **Publish app**.
3. Scopes should be only the basic ones (email, profile, openid). Basic scopes need no Google review.
4. The sign-in screen will show a Supabase address until you have a custom domain. That is normal, and is the main reason to buy a domain before the full launch.

### C. Backups
Follow `docs/backups-and-restore.md` (2 secrets in GitHub, run the workflow once, check the green tick). Download one backup and prove you can decrypt it. Keep the passphrase somewhere other than your phone.

### D. Watching
1. **Better Stack** (betterstack.com, Uptime): **Monitors**, **Create monitor**.
   - URL to monitor: `https://classdesk-app.vercel.app/api/health`
   - Check type: expected status code **200**, or a keyword check for `"ok":true` (the page answers `{"ok":true,...}` when the website AND the database are fine).
   - Check frequency: the shortest your plan allows. Alerts: email and the Better Stack phone app.
   - If you already made a monitor, open it and confirm it points at `/api/health`, not just the home page (the home page can load while the database is down).
2. Better Stack, **Heartbeats**: create the backup heartbeat described in `docs/backups-and-restore.md`.
3. In the app, Admin, **Health**: bookmark it. You also receive a phone alert for: database nearly full, phone alerts failing, many wrong class-code attempts, app errors spiking.
4. Vercel, project **classdesk**, **Speed Insights**: confirm it is Enabled.

### D2. Feedback
Students and reps can send bug reports, feature ideas and comments from **Profile, Help and feedback** (reps also from Overview, and the error screen links to it). You get an in-app and phone alert for each one, see them in Admin, Requests, **Feedback** (new ones are counted on the button), and can reply: the person gets a notification and sees your reply under "Your messages". Each person can send 5 an hour.

### E. Legal
1. Vercel, project, Settings, **Environment Variables**: add `NEXT_PUBLIC_CONTACT_EMAIL` (an address you read) and `NEXT_PUBLIC_OPERATOR_NAME` (your name or organisation). Redeploy.
2. Open `/privacy` and `/terms` and read them. They are plain-language drafts written from what the app really does. **Have someone with legal knowledge (ideally familiar with the Nigeria Data Protection Act 2023) review them before the full launch.** Also consider whether you must register with the Nigeria Data Protection Commission as a data controller (ask the reviewer).
3. ClassDesk does **not** collect a matric number, JAMB registration number or any ID number (removed on purpose, for privacy). It collects only name, phone number, class and Google email.

### F. Plans
Decide before Phase 2. Roughly: Supabase Pro (daily backups, no pausing, more live connections) and Vercel Pro (commercial use). Check current prices on their pricing pages. At minimum upgrade Supabase before the full launch. Then update the database size limit the health check uses: `update public.system_settings set value = 8000 where key = 'db_limit_mb';` (value in MB; Pro includes 8 GB).

### G. Real-phone test (you, on an iPhone and an Android phone)
Tick every line:
- [ ] Sign in with Google, join with a class code, see Updates.
- [ ] Ask a rep something; the rep replies; the student sees it live in the chat.
- [ ] Close the app completely, have the rep reply, an alert arrives and opens the right chat.
- [ ] Post an Urgent notice; students in that class get an alert.
- [ ] Switch off data; the app still opens and shows saved Updates.
- [ ] Open the installed app twice from fully closed: a navy launch screen appears quickly and the nav bar sits correctly.
- [ ] Rep inbox: switch Pending, Answered, Resolved instantly; "Show older" works.

---

## Phase 1. Pilot: one class (50 to 100 students, 1 to 2 weeks)
How: give out only the class code of **one class** (for example Software Engineering Part 1). Nobody else can join without a code.
Every day, 2 minutes: Admin, **Health** (errors, database size, alert failures), Vercel, **Speed Insights** (load times), and any messages from reps.
Move on only if:
- [ ] no error spikes, no phone alert on your phone about a problem
- [ ] alerts reached both iPhones and Androids
- [ ] pages open fast on real phones (Speed Insights looks healthy)
- [ ] reps say it saves them time and nothing confusing came up
- [ ] no one reported seeing someone else's information

## Phase 2. One faculty (about 2,000 users)
Upgrade the plans first (section F). Give out the class codes faculty by faculty over a few days, not all at once: the first day many people sign up and that is when problems show. Watch Health closely for the first 3 days. Tell reps how to use the inbox (one chat per student).

### Bringing a new department or class in (repeat for each)
Use Admin, **Faculties**: it groups every department under its faculty (tap a department to open its Parts 1 to 5) with each class's code, Class Rep, assistants and student count. To bring in a new faculty or department, use **Add a faculty** (type the faculty name, then one department per line as `Name, CODE`) or **Add departments to this faculty**; each department automatically gets Parts 1 to 5 and a class code for each. Made a mistake? Open the faculty or department and use **Rename / Edit** (a department's code can be fixed only while it has no students) or **Delete** (only works when it is completely empty: no students, chats, reps, notices or FAQs; otherwise it tells you what is in the way).
1. **Pick the rep first.** Choose a trusted, active student for each Part (a Class Rep is one per department and part). Don't hand out a class's code before it has a rep: students would be told "There is no verified rep for this yet".
2. **Give the rep candidate the code.** Admin, Faculties, **Copy code** for that class, and send it to them privately.
3. **They join and request.** They sign in with Google, join with the code, then Profile, **Request rep access**, Class Rep.
4. **You approve** in Admin, **Requests**. Check Admin, Faculties: the class now shows its rep.
5. **The rep invites the class.** The rep copies the code from their Overview and shares it with classmates (students can also share it from their Profile). Optionally approve up to 2 Assistant Class Reps.
6. **Faculty Rep:** there is one per faculty (needed for questions to the Faculty Rep and for faculty-wide notices). Someone must request it on their Profile and you approve it. Until then, students who choose "Faculty Rep" see that no rep is available.
7. If a code spreads where it shouldn't, the rep taps Regenerate on Overview. Existing members are unaffected.

### Check every network before the faculty-wide launch
Some internet providers block or break `vercel.app` addresses. Have a few people test on MTN, Airtel, Glo and 9mobile (mobile data) and a few common Wi-Fi networks. If any fails, a custom domain (and possibly Cloudflare in front) becomes a launch requirement. See `docs/performance.md`.

## Phase 3. Everyone else
Repeat per faculty. Before adding other universities, buy a domain and set up a custom email sender and Google brand verification.

---

## Emergency brakes (use calmly, in this order)
1. **Stop new people joining:** Supabase, Authentication, Sign In / Providers, User Signups, **Allow new users to sign up = OFF**. Existing users are unaffected. Turn it back ON afterwards.
2. **Someone guessing or leaking class codes:** the class rep taps Regenerate on Overview. Existing members are fine.
3. **Under attack or overloaded:** Vercel, project, **Firewall**, **Attack Challenge Mode**.
4. **A bad release:** Vercel, project, **Deployments**, open the last good one, **Promote to Production** (instant rollback).
5. **A broken database change or data loss:** restore from backup (`docs/backups-and-restore.md`).
6. **A rep misusing information:** Admin, Requests, remove the rep.

## Limits to remember
- Free Supabase: 200 live connections, pauses after inactivity, no backups. Free Vercel: for non-commercial use.
- With no ID number collected, ClassDesk cannot check that someone really belongs to a class beyond the class code and a unique phone number. Reps can remove anyone who should not be there, and you can delete accounts in Admin, Students.
- Alerts need the person to turn them on, and on iPhone only work for the Home Screen app.
- Everything is run by one person. Share the passphrase, the Vercel and Supabase access with one trusted second person, so the app is never stuck waiting for you.
