import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Caravamo: Wohnmobile und Wohnwagen", short_name: "Caravamo", description: "Marktplatz für Wohnmobile und Wohnwagen", start_url: "/", display: "standalone", background_color: "#ffffff", theme_color: "#1f3a50", lang: "de", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/apple-icon", sizes: "180x180", type: "image/png" }] };
}
