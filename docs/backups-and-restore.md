# Backups and restoring ClassDesk

## Why this exists
The free Supabase plan keeps **no backups**. If the project were deleted, paused for too long or damaged, everything would be gone.
Paid Supabase plans include daily backups (and optional point-in-time recovery). Until you upgrade, `.github/workflows/backup.yml` makes an **encrypted** copy every night. Keep using it after upgrading: a copy that lives outside Supabase is still valuable.

The copy contains private data (names, phone numbers, messages) and this repository is public, so the file is encrypted with a passphrase **before** it is stored. Without the passphrase it is useless to anyone, including you. **Store the passphrase somewhere safe that is not your phone only** (a password manager, or written down and kept safely).

## One-time setup (about 5 minutes, works on a phone)
1. **Supabase**, open your project, tap **Connect** (top of the page), choose **Session pooler**, and copy the connection string. It looks like `postgresql://postgres.<ref>:[YOUR-PASSWORD]@aws-...pooler.supabase.com:5432/postgres`.
   - Replace `[YOUR-PASSWORD]` with the database password. If you do not know it: Project Settings, Database, **Reset database password** (this does not affect the app, which does not use it).
   - Use the Session pooler (not "Direct connection"): GitHub's servers cannot reach the direct address on the free plan.
2. **GitHub**, open the ClassDesk repository, Settings, **Secrets and variables**, **Actions**, **New repository secret**:
   - Name `SUPABASE_DB_URL`, value: the connection string with your password filled in.
   - Name `BACKUP_PASSPHRASE`, value: a long random phrase (at least 20 characters). **Save it elsewhere too.**
3. Repository, **Actions** tab, **Nightly database backup**, **Run workflow**. Wait for a green tick (about 2 minutes). Open the run and check an artifact called `classdesk-backup` exists.
4. If it fails, GitHub emails you. Open the failed run and send me the first red lines.

## Get warned if a night is missed (recommended)
GitHub switches off scheduled workflows in a repository that has had no activity for 60 days, so backups could stop without anyone noticing. A "heartbeat" prevents that:
1. **Better Stack**, **Heartbeats**, **Create heartbeat**: name `ClassDesk backup`, expected every **1 day**, grace period **3 hours**, alerts to you. Copy its URL.
2. GitHub, repository, Settings, Secrets and variables, Actions, New repository secret: name `BACKUP_HEARTBEAT_URL`, value the URL.
3. Run the backup workflow once. The heartbeat should turn green. From now on, a missed night alerts you.

## Check that a backup really works (do this once, then every few months)
An untested backup is only a hope. On a computer or Codespaces:
1. Download the artifact from a run (it is a zip containing `classdesk-backup-DATE.tar.gpg`).
2. `gpg --output backup.tar --decrypt classdesk-backup-DATE.tar.gpg` (enter the passphrase), then `tar -xf backup.tar`. You should get `public.dump` and `auth.dump`.
3. `pg_restore --list public.dump | head` should list tables like `inquiries` and `profiles`.

## Restoring after a disaster
1. Create a new Supabase project (same region if possible). In Database, Extensions enable `pg_cron`, `pg_net`, `pgcrypto`, `supabase_vault`.
2. Restore the accounts first, then the app data (use the new project's Session pooler string as `$NEW_URL`):
   - `pg_restore --data-only --no-owner --dbname "$NEW_URL" auth.dump`
   - `pg_restore --no-owner --no-privileges --dbname "$NEW_URL" public.dump`
3. Recreate what a dump cannot carry:
   - **Scheduled jobs:** `classdesk-daily-promotion` (`10 0 * * *`, runs the nightly promotion), `classdesk-rate-limit-cleanup` (`20 0 * * *`), `classdesk-health-check` (`*/15 * * * *`) and `classdesk-error-cleanup` (`40 0 * * *`). The SQL for each is in the migration that created it.
   - **Vault secret** `push_webhook_secret`: create a new random value, store it in the vault (`select vault.create_secret('<value>', 'push_webhook_secret')`) and put the same value in Vercel as `PUSH_WEBHOOK_SECRET`.
   - **Auth settings** (Google sign-in provider, redirect URLs, "Allow new users to sign up" ON, Email provider OFF, Realtime "Allow public access" OFF).
   - **Vercel environment variables:** the new project URL and publishable key (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`), then redeploy.
4. Check: sign in, open the inbox, send a test message.

## What is NOT backed up
- Vercel settings and keys (keep a private note of the variable names; values live in Vercel).
- The vault secret above, Supabase Auth dashboard settings, and the Google sign-in configuration.
- Anything uploaded to Supabase Storage (nothing is stored there today).
