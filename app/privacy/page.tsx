import type { Metadata } from "next";
import { Contact, H2, LegalPage, UL } from "@/components/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This policy explains what {SITE.name} collects about you, why, who can see it, and what you can do about it. We have written it in plain
        language. It follows the Nigeria Data Protection Act 2023.
      </p>

      <H2>1. Who we are</H2>
      <p>
        {SITE.name} is run by {SITE.operator}. We decide what personal information is collected and why, which makes us the &quot;data controller&quot;.
      </p>

      <H2>2. What we collect</H2>
      <UL>
        <li><strong>Sign-in details</strong> from your Google account: your name and email address. We never see your Google password.</li>
        <li><strong>Your profile:</strong> your full name, your matric number or JAMB registration number, your phone number, and your class (department and part).</li>
        <li><strong>Your activity:</strong> the messages you send to your reps and their replies, notifications sent to you, and, if you are a rep, your status and your notices and FAQs.</li>
        <li><strong>Moderation records:</strong> if a rep or the Super Admin pauses or removes you, we keep a record of when and why.</li>
        <li><strong>Phone alerts (optional):</strong> if you turn them on, the technical address your phone or browser gives us so we can send alerts, and your browser type.</li>
        <li><strong>Technical records:</strong> error reports (the page you were on and the error text), counters that limit how often an action can be repeated, and normal hosting logs (such as your IP address and browser).</li>
      </UL>
      <p>We do not collect your location, contacts, photos or microphone, and we do not show advertising.</p>

      <H2>3. Why we use it</H2>
      <UL>
        <li>To run the service: putting you in the right class, letting you message your reps and read updates.</li>
        <li>To keep the service safe: stopping impersonation, spam and abuse, and fixing errors.</li>
        <li>To send alerts, only if you choose to turn them on. You can turn them off at any time on your Profile.</li>
      </UL>

      <H2>4. Who can see what</H2>
      <UL>
        <li><strong>Other students</strong> cannot see your phone number, matric number or JAMB registration number, or your messages to reps.</li>
        <li><strong>The rep you message</strong> (Class Rep, Assistant Class Rep or Faculty Rep, depending on who you write to) can see your name, department and your conversation. They can also see your phone number, so they can call you. They never see your matric number or JAMB registration number.</li>
        <li><strong>The Super Admin</strong> can see your name, class, phone number, matric or JAMB number and account status, to approve reps, deal with abuse and fix problems.</li>
        <li>Notices and FAQs are visible to their intended audience (your class, department, faculty or university) and show the name of the rep who posted them.</li>
      </UL>
      <p>We do not sell your information.</p>

      <H2>5. Companies that help us run ClassDesk</H2>
      <UL>
        <li><strong>Supabase</strong> stores the database and handles sign-in. Our database is in London.</li>
        <li><strong>Vercel</strong> hosts the website and measures page speed (Speed Insights). It does not use advertising or cross-site tracking for this.</li>
        <li><strong>Google</strong> provides &quot;Continue with Google&quot; sign-in.</li>
        <li><strong>Apple, Google, Mozilla and Microsoft</strong> push services carry alerts to your phone, only if you turn them on. Alert text is encrypted on its way.</li>
      </UL>
      <p>These companies may process information outside Nigeria. We choose providers that protect information in transit and at rest.</p>

      <H2>6. Cookies and storage on your phone</H2>
      <p>
        We use a sign-in cookie to keep you signed in, and small items stored on your device for things like your light or dark setting and keeping
        pages available when your connection drops. We do not use advertising cookies.
      </p>

      <H2>7. How long we keep it</H2>
      <UL>
        <li>We keep your account information for as long as you have an account. We do not currently delete inactive accounts automatically.</li>
        <li>You can delete your account any time: Profile, Delete account. This removes your profile, messages, notifications and alert addresses. Notices you wrote as a rep stay, shown as &quot;Former rep&quot;.</li>
        <li>Error reports are deleted after about 30 days. Repeat-limit counters are deleted after about 2 days.</li>
        <li>Encrypted backups of the database may be kept for up to 30 days, so deleted information can remain in a backup until it expires.</li>
      </UL>

      <H2>8. Your rights</H2>
      <p>Under the Nigeria Data Protection Act 2023 you have the right to:</p>
      <UL>
        <li>know what information we hold about you and get a copy;</li>
        <li>have wrong information corrected;</li>
        <li>have your information deleted, and object to or restrict how it is used;</li>
        <li>withdraw consent where we rely on it (for example phone alerts);</li>
        <li>complain to the Nigeria Data Protection Commission if you think we have handled your information wrongly.</li>
      </UL>
      <p>To use these rights, delete your account in the app, or contact us:</p>
      <Contact />
      <p>Your matric or JAMB number is locked once saved, to stop people taking over each other&apos;s identity. To correct it, contact us.</p>

      <H2>9. Keeping your information safe</H2>
      <p>
        Information travels over encrypted connections. Access to private information is limited by role and checked by the database itself, and we limit how
        often actions can be repeated to stop guessing and abuse. No system is perfectly secure. If something goes wrong that affects you, we will tell you
        and the authorities as the law requires.
      </p>

      <H2>10. Children</H2>
      <p>{SITE.name} is for university students. It is not meant for anyone under 16.</p>

      <H2>11. Changes</H2>
      <p>If we change this policy in a way that matters, we will tell you in the app. The date at the top shows the latest version.</p>

      <H2>12. Contact</H2>
      <Contact />
    </LegalPage>
  );
}
