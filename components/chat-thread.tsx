import { Avatar } from "@/components/avatar";
import { dayLabel, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  id: string;
  mine: boolean;
  body: string;
  created_at: string;
}

// A conversation as message bubbles with avatars. Your messages sit on the right in the accent
// colour, theirs on the left in a soft tint, with day dividers and a time under each message.
export function ChatThread({
  messages,
  mineName,
  otherName,
}: {
  messages: ChatMessage[];
  mineName: string;
  otherName: string;
}) {
  let lastDay = "";

  return (
    <ol aria-label="Conversation" className="space-y-4">
      {messages.map((m) => {
        const day = dayLabel(m.created_at);
        const showDay = day !== lastDay;
        lastDay = day;

        return (
          <li key={m.id}>
            {showDay ? <p className="mb-3 text-center text-xs text-muted">{day}</p> : null}
            <div className={cn("flex items-end gap-2", m.mine && "flex-row-reverse")}>
              <Avatar name={m.mine ? mineName : otherName} tone={m.mine ? "solid" : "tint"} className="size-8 text-xs" />
              <div className={cn("flex min-w-0 max-w-[78%] flex-col", m.mine ? "items-end" : "items-start")}>
                <div
                  className={cn(
                    "whitespace-pre-line rounded-3xl px-4 py-2.5 text-base leading-relaxed [overflow-wrap:anywhere]",
                    m.mine ? "bg-accent text-accent-contrast" : "bg-accent-tint text-ink",
                  )}
                >
                  {m.body}
                </div>
                <span className="mt-1 px-2 text-xs text-muted">{formatTime(m.created_at)}</span>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
