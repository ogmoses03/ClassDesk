// A short, readable description of a phone or browser from its technical "user agent" text.
export function deviceLabel(ua: string | null | undefined) {
  if (!ua) return "Unknown device";
  const device = /iPhone/i.test(ua) ? "iPhone" : /iPad/i.test(ua) ? "iPad" : /Android/i.test(ua) ? "Android" : /Windows/i.test(ua) ? "Windows" : /Mac OS X|Macintosh/i.test(ua) ? "Mac" : "Other device";
  const browser = /SamsungBrowser/i.test(ua)
    ? "Samsung Internet"
    : /EdgA?\//i.test(ua)
      ? "Edge"
      : /CriOS|Chrome\//i.test(ua)
        ? "Chrome"
        : /FxiOS|Firefox\//i.test(ua)
          ? "Firefox"
          : /Safari\//i.test(ua)
            ? "Safari"
            : "";
  const inApp = /FBAN|FBAV|Instagram|WhatsApp|Telegram|Line\//i.test(ua) ? " (in-app browser)" : "";
  return `${device}${browser ? ` · ${browser}` : ""}${inApp}`;
}
