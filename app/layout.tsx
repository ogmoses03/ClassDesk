import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import { InstallBanner } from "@/components/install-banner";
import { PwaBoot } from "@/components/pwa-boot";
import { NavigationProgress } from "@/components/navigation-progress";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "ClassDesk", template: "%s | ClassDesk" },
  description:
    "Official class updates, FAQs and structured questions for students and their class and faculty reps.",
  applicationName: "ClassDesk",
  appleWebApp: { capable: true, title: "ClassDesk", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#0f1c2b",
};

// Light is the default. This runs before the page paints, so a student who chose dark mode never sees a white flash.
const themeScript = `try{var t=localStorage.getItem("classdesk-theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${sourceSerif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        {/* A navy strip behind the phone's status bar, so the app reaches the very top of the screen. */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[80] bg-[#0f1c2b]"
          style={{ height: "env(safe-area-inset-top)" }}
        />
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        <InstallBanner />
        {/* Measures real load times on real phones (free plan allows about 10,000 data points a month, so we sample 20% of visits). */}
        <SpeedInsights sampleRate={0.2} />
        {children}
        <PwaBoot />
      </body>
    </html>
  );
}
