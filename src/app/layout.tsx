import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { DemoBar, Footer, Header } from "@/components/layout/shell";
import { FavoritesProvider } from "@/components/market/favorites";
import { site } from "@/config/site";
import { isDemo, SITE_URL } from "@/lib/env";
import { display, sans } from "@/lib/fonts";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: site.name,
  title: { default: `Wohnmobile und Wohnwagen kaufen und verkaufen | ${site.name}`, template: `%s | ${site.name}` },
  description: "Wohnmobile und Wohnwagen von Händlern und privat in Deutschland, Österreich und der Schweiz. Mit Filtern für Grundriss, Gewicht und Schlafplätze.",
  openGraph: { type: "website", locale: "de_DE", siteName: site.name },
  formatDetection: { telephone: false },
  twitter: { card: "summary_large_image" },
  // Beispielinserate gehören nicht in Suchmaschinen.
  robots: isDemo ? { index: false, follow: false } : undefined,
};
export const viewport: Viewport = { themeColor: "#1f3a50" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${sans.variable} ${display.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#inhalt" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-white">Zum Inhalt springen</a>
        <FavoritesProvider>
          <DemoBar />
          <Header />
          <main id="inhalt" className="flex-1">{children}</main>
          <Footer />
        </FavoritesProvider>
        <Toaster position="top-center" richColors toastOptions={{ style: { fontFamily: "var(--font-sans)", fontSize: "1rem" } }} />
      </body>
    </html>
  );
}
