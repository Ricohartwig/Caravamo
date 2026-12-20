import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MediaUploader } from "@/components/media/media-uploader";
import { isDesignSystemEnabled } from "@/lib/env";

export const metadata: Metadata = {
  title: "Medien-Upload",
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
      className="mx-auto w-full max-w-4xl px-4 py-10 outline-none"
    >
      <h1 className="text-foreground text-3xl font-semibold">Medien-Upload</h1>
      <p className="text-muted-foreground mt-3 max-w-2xl">
        Wiederverwendbare Upload-Fläche für Fahrzeugfotos. Ohne Anmeldung und
        R2-Zugangsdaten bleibt die Seite in der lokalen Vorschau.
      </p>
      <div className="mt-8">
        <MediaUploader
          demo
          initialItems={[
            {
              id: "demo-1",
              categoryTag: "exterior",
              sortOrder: 0,
              isPrimary: true,
              gvaCompliant: true,
              altText: "Wohnmobil von vorne",
            },
            {
              id: "demo-2",
              categoryTag: "interior",
              sortOrder: 1,
              isPrimary: false,
              gvaCompliant: false,
              altText: "Innenraum mit geringer Auflösung",
            },
          ]}
        />
      </div>
    </main>
  );
}
