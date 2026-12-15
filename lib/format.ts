// All times are shown in Nigerian time so every student sees the same clock.
const formatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Africa/Lagos",
});

export function formatWhen(iso: string) {
  return formatter.format(new Date(iso));
}

// Midnight today in Nigerian time, as an ISO string, for "today" counts.
export function startOfTodayLagos() {
  const ymd = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return `${ymd}T00:00:00+01:00`;
}

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Africa/Lagos",
});

const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Lagos",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dayLongFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "Africa/Lagos",
});

export function formatTime(iso: string) {
  return timeFormatter.format(new Date(iso));
}

// "Today", "Yesterday" or "Tue, 8 Dec" in Nigerian time, for the day dividers in a conversation.
export function dayLabel(iso: string) {
  const date = new Date(iso);
  const key = dayKeyFormatter.format(date);
  const now = new Date();
  if (key === dayKeyFormatter.format(now)) return "Today";
  if (key === dayKeyFormatter.format(new Date(now.getTime() - 24 * 60 * 60 * 1000))) return "Yesterday";
  return dayLongFormatter.format(date);
}

// Questions no longer have a separate subject. The inbox still needs a short title,
// so we take the first line of the question.
export function deriveSubject(details: string) {
  const firstLine = details.trim().split("\n")[0].replace(/\s+/g, " ");
  return firstLine.length > 80 ? `${firstLine.slice(0, 77).trimEnd()}...` : firstLine;
}

// "6:45 am" today, "Yesterday", otherwise "11 Dec": short enough for a compact list.
export function formatShort(iso: string) {
  const label = dayLabel(iso);
  if (label === "Today") return formatTime(iso);
  if (label === "Yesterday") return label;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" }).format(new Date(iso));
}

// "3:30 pm" if it is today, otherwise "Wed, 16 Dec, 7:00 am" (Nigerian time).
export function formatUntil(iso: string) {
  const label = dayLabel(iso);
  const time = formatTime(iso);
  return label === "Today" ? time : `${label}, ${time}`;
}
