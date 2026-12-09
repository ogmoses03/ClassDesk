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
