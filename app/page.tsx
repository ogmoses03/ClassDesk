import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BadgeCheck,
  BookOpen,
  KeyRound,
  Megaphone,
  MessagesSquare,
  Search,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { getAuthUser } from "@/lib/auth";
import { getLandingStats } from "@/lib/landing";
import { getHomePath } from "@/lib/home";
import { cn } from "@/lib/utils";

const HERO_BG = "bg-[linear-gradient(135deg,#12234a_0%,#1f3a6e_55%,#2b52a0_100%)]";

const features = [
  {
    icon: Megaphone,
    title: "Official updates",
    text: "Pinned and urgent notices from your reps, with an edited time so a changed venue or deadline is never missed.",
  },
  {
    icon: Search,
    title: "Searchable FAQs",
    text: "Registration steps, clearance, portal links and past answers, found in seconds before you ever need to ask.",
  },
  {
    icon: MessagesSquare,
    title: "Clear conversations",
    text: "Ask your class or faculty rep in a calm chat. Similar answers are suggested first, so repeat questions disappear.",
  },
  {
    icon: BookOpen,
    title: "Reply once, help everyone",
    text: "Reps publish a good answer to the FAQ in one tap, with the student's name removed, so the whole class benefits.",
  },
  {
    icon: BadgeCheck,
    title: "Verified reps",
    text: "Every rep is approved before they can post, and every notice shows who sent it.",
  },
  {
    icon: KeyRound,
    title: "Your class, your code",
    text: "Join with a class code from your rep and land in the right department and part automatically.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    text: "Your questions are seen only by you and the rep you ask. Each class sees only its own updates.",
  },
  {
    icon: Smartphone,
    title: "Built for phones",
    text: "Light on data, quick to open, and it installs to your home screen like an app.",
  },
];

const roles = [
  {
    title: "For students",
    text: "Read official updates, search answers, and ask your rep once, clearly. Come back to your conversations any time.",
  },
  {
    title: "For class reps",
    text: "Post notices, answer questions from one inbox, and turn a good answer into an FAQ so you stop repeating yourself.",
  },
  {
    title: "For faculty reps",
    text: "Reach the whole faculty with one notice, and step in on questions that need your attention.",
  },
];

const steps = [
  { title: "Sign in with Google", text: "Use the Google account you already have. No new password, no waiting for an email." },
  { title: "Join your class", text: "Enter your name, matric number and the class code from your rep." },
  { title: "Read, search, ask", text: "Check updates and FAQs first. If you still need help, ask your rep in a short chat." },
];

const faqs = [
  {
    q: "What is ClassDesk?",
    a: "A calm place for your class and faculty: official updates, FAQs and structured questions to your reps, instead of crowded private messages.",
  },
  {
    q: "Who can use it?",
    a: "Students, class reps and faculty reps. It starts with the Faculty of Computing Science and Engineering at Obafemi Awolowo University.",
  },
  {
    q: "Do I need a class code?",
    a: "Yes. Your class rep shares it with your class. It puts you in the right department and part, and keeps other classes out.",
  },
  {
    q: "Can other students see my questions?",
    a: "No. Only you and the rep you ask can see a conversation. When a rep publishes an answer to the FAQ, your name is removed.",
  },
  {
    q: "Does it work on phones?",
    a: "Yes. ClassDesk is designed for phones first. Open it in your browser and add it to your home screen.",
  },
  {
    q: "How do I become a rep?",
    a: "Rep access is approved by the platform admin so nobody can pretend to be a rep. Ask your faculty to get started.",
  },
];

