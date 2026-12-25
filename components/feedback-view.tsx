import { createClient } from "@/lib/supabase/server";
import { formatWhen } from "@/lib/format";
import { FeedbackForm } from "@/components/feedback-form";

interface Mine {
  id: string;
  kind: "bug" | "idea" | "comment";
  message: string;
  status: "new" | "seen" | "done";
  admin_reply: string | null;
  created_at: string;
  replied_at: string | null;
}

const KIND_LABEL = { bug: "Bug", idea: "Idea", comment: "Comment" } as const;
const STATUS_LABEL = { new: "Sent", seen: "Seen", done: "Done" } as const;

// Shared by the student and rep "Help and feedback" screens.
export async function FeedbackView() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("my_feedback");
  const mine = (data ?? []) as Mine[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Help and feedback</h1>
        <p className="mt-1 text-muted">Found a problem, have an idea, or want to tell us something? Write it here. It goes straight to the ClassDesk admin.</p>
      </div>

      <div className="rounded-3xl bg-surface p-4 shadow-[var(--shadow-soft)]">
        <FeedbackForm />
      </div>

      {mine.length > 0 ? (
        <section>
          <h2 className="text-lg font-semibold">Your messages</h2>
          <ul className="mt-3 space-y-3">
            {mine.map((m) => (
              <li key={m.id} className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-soft)]">
                <div className="flex items-center justify-between gap-2 text-xs text-muted">
                  <span>
                    <span className="rounded-full bg-accent-tint px-2 py-0.5 font-semibold text-accent">{KIND_LABEL[m.kind]}</span> · {STATUS_LABEL[m.status]}
                  </span>
                  <span>{formatWhen(m.created_at)}</span>
                </div>
                <p className="mt-2 whitespace-pre-line break-words text-sm">{m.message}</p>
                {m.admin_reply ? (
                  <div className="mt-3 rounded-xl bg-accent-tint px-3 py-2 text-sm">
                    <p className="text-xs font-semibold text-accent">Reply from the ClassDesk admin</p>
                    <p className="mt-0.5 whitespace-pre-line break-words">{m.admin_reply}</p>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
