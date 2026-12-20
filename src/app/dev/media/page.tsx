import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MediaUploader } from "@/components/media/media-uploader";
import { VehicleImage } from "@/components/media/vehicle-image";
import { isDesignSystemEnabled } from "@/lib/env";

export const metadata: Metadata = {
  title: "Medien-Pipeline",
  robots: { index: false, follow: false },
};

export default function MediaDevPage() {
  if (!isDesignSystemEnabled()) {
    notFound();
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-10 outline-none sm:px-6"
    >
      <header className="max-w-3xl space-y-3">
        <p className="text-primary text-sm font-medium tracking-wide uppercase">
          Intern · Stufe 3
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Medien-Upload und R2-Auslieferung
        </h1>
        <p className="text-muted-foreground leading-7">
          Der Uploader prüft die Google-Vehicle-Ads-Mindestauflösung, erlaubt
          Kategorie-Tags, Titelbild und Sortierung per Drag-and-drop oder
          Tastatur. Öffentliche Bilder kommen vom R2-CDN, private Dokumente nur
          über kurzlebige signierte URLs.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">VehicleImage mit srcSet</h2>
        <VehicleImage
          keys={{
            thumb:
              "data:image/svg+xml;utf8," +
              encodeURIComponent(
                "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%' height='100%' fill='#1B4332'/><text x='50%' y='50%' fill='white' text-anchor='middle'>thumb</text></svg>",
              ),
            card:
              "data:image/svg+xml;utf8," +
              encodeURIComponent(
                "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'><rect width='100%' height='100%' fill='#1B4332'/><text x='50%' y='50%' fill='white' text-anchor='middle'>card 800x600</text></svg>",
              ),
            full:
              "data:image/svg+xml;utf8," +
              encodeURIComponent(
                "<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='1200'><rect width='100%' height='100%' fill='#1B4332'/><text x='50%' y='50%' fill='white' text-anchor='middle'>full</text></svg>",
              ),
          }}
          alt="Beispiel eines voroptimierten Fahrzeugfotos"
          width={800}
          height={600}
          className="bg-muted w-full max-w-xl rounded-xl"
        />
      </section>

      <MediaUploader demoMode />
    </main>
  );
}
