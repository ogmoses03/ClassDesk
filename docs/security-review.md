# ClassDesk security review (in progress)

Status: **part 1 of 2 done (app code).** Part 2 (database audit, migration 010, hostile-student tests) is next.

## Threat model
Attacker: a skilled student with the public Supabase key and their own valid login. Source code is public, so nothing depends on secrecy.

## Fixed in the app (this release)
- Browser security headers (CSP, frame blocking, no MIME sniffing, referrer, permissions, HSTS), production only.
- One `safePath()` for every redirect (rejects `//host`, backslashes, control characters).
- Database errors are no longer shown raw; only messages the database deliberately raised (code P0001) reach the screen.
- `?error=` banners are cleaned and capped at 160 characters.
- Every id coming from a form is checked to be a real UUID before use.
- Sign-out only accepts requests from our own site.
- Email sign-up, log-in and resend server actions now refuse unless `NEXT_PUBLIC_EMAIL_AUTH=true` (hiding the buttons alone did not close them).
- `.github/dependabot.yml` added for weekly dependency updates.
- Repo scan: no secrets committed (the publishable key in `.env.example` is public by design). Only `dangerouslySetInnerHTML` is the static theme script.

## Still to do
See the handoff list: migration 010, rate limits, class-code rotation, RLS and function body audit, active tests, dashboard settings.
