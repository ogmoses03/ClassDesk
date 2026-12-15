import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatWhen } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { promoteNowAction, saveDateAction } from "./actions";
import { cleanBanner } from "@/lib/safe";

export const metadata: Metadata = { title: "New session" };

export default async function AdminSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string; moved?: string; graduated?: string }>;
}) {
  const { error, saved, moved, graduated } = await searchParams;
  const supabase = await createClient();

  const { data: university } = await supabase.from("universities").select("id, name").limit(1).maybeSingle();
  const uni = university as { id: string; name: string } | null;

  const { data: settingsData } = uni
    ? await supabase
        .from("promotion_settings")
        .select("promotion_date, last_promoted_at")
        .eq("university_id", uni.id)
        .maybeSingle()
    : { data: null };
  const settings = settingsData as { promotion_date: string | null; last_promoted_at: string | null } | null;

  if (!uni) return <p className="text-muted">No university found.</p>;

  return (
    <div className="space-y-10">
      {error ? (
        <p role="alert" className="rounded-md border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
          {cleanBanner(error)}
        </p>
      ) : null}
      {moved !== undefined ? (
        <p role="status" className="rounded-md border border-hairline bg-surface px-3 py-2 text-sm">
          Done. {moved} students moved up a part and {graduated} became alumni. Rep roles that no longer fit were
          removed.
        </p>
      ) : null}
      {saved ? (
        <p role="status" className="rounded-md border border-hairline bg-surface px-3 py-2 text-sm">
          Date saved.
        </p>
      ) : null}

      <section>
        <h1 className="text-2xl font-semibold">New session</h1>
        <p className="mt-1 text-muted">
          At the start of each session, everyone moves up one part. Part 5 students become alumni, and rep roles that no
          longer fit are removed so you can approve new reps.
        </p>
        <p className="mt-3 text-sm text-muted">
          Last promotion: {settings?.last_promoted_at ? formatWhen(settings.last_promoted_at) : "never"}
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Promote automatically on a date</h2>
        <p className="mt-1 text-sm text-muted">
          ClassDesk checks every night and runs the promotion once on or after this date. Leave it empty to turn it off.
        </p>
        <form action={saveDateAction} className="mt-3 flex gap-2">
          <input type="hidden" name="university_id" value={uni.id} />
          <Input type="date" name="promotion_date" defaultValue={settings?.promotion_date ?? ""} aria-label="Promotion date" />
          <Button type="submit" variant="secondary">
            Save
          </Button>
        </form>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Promote everyone now</h2>
        <details className="mt-3 rounded-lg border border-hairline bg-surface p-4">
          <summary className="cursor-pointer font-medium">Start the promotion</summary>
          <form action={promoteNowAction} className="mt-3 space-y-3">
            <input type="hidden" name="university_id" value={uni.id} />
            <p className="text-sm text-muted">
              This affects every student at {uni.name}. It cannot be undone, so only do it at the start of a new
              session.
            </p>
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" name="force" className="size-5 accent-[var(--accent)]" />
              Run again even though students were promoted in the last 120 days
            </label>
            <Button type="submit" className="h-10 px-4 text-sm">
              Yes, promote everyone
            </Button>
          </form>
        </details>
      </section>
    </div>
  );
}
