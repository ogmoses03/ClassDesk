import { dayLabel, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  id: string;
  mine: boolean;
  body: string;
  created_at: string;
}

// A conversation as message bubbles: your messages on the right, theirs on the left,
// with day dividers and a small sender name whenever the speaker changes.
export function ChatThread({
  messages,
  otherLabel,
  mineLabel = "You",
}: {
  messages: ChatMessage[];
  otherLabel: string;
  mineLabel?: string;
}) {
  let lastDay = "";
  let lastMine: boolean | null = null;

  return (
    <ol aria-label="Conversation" className="space-y-2">
      {messages.map((m) => {
        const day = dayLabel(m.created_at);
        const showDay = day !== lastDay;
        const showSender = showDay || lastMine !== m.mine;
        lastDay = day;
        lastMine = m.mine;

        return (
          <li key={m.id} className={cn("flex flex-col", m.mine ? "items-end" : "items-start")}>
            {showDay ? <p className="my-3 w-full text-center text-xs text-muted">{day}</p> : null}
            {showSender ? (
              <span className="mb-1 mt-2 px-1 text-xs font-medium text-muted">{m.mine ? mineLabel : otherLabel}</span>
            ) : null}
            <div
              className={cn(
                "max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-base leading-relaxed [overflow-wrap:anywhere]",
                m.mine
                  ? "rounded-br-md bg-accent text-accent-contrast"
                  : "rounded-bl-md border border-hairline bg-surface text-ink",
              )}
            >
              {m.body}
            </div>
            <span className="mt-1 px-1 text-xs text-muted">{formatTime(m.created_at)}</span>
          </li>
        );
      })}
    </ol>
  );
}
