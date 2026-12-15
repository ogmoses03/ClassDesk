// Small safety helpers shared by server actions and routes.
// Everything here assumes the person calling us may be hostile and may send any text at all.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Only ever lets a redirect stay inside this site. Rejects full web addresses, "//host",
// backslashes (some browsers treat "/\host" as "//host") and hidden control characters.
export function safePath(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const path = value.trim();
  if (path.length === 0 || path.length > 300) return fallback;
  if (!path.startsWith("/") || path.startsWith("//")) return fallback;
  if (path.includes("\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(path)) return fallback;
  return path;
}

// Returns the text if it is a real id, otherwise an empty string (the database will then refuse it).
export function cleanId(value: unknown): string {
  const text = typeof value === "string" ? value.trim() : "";
  return UUID.test(text) ? text : "";
}

const GENERIC = "Something went wrong. Please try again.";

// Turns a database error into text that is safe to show. The database only raises plain,
// student-friendly messages with code P0001, so those pass through; everything else
// (table names, constraint names, SQL details) is replaced with a generic message.
export function dbMessage(error: { code?: string; message?: string } | null | undefined, fallback = GENERIC): string {
  if (!error) return fallback;
  if (error.code === "P0001" && error.message && error.message.length <= 200) return error.message;
  return fallback;
}

// Messages carried in the address bar (?error=...) can be written by anyone, so they are
// shortened and cleaned before they are shown.
export function cleanBanner(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return undefined;
  return text.length > 160 ? `${text.slice(0, 157)}...` : text;
}
