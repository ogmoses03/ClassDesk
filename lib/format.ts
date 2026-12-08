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
