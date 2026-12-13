import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getViewer } from "@/lib/viewer";
import { getHomePath } from "@/lib/home";
import { Wordmark } from "@/components/wordmark";
import { JoinForm, RejoinForm } from "./forms";

export const metadata: Metadata = { title: "Join your class" };

export default async function OnboardingPage() {
  const { user, profile } = await getViewer();

  if (!user) redirect("/login");
  if (profile && profile.status !== "removed") redirect(await getHomePath());

  const removed = profile?.status === "removed";
  const meta = user.user_metadata as { full_name?: string; name?: string } | undefined;
  const defaultName = meta?.full_name ?? meta?.name ?? "";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col px-5 pb-8 pt-[calc(env(safe-area-inset-top)+2rem)]">
      <Wordmark href="/" />
      <div className="flex-1 py-10">
        <h1 className="text-3xl font-semibold">{removed ? "Rejoin your class" : "Join your class"}</h1>
        <p className="mt-2 text-muted">
          {removed
            ? "You were removed from your class. Enter the current class code from your rep to come back."
            : "Three details and you are in."}
        </p>
        {removed ? <RejoinForm /> : <JoinForm defaultName={defaultName} />}
      </div>
    </main>
  );
}
