import { ChevronDown } from "lucide-react";
import { SCOPE_LABEL, TOPIC_LABEL } from "@/lib/labels";

// A question that opens to show its answer. Uses the browser's built-in <details>,
// so it needs no JavaScript and works on slow connections.
export function FaqItem({
  question,
  answer,
  topic,
  scope,
}: {
  question: string;
  answer: string;
  topic: string;
  scope?: string;
}) {
  const meta = [TOPIC_LABEL[topic] ?? topic, scope ? SCOPE_LABEL[scope] : undefined].filter(Boolean).join(", ");

  return (
    <details className="group rounded-lg border border-hairline bg-surface">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span className="font-medium">{question}</span>
        <ChevronDown
          size={20}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="border-t border-hairline px-4 pb-4 pt-3">
        <p className="whitespace-pre-line leading-relaxed">{answer}</p>
        <p className="mt-3 text-sm text-muted">{meta}</p>
      </div>
    </details>
  );
}
