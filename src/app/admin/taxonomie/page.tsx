import { saveTaxonomyModel } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/admin/session";

export const instant = false;

export default async function AdminTaxonomyPage() {
  const session = await requireAdminSession(["super_admin", "content_seo"]);
  const [{ data: models }, { data: features }, { data: rates }, { data: chassis }, { data: bodies }, { data: caravans }] = await Promise.all([
    session.supabase.from("makes_models").select("id, category, make, series, model").limit(40),
    session.supabase.from("features").select("id, code, label_de, dms_mapping").limit(40),
    session.supabase.from("vat_rates").select("country_code, rate_bps, label"),
    session.supabase.from("motorhome_specs").select("chassis_brand").limit(40),
    session.supabase.from("motorhome_specs").select("body_type").limit(40),
    session.supabase.from("caravan_specs").select("caravan_type").limit(40),
  ]);
  const unique = (values: Array<string | null>) => [...new Set(values.filter((value): value is string => Boolean(value)))];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Stammdaten und Taxonomie</h1>
      <form action={saveTaxonomyModel} className="grid gap-2 sm:grid-cols-2">
        <select name="category" className="border-input h-11 rounded-lg border px-3">
          <option value="motorhome">Wohnmobil</option>
          <option value="caravan">Wohnwagen</option>
        </select>
        <input name="make" placeholder="Marke" className="border-input h-11 rounded-lg border px-3" />
        <input name="series" placeholder="Baureihe" className="border-input h-11 rounded-lg border px-3" />
        <input name="model" placeholder="Modell" className="border-input h-11 rounded-lg border px-3" />
        <Button type="submit" variant="cta" className="h-11">Modell speichern</Button>
      </form>
      <ul className="text-sm">{(models ?? []).map((model) => <li key={model.id}>{model.make} {model.series} {model.model} · {model.category}</li>)}</ul>
      <section>
        <h2 className="text-xl font-semibold">Features und DMS-Mapping</h2>
        <ul className="text-sm">{(features ?? []).map((feature) => <li key={feature.id}>{feature.code} · {feature.label_de} · {JSON.stringify(feature.dms_mapping)}</li>)}</ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Basisfahrzeuge, Aufbauarten und Grundrisse</h2>
        <p className="text-sm">Basisfahrzeuge: {unique((chassis ?? []).map((item) => item.chassis_brand)).join(", ") || "keine"}</p>
        <p className="text-sm">Aufbauarten: {unique((bodies ?? []).map((item) => item.body_type)).join(", ") || "keine"}</p>
        <p className="text-sm">Wohnwagen-Grundrisse: {unique((caravans ?? []).map((item) => item.caravan_type)).join(", ") || "keine"}</p>
      </section>
      <section>
        <h2 className="text-xl font-semibold">EU-USt.-Sätze</h2>
        <ul className="text-sm">{(rates ?? []).map((rate) => <li key={rate.country_code}>{rate.label}</li>)}</ul>
      </section>
    </div>
  );
}
