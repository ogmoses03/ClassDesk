import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatWhen } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { markAllReadAction } from "./actions";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Notifications" };

interface NotificationRow {
  id: string;
  title: string;
  body: string | null;
  link_path: string | null;
  is_read: boolean;
  created_at: string;
}

export default async function NotificationsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select("id, title, body, link_path, is_read, created_at")
    .order("created_at", { ascending: false })
    .limit(30);

  const items = (data ?? []) as NotificationRow[];
  const hasUnread = items.some((i) => !i.is_read);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        {hasUnread ? (
          <form action={markAllReadAction}>
            <Button type="submit" variant="ghost">
              Mark all as read
            </Button>
          </form>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-hairline p-8 text-center">
          <p className="font-serif text-lg font-semibold">Nothing new</p>
          <p className="mt-1 text-muted">Replies to your questions and account changes show up here.</p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-hairline rounded-lg border border-hairline bg-surface">
          {items.map((n) => {
            const content = (
              <>
                <p className={cn("text-base", !n.is_read && "font-semibold")}>{n.title}</p>
                {n.body ? <p className="text-sm text-muted">{n.body}</p> : null}
                <p className="mt-1 text-sm text-muted">{formatWhen(n.created_at)}</p>
              </>
            );
            return (
              <li key={n.id} className="px-4 py-3">
                {n.link_path ? (
                  <Link href={n.link_path} className="block">
                    {content}
                  </Link>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
