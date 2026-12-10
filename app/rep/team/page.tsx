import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatWhen } from "@/lib/format";
import { Avatar } from "@/components/avatar";

export const metadata: Metadata = { title: "Rep chats" };

interface Chat {
  class_id: string;
  department: string;
  level: number;
  people: string | null;
  last_body: string | null;
  last_at: string | null;
}

export default async function RepChatsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_rep_chats");
  const chats = (data ?? []) as Chat[];

  return (
    <div>
      <h1 className="text-2xl font-semibold">Rep chats</h1>
      <p className="mt-1 text-sm text-muted">
        A private chat between the Faculty Rep and each class&apos;s reps, with no limits on messages.
      </p>

      <div className="mt-5">
        {error ? (
          <p role="alert" className="text-urgent">
            We could not load your chats. Check your connection and refresh.
          </p>
        ) : null}

        {!error && chats.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline p-8 text-center">
            <p className="font-serif text-lg font-semibold">No chats yet</p>
            <p className="mt-1 text-muted">Chats appear once a class has an approved class rep.</p>
          </div>
        ) : null}

        {chats.length > 0 ? (
          <ul className="divide-y divide-hairline rounded-lg border border-hairline bg-surface">
            {chats.map((c) => (
              <li key={c.class_id}>
                <Link href={`/rep/team/${c.class_id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-accent-tint">
                  <Avatar name={c.people ?? c.department} tone="solid" className="size-11 text-base" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{c.people ?? "No one else here yet"}</p>
                    <p className="truncate text-sm text-muted">
                      {c.department}, Part {c.level}
                    </p>
                    {c.last_body ? <p className="mt-0.5 truncate text-sm text-muted">{c.last_body}</p> : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-1 text-xs text-muted">
                    {c.last_at ? formatWhen(c.last_at) : ""}
                    <ChevronRight size={16} aria-hidden="true" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
