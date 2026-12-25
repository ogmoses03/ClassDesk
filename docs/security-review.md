# ClassDesk security review

Date: 15 Dec 2026. Scope: Next.js app, Supabase database (project `obeieamshhbogtrzhnbb`), Vercel deployment.

## 1. Threat model
Attacker: a skilled student who knows the code (the repo is public), holds the public Supabase key and has a valid Google login of their own. Goals considered: read other people's data (phones, matric numbers, chats), act as a rep or admin, post fake notices, take the app down, take over or squat on other students' identities, guess class codes to join classes.

Rule followed: nothing depends on secrecy. Every protection is enforced by the database (row-level security, column privileges, checked functions), not by the screen.

## 2. What was tested (live, simulating a student login and an anonymous visitor)
All in a transaction that was rolled back, using the real `authenticated` and `anon` roles.

| Attack | Result |
|---|---|
| Read phone number, matric number or matric_normalized of anyone (including self) via table API | Denied (column privilege) |
| Read other people's profiles, class codes, rep assignments, rep chat, flags, transfers, rep status | 0 rows |
| Read other students' conversations | Only own rows |
| Insert a rep assignment directly | Denied |
| Change own class, status, block, phone or matric via table API | Denied |
| Post a notice or FAQ as a student (own class, or university-wide) | Blocked by row-level security |
| Edit or delete notices and FAQs | 0 rows affected |
| Change classes, faculties, universities, promotion settings | Denied |
| Call `notify`, `rate_hit`, `generate_class_code`, `promote_students_internal` | Denied |
| Call admin functions (students list, delete student, set block, promote) | Refused ("Only the Super Admin") |
| Flag or remove the Super Admin or a rep | Refused |
| Send in a rep chat, regenerate a class code, reply to or close someone else's question | Refused |
| Read a student's phone through `inquiry_student_contact` for a question not addressed to you | 0 rows |
| Anonymous visitor: any table, any function except `landing_stats` | Denied |
| Brute-force class codes from a new account | 8 wrong guesses, then locked out for 15 minutes |
| 5000-character message | Refused with a clear message |

## 3. Findings and fixes
**Fixed in migration 010 (database)**
- Class codes were generated with `random()` (not secure). Now uses secure random bytes without bias. **All 35 class codes were rotated.**
- No throttle on class-code guessing, phone-number probing, rep requests, questions, rep chat, transfers, flags. Added a `rate_limits` table and internal checks. Wrong class-code or duplicate phone/matric attempts are counted even though the call "fails" (these functions now return a message instead of raising an error, because a raised error would also undo the attempt counter).
- Any class rep or assistant could flag or remove other reps and the Super Admin in their class. Now only the Super Admin can act on reps and admins.
- A class rep who transferred out of a class kept that class's rep powers until the next promotion. Approving a transfer now revokes class-level rep roles.
- Trigger and helper functions were callable by `anon`. Revoked.
- Table-write privileges removed from `authenticated` on universities, faculties, departments, classes, rep_assignments (insert) and promotion_settings (insert and delete). The Super Admin still manages these through the SQL editor.
- Stale 4-argument `can_read_scope` removed.
- New functions and tables are no longer exposed to the public API by default (default privileges changed).
- Added `admin_delete_student` (and a button in Admin, Students) so a squatter can be removed and the matric or phone freed.
- FAQ search input is capped at 100 characters and wildcard characters are escaped.
- Longer, friendlier length checks added to inquiry, status and FAQ-publish functions (the table already had hard limits).
- Nightly job `classdesk-rate-limit-cleanup` clears old throttle rows.

**Fixed in the app**
- Security headers (CSP, frame blocking, nosniff, referrer policy, permissions policy, HSTS), production only.
- `safePath()` for every redirect, `cleanId()` for every id from a form, `dbMessage()` so raw database errors never reach the screen, `cleanBanner()` for `?error=` text.
- Sign-out only accepts requests from our own site.
- Email sign-up, log-in and resend actions refuse unless `NEXT_PUBLIC_EMAIL_AUTH=true`.
- Dependabot weekly updates.
- No secrets in the repo; the only script injected as HTML is the static theme script.

## 4. Residual risks (accepted or for later)
- **Matric squatting cannot be fully prevented** without an official student list. Mitigation: Admin can delete the squatter; failed claims are throttled. Plan: validate matric numbers against a real list.
- **Several Google accounts**: a determined person can make many accounts and each gets its own throttle allowance. Class-code guessing is still impractical (about 887 million codes per class).
- **Removed students can rejoin any class in the university** with a valid code (by design). The Super Admin can see removals.
- **Reps can read the phone number of any student who messages them** (by design, needed to call). Reps are approved by the Super Admin.
- **Landing page statistics** call the database on each visit. A flood of visits could add load. Use Vercel Attack Challenge Mode if it happens.
- **Free plan**: no point-in-time recovery, project pauses after inactivity. Take a manual backup before big changes.
- Supabase's `statement_timeout` (8 seconds) protects the database from slow queries.
- Performance notes (not security): 14 foreign keys without indexes and 6 unused indexes. Fine at pilot size; revisit past a few thousand users.

