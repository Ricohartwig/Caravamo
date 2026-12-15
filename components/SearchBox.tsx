import Link from "next/link";
import { Search } from "lucide-react";
import { BodyGlyph, type BodyGlyphKind } from "@/components/BodyGlyph";
import { formatOfferCount } from "@/lib/format";
import { conditions } from "@/lib/listing-options";
import { listManufacturers } from "@/lib/manufacturers";

const homeBodies: Array<{ href: string; label: string; glyph: BodyGlyphKind }> = [
  { href: "/suche?body=Teilintegriert", label: "Teilintegriert", glyph: "teil" },
  { href: "/suche?body=Vollintegriert", label: "Integriert", glyph: "voll" },
  { href: "/suche?body=Alkoven", label: "Alkoven", glyph: "alkoven" },
  { href: "/suche?body=Kastenwagen%20(Campervan)", label: "Kastenwagen", glyph: "kasten" },
  { href: "/suche?type=Wohnwagen", label: "Wohnwagen", glyph: "wohnwagen" },
  { href: "/suche?type=Dachzelt%2FFaltanh%C3%A4nger", label: "Dachzelt", glyph: "dachzelt" },
];

const homeScript = `
(function () {
  var form = document.getElementById("home-search");
  if (!form || form.getAttribute("data-ready") === "1") return;
  form.setAttribute("data-ready", "1");
  form.addEventListener("submit", function () {
    var fields = form.elements;
    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      if (!field.name || field.type === "submit" || field.type === "button") continue;
      if (field.value === "") field.disabled = true;
    }
  });
})();
`;

export function SearchBox({ count }: { count: number | null }) {
  return (
    <div className="surface-card rounded-[1.6rem] p-4 shadow-[0_18px_50px_rgba(15,26,22,0.12)] sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">Schnellsuche</p>
          <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight">Wohnmobile und Wohnwagen kaufen</h2>
        </div>
        <Link href="/suche?erweitert=1" className="text-sm font-semibold text-pine hover:underline">
          Alle Filter öffnen
        </Link>
      </div>
      <ul className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {homeBodies.map((entry) => (
          <li key={entry.label}>
            <Link
              href={entry.href}
              className="group flex h-full min-h-[5.5rem] flex-col items-center justify-center gap-2 rounded-xl border border-line bg-card px-2 py-3 text-center text-[0.7rem] font-semibold leading-tight text-pine transition hover:border-pine hover:bg-sand focus-visible:border-pine focus-visible:bg-sand focus-visible:outline-none sm:text-xs"
            >
              <BodyGlyph kind={entry.glyph} className="h-8 w-14 text-pine transition group-hover:scale-[1.03]" />
              {entry.label}
            </Link>
          </li>
        ))}
      </ul>
      <form
        id="home-search"
        action="/suche"
        method="get"
        aria-label="Fahrzeugsuche"
        className="mt-5 grid gap-3 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end"
      >
        <label htmlFor="brand" className="text-sm font-medium">
          Marke
          <input id="brand" name="brand" list="marken-vorschlaege" className="field-control" />
        </label>
        <label htmlFor="condition" className="text-sm font-medium">
          Zustand
          <select id="condition" name="condition" defaultValue="" className="field-control">
            <option value="">Neu und gebraucht</option>
            {conditions.map((condition) => (
              <option key={condition} value={condition}>
                {condition}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="sleep-min" className="text-sm font-medium">
          Schlafplätze mind.
          <select id="sleep-min" name="sleep_min" defaultValue="" className="field-control">
            <option value="">Egal</option>
            {[2, 3, 4, 5, 6].map((places) => (
              <option key={places} value={places}>
                {places}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn-pine h-12 px-5">
          <Search aria-hidden="true" className="size-4" />
          {count === null ? "Suchen" : formatOfferCount(count)}
        </button>
        <datalist id="marken-vorschlaege">
          {listManufacturers().map((entry) => (
            <option key={entry.slug} value={entry.name} />
          ))}
        </datalist>
        <script dangerouslySetInnerHTML={{ __html: homeScript }} />
      </form>
    </div>
  );
}
