import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

// What the browser is allowed to load and send. Even if someone found a way to inject a script,
// the browser would refuse to run files from other websites or send data to them.
// "unsafe-inline" is needed because Next.js writes small inline scripts and styles into each page.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "worker-src 'self'",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self' https://*.supabase.co https://accounts.google.com",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["web-push"],
  // A new value on every release. The service worker uses it to throw away old saved pages and files,
  // so a phone never mixes an old saved page with a new version of the app.
  env: { NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_GIT_COMMIT_SHA ?? String(Date.now()) },
  experimental: {
    // Screens you just visited are kept for a short time, so going back to them is instant.
    // (Saving a notice, a reply and similar actions refresh the affected screens right away.)
    staleTimes: { dynamic: 30, static: 180 },
  },
  async headers() {
    return [
      // Production only: the development server needs looser rules to work.
      ...(isProduction ? [{ source: "/:path*", headers: securityHeaders }] : []),
      {
        // The service worker file must never be cached, or updates would not reach phones.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
