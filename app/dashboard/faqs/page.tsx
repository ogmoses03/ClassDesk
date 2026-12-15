import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getShell } from "@/lib/shell";
import type { Faq } from "@/lib/types";
import { TOPICS, TOPIC_LABEL } from "@/lib/labels";
import { FaqItem } from "@/components/faq-item";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "FAQs" };

export default async function FaqsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; topic?: string }>;
}) {
  const { q = "", topic = "all" } = await searchParams;
  const query = q.trim();
  const supabase = await createClient();

  let faqs: Faq[] = [];
  let failed = false;

  if (query.length >= 3) {
    const { data, error } = await supabase.rpc("search_faqs", { p_query: query });
    failed = Boolean(error);
    faqs = (data ?? []) as Faq[];
  } else {
    // Row-level security decides what you may see; the filter only tells the database where to look.
    const { classId, facultyId } = await getShell();
    const { data, error } = await supabase
      .from("faqs")
      .select("id, question, answer, topic, scope_type")
      .eq("is_archived", false)
      .or(
        [classId && `class_id.eq.${classId}`, facultyId && `faculty_id.eq.${facultyId}`, "scope_type.eq.university"]
          .filter(Boolean)
          .join(","),
      )
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(100);
    failed = Boolean(error);
    faqs = (data ?? []) as Faq[];
  }

  const activeTopic = (TOPICS as readonly string[]).includes(topic) ? topic : "all";
  if (activeTopic !== "all") faqs = faqs.filter((f) => f.topic === activeTopic);

  const hrefFor = (key: string) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (key !== "all") params.set("topic", key);
    const qs = params.toString();
    return qs ? `/dashboard/faqs?${qs}` : "/dashboard/faqs";
  };

  return (
    <div>
      <h1 className="flex flex-wrap items-baseline gap-x-2 text-2xl font-semibold">
        FAQs <span className="font-sans text-sm font-normal text-muted">Frequently Asked Questions</span>
      </h1>
      <p className="mt-1 text-muted">Check here first. Most questions already have an answer.</p>

      <form action="/dashboard/faqs" method="get" role="search" className="mt-5 flex gap-2">
        {activeTopic !== "all" ? <input type="hidden" name="topic" value={activeTopic} /> : null}
        <Input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search, for example clearance"
          aria-label="Search FAQs"
          enterKeyHint="search"
        />
        <Button type="submit" variant="secondary" aria-label="Search">
          <Search size={18} aria-hidden="true" />
        </Button>
      </form>

      <nav aria-label="Filter by topic" className="-mx-4 mt-4 overflow-x-auto px-4">
        <ul className="flex gap-2 pb-1">
          {["all", ...TOPICS].map((key) => {
            const active = activeTopic === key;
            return (
              <li key={key}>
                <Link
                  href={hrefFor(key)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "inline-flex h-10 items-center whitespace-nowrap rounded-full border px-4 text-sm",
                    active
                      ? "border-accent bg-accent-tint font-medium text-accent"
                      : "border-hairline text-muted hover:bg-accent-tint",
                  )}
                >
                  {key === "all" ? "All" : TOPIC_LABEL[key]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-5 space-y-3">
        {failed ? (
          <p role="alert" className="text-urgent">
            We could not load FAQs. Check your connection and refresh.
          </p>
        ) : null}

        {!failed && faqs.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline p-8 text-center">
            <p className="font-serif text-lg font-semibold">
              {query ? "No matching answers" : "No FAQs yet"}
            </p>
            <p className="mt-1 text-muted">
              {query
                ? "Try different words, or ask your rep directly."
                : "Your reps will add answers to common questions here."}
            </p>
            <Link href="/dashboard/ask" className={cn(buttonVariants({ variant: "secondary" }), "mt-4")}>
              Ask a rep
            </Link>
          </div>
        ) : null}

        {faqs.map((f) => (
          <FaqItem key={f.id} question={f.question} answer={f.answer} topic={f.topic} scope={f.scope_type} />
        ))}
      </div>
    </div>
  );
}
