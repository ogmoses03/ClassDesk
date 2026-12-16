import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/viewer";
import { getHomePath } from "@/lib/home";
import { Wordmark } from "@/components/wordmark";
import { IdsForm } from "./ids-form";

export const metadata: Metadata = { title: "Confirm your numbers" };

// Accounts made before the exact number formats were required land here once.
export default async function IdsPage() {
  const { user, profile } = await getViewer();

  if (!user) redirect("/login");
  if (!profile) redirect("/onboarding");
  if (profile.has_ids) redirect(await getHomePath());

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col px-5 pb-8 pt-[calc(env(safe-area-inset-top)+2rem)]">
      <Wordmark href="/" />
      <div className="flex-1 py-10">
        <h1 className="text-3xl font-semibold">Confirm your numbers</h1>
        <p className="mt-2 text-muted">
          ClassDesk now needs your registration number and matric number in an exact format. Enter them once. After they are saved they can only be changed by the Super Admin.
        </p>
        <div className="mt-8">
          <IdsForm />
        </div>
      </div>
    </main>
  );
}
