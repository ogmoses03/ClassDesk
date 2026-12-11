# ClassDesk

Official class updates, FAQs and structured questions for students and their class and faculty reps.
Built with Next.js (App Router, TypeScript), Tailwind CSS and Supabase.

## 1. Run it on your computer

```bash
npm install
cp .env.example .env.local     # already filled in for your Supabase project
npm run dev
```

Open http://localhost:3000.

If you ever see a 401 error from Supabase, replace `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
with the project's legacy `anon` key (Supabase dashboard, Project Settings, API Keys).

## 2. Turn on Google sign-in (free, needs no domain and no emails)

Students sign in with their Google account. Google has already verified the email, so there is no
confirmation email to send.

**In Google Cloud** (https://console.cloud.google.com, create a project called ClassDesk):

1. APIs and Services, OAuth consent screen: choose **External**, app name `ClassDesk`, add your email
   as support and developer contact. Scopes: only the defaults (email, profile, openid).
2. Click **Publish app** so it is not stuck in "Testing" (Testing mode only allows people you list by hand).
3. Credentials, Create credentials, OAuth client ID, type **Web application**.
   - Authorised redirect URI: `https://obeieamshhbogtrzhnbb.supabase.co/auth/v1/callback`
   - Copy the **Client ID** and **Client secret**.

**In Supabase** (Authentication):

1. Providers, Google: switch it on and paste the Client ID and Client secret.
2. URL Configuration:
   - Site URL: `http://localhost:3000` for now (change to your Vercel address when you deploy).
   - Redirect URLs: add `http://localhost:3000/**` and later `https://YOUR-APP.vercel.app/**`.

## 3. Email sign-up (optional, later)

Email and password sign-up is switched off (`NEXT_PUBLIC_EMAIL_AUTH=false`) because Supabase's built-in
email sender only delivers to your own team members. To enable it for everyone you need a custom email
sender (Brevo, Resend and similar), and those need a domain you own. When you have one:

1. Add the domain to your email provider and add the DNS records it shows you.
2. Supabase, Authentication, Emails, SMTP Settings: enable custom SMTP with the provider's details.
3. Edit the "Confirm signup" template so the link is
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
   (this works even when a student opens the email in a different app than the one they signed up in).
4. Set `NEXT_PUBLIC_EMAIL_AUTH=true`.

## 4. Make yourself Super Admin

Sign in with Google once. Then in Supabase, SQL Editor, run (with the Gmail you signed in with):

```sql
insert into public.user_roles (user_id, role)
select id, 'super_admin' from auth.users where email = 'YOUR_GMAIL_HERE';
```

## 5. Put it on GitHub and Vercel

```bash
git init
git add .
git commit -m "ClassDesk: auth, onboarding and student updates feed"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

In Vercel, import the repository and add the same environment variables as `.env.local`
(set `NEXT_PUBLIC_SITE_URL` to your Vercel address). Then add that address to the Site URL and
Redirect URLs in Supabase (step 2). Your Vercel address is also a good place to find out which
domain you'll want to buy later.

## How the code is organised

| Folder | What lives there |
| --- | --- |
| `app/` | Pages. Each folder is a URL. Server components fetch data; client components handle forms. |
| `app/(auth)/` | Sign up, log in, check-email pages and their server actions (Google and email). |
| `app/auth/confirm` | Where Google and email links land to finish signing in. |
| `app/onboarding/` | Join a class with name, matric number and class code. |
| `app/dashboard/` | The student area: Updates, FAQs, Ask a rep, Profile, Notifications. |
| `lib/supabase/` | The three ways we talk to Supabase (browser, server, session refresh for the middleware). |
| `middleware.ts` | Keeps sessions fresh and keeps signed-out visitors out of private pages. |
| `components/` | Shared pieces (buttons, fields, notice card, navigation). |

Design tokens (colours, fonts) are in `app/globals.css`.

## Installable app and offline reading

- `public/sw.js` is the service worker. It keeps build files, saves the Updates and FAQs pages after you open them,
  and shows `/offline` when something was never opened. It never saves conversations, the rep workspace, the admin
  panel, notifications or profile details, and signing in or out clears every saved page.
- It only registers in production (`npm run build` then `npm start`, or the Vercel deployment), not in `npm run dev`.
- To test offline: open Updates and FAQs once, turn on airplane mode, then reload.
- After changing `sw.js`, raise `VERSION` at the top of the file so phones drop the old cache.
- The Install card is on the Profile page. Android shows an Install button; iPhone shows the Add to Home Screen steps.
