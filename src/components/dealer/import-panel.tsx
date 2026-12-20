"use client";

import { useState } from "react";
import { commitDealerImport, previewDealerImport } from "@/app/actions/dealer";
import { Button } from "@/components/ui/button";

type PreviewRow = {
  line: number;
  externalId: string;
  title: string;
  category: string | null;
  preview: string;
  errors: string[];
  corrections: string[];
};

const TARGETS = ["interne_nummer", "kategorie", "marke", "modell", "titel", "preis", "leistung_kw", "kraftstoff", "laenge", "laenge_einheit"];

export function ImportPanel() {
  const [rows, setRows] = useState<PreviewRow[]>([]);
  const [mapping, setMapping] = useState("preis=preis\nkategorie=kategorie");
  const [provider, setProvider] = useState("mobile_de");

  return (
    <div className="space-y-4">
      <label className="block text-sm">
        Anbieter-Mapping
        <select className="border-input mt-1 h-11 w-full rounded-lg border px-3" value={provider} onChange={(event) => setProvider(event.target.value)}>
          <option value="mobile_de">mobile.de</option>
          <option value="syscara">SYSCARA</option>
          <option value="caracamp">Caracamp</option>
        </select>
      </label>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Feldzuordnung Quellspalte=Zielfeld</legend>
        <p className="text-muted-foreground text-sm">Zielfelder: {TARGETS.join(", ")}</p>
        <textarea className="border-input min-h-24 w-full rounded-lg border px-3 py-2" value={mapping} onChange={(event) => setMapping(event.target.value)} />
      </fieldset>
      <form
        className="space-y-3"
        action={async (formData) => {
          formData.set("mapping", mapping);
          formData.set("provider", provider);
          const preview = await previewDealerImport(formData);
          setRows(preview.rows);
        }}
      >
        <input type="file" name="file" accept=".csv,.zip,text/csv,application/zip" required />
        <Button type="submit" variant="outline" className="h-11">Vorschau erzeugen</Button>
      </form>
      {rows.length > 0 ? (
        <table className="w-full text-left text-sm">
          <thead><tr><th>Zeile</th><th>Nr.</th><th>Titel</th><th>Status</th><th>Hinweise</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.line}-${row.externalId}`} className="border-border border-t">
                <td>{row.line}</td>
                <td>{row.externalId}</td>
                <td>{row.title}</td>
                <td>{row.preview === "new" ? "Neu" : row.preview === "updated" ? "Aktualisiert" : row.preview === "unchanged" ? "Unverändert" : "Fehler"}</td>
                <td>{row.errors.length ? `Fehler: ${row.errors.join(" ")}` : ""}{row.corrections.length ? ` Korrektur: ${row.corrections.join(" ")}` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      <form
        action={async (formData) => {
          formData.set("mapping", mapping);
          formData.set("provider", provider);
          await commitDealerImport(formData);
        }}
      >
        <input type="file" name="file" accept=".csv,.zip,text/csv,application/zip" required />
        <Button type="submit" variant="cta" className="mt-2 h-11">Geprüfte Zeilen übernehmen</Button>
      </form>
    </div>
  );
}
