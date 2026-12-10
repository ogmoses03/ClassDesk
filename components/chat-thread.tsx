import { dayLabel, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  id: string;
  mine: boolean;
  body: string;
  created_at: string;
  // Shown above a run of someone else's messages. Only needed in chats with several people.
  sender?: string;
}

// A conversation as message bubbles. Your messages sit on the right in the accent colour,
// theirs on the left in a soft tint, with day dividers and a time under each message.
export function ChatThread({ messages }: { messages: ChatMessage[] }) {
  let lastDay = "";
  let lastAuthor = "";

  return (
    <ol aria-label="Conversation" className="space-y-3">
      {messages.map((m) => {
        const day = dayLabel(m.created_at);
        const showDay = day !== lastDay;
        const author = m.mine ? "me" : (m.sender ?? "other");
        const showSender = !m.mine && Boolean(m.sender) && (showDay || author !== lastAuthor);
        lastDay = day;
        lastAuthor = author;

        return (
          <li key={m.id}>
            {showDay ? <p className="mb-3 text-center text-xs text-muted">{day}</p> : null}
            <div className={cn("flex flex-col", m.mine ? "items-end" : "items-start")}>
              {showSender ? <span className="mb-1 px-2 text-xs font-medium text-muted">{m.sender}</span> : null}
              <div
                className={cn(
                  "max-w-[85%] whitespace-pre-line rounded-3xl px-4 py-2.5 text-base leading-relaxed [overflow-wrap:anywhere]",
                  m.mine ? "bg-accent text-accent-contrast" : "bg-accent-tint text-ink",
                )}
              >
                {m.body}
              </div>
              <span className="mt-1 px-2 text-xs text-muted">{formatTime(m.created_at)}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
