import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildImportLogDetails,
  importErrorCsv,
  parseMobileCsv,
  previewStatus,
} from "@/lib/dms/mobile-csv-parser";

const csv = readFileSync(
  path.resolve(__dirname, "../../../fixtures/mobile-demo-import.csv"),
  "utf8",
);

describe("parseMobileCsv", () => {
  const rows = parseMobileCsv(csv, [
    {
      code: "kastenwagen",
      appliesTo: ["motorhome"],
      dmsMapping: { mobile_de: "kastenwagen" },
    },
  ]);

  it("liest drei Wohnmobile und zwei Wohnwagen", () => {
    expect(rows).toHaveLength(5);
    expect(rows.filter((row) => row.category === "motorhome")).toHaveLength(3);
    expect(rows.filter((row) => row.category === "caravan")).toHaveLength(2);
  });

  it("entfernt Motorfelder beim Wohnwagen und liest 744 mm als Zentimeter", () => {
    const faulty = rows.find((row) => row.externalId === "WW-2002");
    expect(faulty?.powerKw).toBeNull();
    expect(faulty?.fuel).toBeNull();
    expect(faulty?.mileageKm).toBeNull();
    expect(faulty?.lengthCm).toBe(744);
    expect(faulty?.corrections.some((item) => item.includes("0 kW"))).toBe(true);
    expect(faulty?.corrections.some((item) => item.includes("mm"))).toBe(true);
  });

  it("protokolliert die fehlerhafte Zeile ohne Preis", () => {
    const faulty = rows.find((row) => row.externalId === "WW-2002");
    expect(faulty?.errors).toContain("Preis fehlt.");
    expect(previewStatus(faulty!, null)).toBe("error");
    const log = importErrorCsv(rows);
    expect(log).toContain("WW-2002");
    expect(log).toContain("Preis fehlt.");
  });

  it("normalisiert Benzin/Gasolina beim Wohnmobil", () => {
    const adria = rows.find((row) => row.externalId === "WM-1002");
    expect(adria?.fuel).toBe("petrol");
    expect(adria?.errors).toHaveLength(0);
  });

  it("schreibt zeilenweise Fehler und Korrekturen ins Import-Log", () => {
    const details = buildImportLogDetails(rows);
    const faulty = details.rows.find((row) => row.externalId === "WW-2002");
    expect(faulty?.errors).toContain("Preis fehlt.");
    expect(faulty?.corrections.some((item) => item.includes("0 kW"))).toBe(true);
  });
});
