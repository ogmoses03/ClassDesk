// Details shown on the Privacy Policy and Terms pages.
// Set these in Vercel (Settings, Environment Variables) so the pages show who to contact:
//   NEXT_PUBLIC_CONTACT_EMAIL  an address people can write to (for privacy requests and complaints)
//   NEXT_PUBLIC_OPERATOR_NAME  the person or organisation running ClassDesk (defaults to "The ClassDesk team")
export const SITE = {
  name: "ClassDesk",
  operator: process.env.NEXT_PUBLIC_OPERATOR_NAME?.trim() || "The ClassDesk team",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null,
  updated: "17 December 2026",
} as const;
