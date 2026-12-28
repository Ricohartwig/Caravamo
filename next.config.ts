import type { NextConfig } from "next";

const origin = (url?: string) => { try { return url ? new URL(url).origin : ""; } catch { return ""; } };
const supabase = origin(process.env.NEXT_PUBLIC_SUPABASE_URL);
const media = origin(process.env.NEXT_PUBLIC_MEDIA_URL);
const r2 = process.env.R2_ENDPOINT ? origin(process.env.R2_ENDPOINT) : process.env.R2_ACCOUNT_ID ? `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : "";
const dev = process.env.NODE_ENV === "development";
// Die Vercel-Werkzeugleiste gibt es nur in Vorschauen.
const preview = process.env.VERCEL_ENV === "preview" ? "https://vercel.live" : "";

/** Erlaubt nur die Dienste, die die Seite wirklich nutzt. */
const csp = Object.entries({
  "default-src": ["'self'"],
  "script-src": ["'self'", "'unsafe-inline'", dev ? "'unsafe-eval'" : "", preview],
  "style-src": ["'self'", "'unsafe-inline'", preview],
  "img-src": ["'self'", "data:", "blob:", media, preview, preview && "https://vercel.com"],
  "font-src": ["'self'", preview],
  "connect-src": ["'self'", supabase, supabase.replace("https:", "wss:"), r2, "https://video.bunnycdn.com", preview, preview && "wss://ws-us3.pusher.com"],
  "frame-src": ["https://iframe.mediadelivery.net", "https://www.openstreetmap.org", preview],
  "form-action": ["'self'", "https://checkout.stripe.com", "https://billing.stripe.com"],
  "frame-ancestors": ["'self'"], "base-uri": ["'self'"], "object-src": ["'none'"],
}).map(([k, v]) => `${k} ${v.filter(Boolean).join(" ")}`).join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: { "/**": ["./src/fonts/barlow-latin-700.ttf"] },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
