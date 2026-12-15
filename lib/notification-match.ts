// Does the screen you are on count as "opening" what a notification points to?
// Shared by the browser (to decide whether anything needs clearing) and the server (to clear it).
export function pathMatches(pathname: string, link: string) {
  if (pathname === link) return true;
  // Broad links like "/dashboard" only count when you are on exactly that page.
  if (link === "/dashboard" || link === "/rep" || link === "/" || link === "/admin") return false;
  return pathname.startsWith(`${link}/`);
}
