import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRepContext } from "@/lib/rep";
import { ChatComposer } from "@/components/chat-composer";
import { ChatHeader } from "@/components/chat-header";
import { ChatScreen } from "@/components/chat-screen";
import { ChatThread, type ChatMessage } from "@/components/chat-thread";
import { sendRepMessageAction } from "../actions";
import { RefreshIfStale } from "@/components/refresh-if-stale";

export const metadata: Metadata = { title: "Rep chat" };

interface Person {
  user_id: string;
  full_name: string;
  rep_role: "class_rep" | "assistant_rep" | "faculty_rep";
}

export default async function RepChatPage({ params }: { params: Promise<{ classId: string }> }) {
  const { classId } = await params;
  const { user } = await getRepContext();
  const supabase = await createClient();

  const [peopleResult, messagesResult, classResult] = await Promise.all([
    supabase.rpc("rep_chat_people", { p_class_id: classId }),
    supabase
      .from("rep_messages")
      .select("id, author_id, body, created_at")
      .eq("class_id", classId)
      .order("created_at", { ascending: true })
      .limit(200),
    supabase.from("classes").select("level, departments(name)").eq("id", classId).maybeSingle(),
  ]);

  // People who are not part of this chat get an error from the database, which we treat as not found.
  if (peopleResult.error) notFound();

  const people = (peopleResult.data ?? []) as Person[];
  const others = people.filter((p) => p.user_id !== user?.id);
  const names = new Map(people.map((p) => [p.user_id, p.full_name]));

  const cls = classResult.data as unknown as { level: number; departments: { name: string } } | null;
  const iAmFacultyRep = people.some((p) => p.user_id === user?.id && p.rep_role === "faculty_rep");

  const name = others.map((p) => p.full_name).join(", ") || "No one else here yet";
  const subtitle = iAmFacultyRep && cls ? `${cls.departments.name}, Part ${cls.level}` : "Faculty Rep";

  const rows = (messagesResult.data ?? []) as { id: string; author_id: string | null; body: string; created_at: string }[];
  const messages: ChatMessage[] = rows.map((m) => ({
    id: m.id,
    mine: m.author_id !== null && m.author_id === user?.id,
    body: m.body,
    created_at: m.created_at,
    sender: m.author_id ? (names.get(m.author_id) ?? "Rep") : "Former rep",
  }));

  const header = <ChatHeader backHref="/rep/team" backLabel="Go back" name={name} subtitle={subtitle} />;

  const footer = (
    <ChatComposer action={sendRepMessageAction} inquiryId={classId} placeholder="Type message here..." />
  );

  return (
    <ChatScreen header={header} footer={footer} scrollKey={messages.length}>
      <RefreshIfStale renderedAt={Date.now()} />
      {messages.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">No messages yet. Say hello.</p>
      ) : (
        <ChatThread messages={messages} />
      )}
    </ChatScreen>
  );
}
