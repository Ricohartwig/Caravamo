import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { CookieBanner } from "@/components/consent/cookie-banner";
import { PilotSlot } from "@/components/layout/pilot-slot";
import { RegisterServiceWorker } from "@/components/push/register-sw";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/skip-link";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Caravamo",
    template: "%s · Caravamo",
  },
  description: "Spezialisierter Marktplatz für Wohnmobile und Wohnwagen.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={`${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SkipLink />
        <SiteHeader />
        {children}
        <SiteFooter />
        <CookieBanner />
        <PilotSlot />
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
