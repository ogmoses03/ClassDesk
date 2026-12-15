import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ClassDesk",
    short_name: "ClassDesk",
    description: "Official class updates and structured questions for your class and faculty reps.",
    // Opens straight on Updates (reps are sent to their inbox from there) instead of taking a detour through the home page.
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    categories: ["education", "productivity"],
    lang: "en",
    shortcuts: [
      { name: "Updates", short_name: "Updates", url: "/dashboard" },
      { name: "FAQs", short_name: "FAQs", url: "/dashboard/faqs" },
    ],
    background_color: "#0f1c2b",
    theme_color: "#0f1c2b",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