## 5. Owner checklist (dashboard settings)
1. **Supabase, Authentication, Sign In / Providers, Email: turn the Email provider OFF.** Keep "Allow new users to sign up" ON (it also controls Google sign-up; turning it off locks out every new student).
2. Authentication, URL Configuration: Site URL `https://classdesk-app.vercel.app`; remove localhost and Codespaces entries from Redirect URLs before launch.
3. Authentication, Sessions/Rate Limits: leave defaults; check "Detect and revoke potentially compromised refresh tokens" is on.
4. Project Settings, Data API: Exposed schemas should be `public` only.
5. Google Cloud: keep the OAuth consent screen published; authorised redirect URI is the Supabase callback.
6. Vercel: keep Deployment Protection on previews. `NEXT_PUBLIC_SITE_URL` is set (15 Dec 2026).
7. Supabase, Realtime, Settings: turn OFF "Allow public access" so only private channels work (live updates use private channels).
8. Add a privacy policy and terms page (names and phone numbers are collected; consider the Nigeria Data Protection Act).

## 6. Incident runbook
- **Spam or attack on the site**: Vercel, project, Firewall, turn on Attack Challenge Mode. Check Runtime Logs.
- **A student is abusing**: Admin, Moderation (pause) or Admin, Students (delete account).
- **Someone guessed or leaked a class code**: the class rep taps Regenerate on Overview. Existing members are unaffected.
- **A rep account is compromised**: Admin, Requests, remove the rep. The person's sessions end at the next refresh; ask them to change their Google password.
- **Suspected data leak**: Supabase, Logs, API and Postgres logs; rotate the publishable key only if needed (Project Settings, API Keys); tell affected students.
- **Restore**: free plan has no automatic point-in-time recovery. Export tables from the SQL editor regularly.

## 7. Added after the first review (live updates and phone alerts)
- **Live updates** (migration 013): `realtime.messages` lets each person receive only their own `user:<id>` channel and nobody can broadcast. Signals carry no message text. Bulk events are never signalled.
- **Phone alerts** (migration 014): `push_subscriptions` is unreadable through the public API. Phones register through `save_push_subscription`, which accepts only the real push services (Google, Mozilla, Apple, Microsoft), so nobody can make our server call an address of their choosing, and is rate limited (20 an hour, 5 phones per person).
- The alert sender (`/api/push/send`) accepts calls only with a shared secret (kept in Vercel as a hidden value and in the database vault). Phone lookups and clean-up go through database functions that check the same secret, so the app never holds a master database key.
- The VAPID private key lives only in Vercel (hidden value). Rotating it: generate a new pair, replace `VAPID_PRIVATE_KEY` and `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, redeploy; everyone must turn alerts on again.
- Alert text appears on lock screens. Alerts travel encrypted through Google/Apple/Mozilla. People can hide previews in their phone's notification settings.

## 8. Dependency updates (Dependabot)
Dependabot proposes updates as pull requests, and each builds a preview on Vercel. A proposal to jump TypeScript 5.9 to 7.0 failed its preview build (Next.js 15 could not load `next.config.ts`). Production was never affected because only merged changes reach production. Rule: never merge major-version proposals, or `@supabase/ssr` minor steps, without testing. `.github/dependabot.yml` now ignores major versions, runs monthly and opens at most 3 proposals.

## 9. Identity numbers are not collected
A matric/JAMB registration number field was built (migrations 015 and 016) and then removed on purpose for privacy (migration 021: columns, functions and the stored values were deleted). ClassDesk now holds only name, phone number (unique), class and Google email. Consequences: no "squatting on someone's matric" risk and less sensitive data to protect, but ClassDesk cannot verify that someone is really enrolled beyond the class code and a unique phone number. If verification is ever needed, prefer matching against an official list held by the university over collecting more numbers.

## 10. Operating safeguards added before launch
- **Backups:** encrypted nightly database copy via GitHub Actions (`.github/workflows/backup.yml`). The repository is public, so the file is encrypted (AES-256) before it is stored; the passphrase and database connection string live only in GitHub secrets. Treat the passphrase like a master key.
- **Error log:** `error_log` is unreadable through the public API. Signed-in people can add reports (20 an hour each); only the Super Admin can read them (`admin_recent_errors`). Reports hold the page, the error text, the account id and browser type, and are deleted after 30 days.
- **Health alerts:** `check_system_health()` runs every 15 minutes (pg_cron) and sends the Super Admin an in-app and phone alert for: database over 80% of its limit, failing phone alerts, many wrong class-code attempts, and error spikes. Each kind is rate-limited so it cannot spam.
- **`/api/health`** returns only `{ ok }` and response time, for uptime monitors.
- **Privacy Policy and Terms** pages added (`/privacy`, `/terms`) and linked from sign-in and the join form. They are drafts for legal review.

## 11. Editing and deleting faculties and departments (migrations 023 and 024)
Only the Super Admin can create, rename or delete them (`admin_create_faculty`, `admin_add_departments`, `admin_rename_faculty`, `admin_update_department`, `admin_delete_department`, `admin_delete_faculty`); the table-write privileges stay revoked. Deleting a class would cascade to its notices, FAQs, rep roles and rep chat, so the delete functions refuse unless nothing depends on the department or faculty (`admin_department_usage` lists what is in the way). A department code can change only while it has no students. All changes are rate limited and run as one all-or-nothing step.

## 12. Feedback and error reports (migration 025)
`feedback` is unreadable through the public API; people send with `submit_feedback` (signed-in only, 5 an hour, 5 to 2000 characters), read only their own with `my_feedback`, and only the Super Admin can list, reply or change status. It stores the page and browser type the message came from. Rows are deleted with the account. Replies create a notification for the sender.
A bare "Script error." in the error log is not from ClassDesk's own code (it comes from a browser add-on, translation tool or a network that injects scripts); it is now ignored, and other errors record the file and line.
