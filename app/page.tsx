import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Wordmark } from "@/components/wordmark";
import { NoticeCard } from "@/components/notice-card";
import { buttonVariants } from "@/components/ui/button";

const reasons = [
  {
    title: "Find the answer first",
    text: "Registration steps, clearance, portal links and past answers sit in one searchable place. Most questions are answered before anyone has to ask.",
  },
  {
    title: "Ask once, clearly",
    text: "A question has a topic, a subject and details. Your rep replies once, and a good answer can be published for the whole class.",
  },
  {
    title: "Know it is official",
    text: "Every notice shows who posted it and whether it was edited, so a changed venue or deadline never goes unnoticed.",
  },
];

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16">
      <header className="flex items-center justify-between py-6">
        <Wordmark />
        <Link href="/login" className="text-base font-medium text-accent underline-offset-4 hover:underline">
          Log in
        </Link>
      </header>

      <section className="pb-12 pt-8 md:pt-14">
        <h1 className="max-w-xl text-4xl font-semibold md:text-5xl">
          Official class updates, answered once.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted">
          ClassDesk keeps announcements, FAQs and student questions for your class in one place. Your reps stop
          drowning in private messages, and you get clear answers faster.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/signup" className={buttonVariants({ variant: "primary" })}>
            Create student account
          </Link>
          <Link href="/login" className={buttonVariants({ variant: "secondary" })}>
            Log in
          </Link>
        </div>
      </section>

      <section aria-label="Example of an official notice" className="pb-14">
        <NoticeCard
          isPinned
          isUrgent
          categoryLabel="Registration"
          title="Part 3 course registration closes Friday"
          body={
            "Complete your online registration before 5 pm on Friday. Bring your clearance slip to the department office on Monday for stamping."
          }
          authorName="Class Rep"
          authorRole="Verified Class Rep"
          postedLabel="Posted Tuesday, 9:12 am"
          editedLabel="Edited Wednesday, 8:40 am"
        />
        <p className="mt-3 text-sm text-muted">An example of a notice as your class sees it.</p>
      </section>

      <section className="divide-y divide-hairline border-y border-hairline">
        {reasons.map((r) => (
          <div key={r.title} className="grid gap-1 py-6 md:grid-cols-[220px_1fr] md:gap-8">
            <h2 className="text-xl font-semibold">{r.title}</h2>
            <p className="text-muted">{r.text}</p>
          </div>
        ))}
      </section>

      <section className="py-12">
        <h2 className="text-2xl font-semibold">Install it on your phone</h2>
        <p className="mt-2 max-w-xl text-muted">
          ClassDesk works from your home screen like an app, and it keeps recent updates available when your data
          runs out.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-hairline bg-surface p-5">
            <h3 className="text-lg font-semibold">Android, in Chrome</h3>
            <p className="mt-1 text-muted">Open the menu, then choose Add to Home screen or Install app.</p>
          </div>
          <div className="rounded-lg border border-hairline bg-surface p-5">
            <h3 className="text-lg font-semibold">iPhone, in Safari</h3>
            <p className="mt-1 text-muted">Tap the Share button, then choose Add to Home Screen.</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-hairline pt-6 text-sm text-muted">
        ClassDesk starts with the Faculty of Computing Science and Engineering at Obafemi Awolowo University.
      </footer>
    </div>
  );
}
