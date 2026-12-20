import type { DmsAdapter, DmsFeedConfig } from "@/lib/dms/adapters/types";
import { parseMobileCsv } from "@/lib/dms/mobile-csv-parser";

function feedAdapter(provider: DmsAdapter["provider"]): DmsAdapter {
  return {
    provider,
    async pull(feed: DmsFeedConfig) {
      if (!feed.endpointUrl || feed.syncMode === "manual") return [];
      const response = await fetch(feed.endpointUrl, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Feed ${provider} antwortete mit ${response.status}`);
      }
      const contentType = response.headers.get("content-type") ?? "";
      const body = await response.text();
      if (contentType.includes("json") || body.trim().startsWith("{") || body.trim().startsWith("[")) {
        const parsed = JSON.parse(body) as unknown;
        const records = Array.isArray(parsed) ? parsed : [parsed];
        const header = "interne_nummer;kategorie;marke;modell;titel;preis;leistung_kw;kraftstoff;laenge;laenge_einheit";
        const lines = records.map((record) => {
          const item = record as Record<string, unknown>;
          return [
            item.interne_nummer ?? item.id ?? "",
            item.kategorie ?? item.category ?? "",
            item.marke ?? item.make ?? "",
            item.modell ?? item.model ?? "",
            item.titel ?? item.title ?? "",
            item.preis ?? item.price ?? "",
            item.leistung_kw ?? item.power ?? "",
            item.kraftstoff ?? item.fuel ?? "",
            item.laenge ?? item.length ?? "",
            item.laenge_einheit ?? "cm",
          ].join(";");
        });
        return parseMobileCsv([header, ...lines].join("\n"), [], provider === "custom" ? "mobile_de" : provider);
      }
      return parseMobileCsv(body, [], provider === "custom" ? "mobile_de" : provider);
    },
  };
}

export const dmsAdapters: Record<DmsAdapter["provider"], DmsAdapter> = {
  mobile_de: feedAdapter("mobile_de"),
  syscara: feedAdapter("syscara"),
  caracamp: feedAdapter("caracamp"),
  custom: feedAdapter("custom"),
};
