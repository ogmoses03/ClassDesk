import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/viewer";
import { getHomePath } from "@/lib/home";
import { Wordmark } from "@/components/wordmark";
import { PhoneForm } from "@/components/phone-form";

export const metadata: Metadata = { title: "Add your phone number" };

// Everyone needs a phone number on file. Accounts made before this was required land here once.
export default async function PhonePage() {
  const { user, profile } = await getViewer();

  if (!user) redirect("/login");
  if (!profile) redirect("/onboarding");
  if (profile.has_phone) redirect(await getHomePath());

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col px-5 pb-8 pt-[calc(env(safe-area-inset-top)+2rem)]">
      <Wordmark href="/" />
      <div className="flex-1 py-10">
        <h1 className="text-3xl font-semibold">Add your phone number</h1>
        <p className="mt-2 text-muted">
          ClassDesk now asks everyone for a phone number to help verify accounts, and each number can be used on one account only.
        </p>
        <div className="mt-8">
          <PhoneForm next="/" />
        </div>
      </div>
    </main>
  );
}