export default async function HomePage() {
  const user = await getAuthUser();
  if (user) redirect(await getHomePath());

  const stats = await getLandingStats();

  const tiles = stats
    ? [
        { value: stats.classes, label: "Classes ready" },
        { value: stats.students, label: "Students joined" },
        { value: stats.answered, label: "Questions answered" },
        { value: stats.faqs, label: "FAQs published" },
      ]
    : [];

  return (
    <div className="bg-paper text-ink">
      {/* Hero */}
      <section className={cn(HERO_BG, "text-[#faf8f3]")}>
        <div className="mx-auto max-w-5xl px-5 pb-16 pt-[calc(env(safe-area-inset-top)+1.25rem)] md:pb-24">
          <nav aria-label="Main" className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icons/logo-mark.png" alt="" width={36} height={36} className="size-9 rounded-xl" />
              <span className="font-serif text-2xl font-semibold tracking-tight">ClassDesk</span>
            </span>
            <div className="flex items-center gap-1">
              <Link href="/login" className="rounded-md px-3 py-2 text-sm font-medium hover:bg-white/10">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-md bg-[#faf8f3] px-4 py-2 text-sm font-semibold text-[#1f3a6e] hover:bg-white"
              >
                Get started
              </Link>
            </div>
          </nav>

          <div className="mt-12 grid items-center gap-12 md:mt-20 md:grid-cols-[1.1fr_0.9fr]">
            <div>
              <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium">
                Built for Obafemi Awolowo University
              </span>
              <h1 className="mt-5 text-4xl font-semibold md:text-5xl">
                Class updates made clear, answers made once.
              </h1>
              <p className="mt-5 max-w-md text-lg text-[#dbe3f3]">
                Announcements, FAQs and student questions for your class in one calm place. Your reps stop drowning in
                private messages, and you get clear answers faster.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center justify-center rounded-md bg-[#faf8f3] px-6 text-base font-semibold text-[#1f3a6e] hover:bg-white"
                >
                  Get started
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center justify-center rounded-md border border-white/30 px-6 text-base font-medium hover:bg-white/10"
                >
                  Log in
                </Link>
              </div>
            </div>

            {/* Sample screens */}
            <div className="relative mx-auto w-full max-w-sm space-y-4 text-[#14161c]" aria-hidden="true">
              <div className="rounded-2xl bg-white p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)]">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#565b6b]">Pinned</span>
                  <span className="rounded-full border border-[#8c2f39]/40 bg-[#8c2f39]/5 px-2.5 py-0.5 font-medium text-[#8c2f39]">
                    Urgent
                  </span>
                  <span className="rounded-full bg-[#e8ecf4] px-2.5 py-0.5 text-[#1f3a6e]">Registration</span>
                </div>
                <p className="mt-3 font-serif text-lg font-semibold">Part 3 registration closes Friday</p>
                <p className="mt-1 text-sm text-[#565b6b]">
                  Complete your online registration before 5 pm, then bring your clearance slip to the department office.
                </p>
                <p className="mt-3 border-t border-[#e4e0d6] pt-3 text-xs text-[#565b6b]">
                  Verified Class Rep, edited Wednesday 8:40 am
                </p>
              </div>

              <div className="ml-6 space-y-2 rounded-2xl bg-white p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)]">
                <div className="flex justify-end">
                  <p className="max-w-[80%] rounded-3xl bg-[#1f3a6e] px-4 py-2 text-sm text-[#faf8f3]">
                    Where do I collect my clearance form?
                  </p>
                </div>
                <div className="flex">
                  <p className="max-w-[80%] rounded-3xl bg-[#e8ecf4] px-4 py-2 text-sm">
                    Department office, room 12. Bring your ID card.
                  </p>
                </div>
                <p className="pt-1 text-center text-xs text-[#565b6b]">This conversation is resolved.</p>
              </div>

              <div className="mx-auto w-fit rounded-full bg-[#faf8f3] px-4 py-2 text-sm font-medium text-[#1f3a6e] shadow-[0_12px_30px_-12px_rgba(0,0,0,0.5)]">
                Answer published to the FAQ
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="mx-auto max-w-5xl px-5 py-16 md:py-20">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Why ClassDesk</p>
        <h2 className="mt-2 max-w-xl text-3xl font-semibold md:text-4xl">Everything a class needs, in one place</h2>
        <p className="mt-3 max-w-xl text-muted">
          From the first announcement to the last answered question, one tool keeps your class informed and your reps
          focused.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border border-hairline bg-surface p-5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent-tint text-accent">
                <Icon size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Numbers */}
      {tiles.length > 0 ? (
        <section className="mx-auto max-w-5xl px-5 pb-16 md:pb-20">
          <div className={cn(HERO_BG, "rounded-3xl p-6 text-[#faf8f3] md:p-10")}>
            <h2 className="text-2xl font-semibold md:text-3xl">ClassDesk in numbers</h2>
            <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              {tiles.map((t) => (
                <div key={t.label} className="flex flex-col rounded-2xl bg-white/10 p-4">
                  <dt className="order-2 text-sm text-[#dbe3f3]">{t.label}</dt>
                  <dd className="font-serif text-4xl font-semibold">{t.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-[#dbe3f3]">Live totals, refreshed each time this page opens.</p>
          </div>
        </section>
      ) : null}

      {/* Roles */}
      <section className="bg-accent-tint">
        <div className="mx-auto max-w-5xl px-5 py-16 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Who it is for</p>
          <h2 className="mt-2 text-3xl font-semibold md:text-4xl">One platform, three roles</h2>
          <ul className="mt-8 grid gap-3 md:grid-cols-3">
            {roles.map((r) => (
              <li key={r.title} className="rounded-2xl bg-surface p-5">
                <h3 className="text-xl font-semibold">{r.title}</h3>
                <p className="mt-2 text-muted">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-5 py-16 md:py-20">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">How it works</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">Up and running in three steps</h2>
        <ol className="mt-8 grid gap-3 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-hairline bg-surface p-5">
              <span className="flex size-10 items-center justify-center rounded-full bg-accent font-serif text-lg font-semibold text-accent-contrast">
                {i + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Install */}
      <section className="mx-auto max-w-5xl px-5 pb-16 md:pb-20">
        <h2 className="text-2xl font-semibold">Install it on your phone</h2>
        <p className="mt-2 max-w-xl text-muted">ClassDesk opens from your home screen like an app.</p>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-hairline bg-surface p-5">
            <h3 className="text-lg font-semibold">Android, in Chrome</h3>
            <p className="mt-1 text-muted">Open the menu, then choose Add to Home screen or Install app.</p>
          </div>
          <div className="rounded-2xl border border-hairline bg-surface p-5">
            <h3 className="text-lg font-semibold">iPhone, in Safari</h3>
            <p className="mt-1 text-muted">Tap the Share button, then choose Add to Home Screen.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 pb-16 md:pb-20">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">FAQs</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">Frequently asked questions</h2>
        <div className="mt-8 divide-y divide-hairline rounded-2xl border border-hairline bg-surface">
          {faqs.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden="true"
                  className="text-xl leading-none text-muted transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-2 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final call to action */}
      <section className="mx-auto max-w-5xl px-5 pb-16">
        <div className={cn(HERO_BG, "rounded-3xl px-6 py-12 text-center text-[#faf8f3] md:py-16")}>
          <h2 className="mx-auto max-w-lg text-3xl font-semibold md:text-4xl">Ready to bring your class online?</h2>
          <p className="mx-auto mt-3 max-w-md text-[#dbe3f3]">
            Sign in with Google, join with your class code, and see what your reps have posted.
          </p>
          <Link
            href="/signup"
            className="mt-7 inline-flex h-12 items-center justify-center rounded-md bg-[#faf8f3] px-7 text-base font-semibold text-[#1f3a6e] hover:bg-white"
          >
            Get started
          </Link>
        </div>
      </section>

      <footer className="border-t border-hairline">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-5 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <p>&copy; 2026 ClassDesk. All rights reserved.</p>
          <p className="flex gap-4">
            <Link href="/privacy" className="underline underline-offset-4">Privacy</Link>
            <Link href="/terms" className="underline underline-offset-4">Terms</Link>
          </p>
          <p>Starting with the Faculty of Computing Science and Engineering, Obafemi Awolowo University.</p>
        </div>
      </footer>
    </div>
  );
}
