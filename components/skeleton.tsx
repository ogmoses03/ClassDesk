import { cn } from "@/lib/utils";

// Soft placeholder shapes shown the instant you tap a tab, while the real page is on its way.
export function Bone({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-xl bg-accent-tint motion-reduce:animate-none", className)} />;
}

function CardBones() {
  return (
    <div className="rounded-3xl bg-surface p-4 shadow-[var(--shadow-soft)]">
      <Bone className="h-4 w-2/5" />
      <Bone className="mt-3 h-3 w-full" />
      <Bone className="mt-2 h-3 w-11/12" />
      <Bone className="mt-2 h-3 w-3/5" />
    </div>
  );
}

// A heading, a row of filter chips and a few cards: fits Updates, FAQs and most list screens.
export function ListSkeleton({ cards = 3, chips = true }: { cards?: number; chips?: boolean }) {
  return (
    <div role="status" aria-label="Loading" aria-busy="true">
      <Bone className="h-7 w-36" />
      {chips ? (
        <div className="mt-4 flex gap-2 overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <Bone key={i} className="h-10 w-20 shrink-0 rounded-full" />
          ))}
        </div>
      ) : null}
      <div className="mt-5 space-y-4">
        {Array.from({ length: cards }, (_, i) => (
          <CardBones key={i} />
        ))}
      </div>
    </div>
  );
}

// Slim rows like the rep inbox.
export function RowsSkeleton({ rows = 7 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" aria-busy="true">
      <Bone className="h-7 w-28" />
      <div className="mt-4 divide-y divide-hairline overflow-hidden rounded-3xl bg-surface shadow-[var(--shadow-soft)]">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <Bone className="h-3.5 w-2/5" />
              <Bone className="mt-2 h-3 w-4/5" />
            </div>
            <Bone className="h-3 w-8" />
          </div>
        ))}
      </div>
    </div>
  );
}

// A full chat screen: header, message bubbles and the message box. Covers the page like the real chat does.
export function ChatSkeleton() {
  return (
    <div role="status" aria-label="Loading conversation" aria-busy="true" className="fixed inset-0 z-40 flex flex-col bg-paper">
      <div className="flex items-center gap-3 border-b border-hairline bg-surface/85 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur-xl">
        <Bone className="size-10 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1">
          <Bone className="h-4 w-1/3" />
          <Bone className="mt-2 h-3 w-1/4" />
        </div>
      </div>
      <div className="flex-1 space-y-3 overflow-hidden px-4 py-5">
        <Bone className="h-12 w-3/5 rounded-2xl" />
        <Bone className="ml-auto h-16 w-2/3 rounded-2xl" />
        <Bone className="h-10 w-1/2 rounded-2xl" />
        <Bone className="ml-auto h-10 w-2/5 rounded-2xl" />
      </div>
      <div className="px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-2">
        <Bone className="h-12 w-full rounded-full" />
      </div>
    </div>
  );
}
