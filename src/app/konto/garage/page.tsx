export const instant = false;

import { saveGarageProfile } from "@/app/actions/konto";
import { Button } from "@/components/ui/button";
import { LICENSE_CLASSES } from "@/lib/konto/labels";
import { requireKontoSession } from "@/lib/konto/session";
import { formatEuroFromCents } from "@/lib/format";

export default async function KontoGaragePage() {
  const { supabase, userId } = await requireKontoSession();
  const [{ data: profile }, { data: garage }, { data: scenarios }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("user_garages").select("*").eq("user_id", userId).limit(1).maybeSingle(),
    supabase.from("financing_scenarios").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Meine Garage und Camper-Profil</h1>
      <p className="text-sm">Diese Werte belegen Zuladung und Gespannprüfung auf jeder Fahrzeugseite vor, sobald du angemeldet bist.</p>
      <form action={saveGarageProfile} className="grid gap-3 sm:grid-cols-2">
        <input type="hidden" name="garage_id" value={garage?.id ?? ""} />
        <label className="text-sm">Anzeigename<input name="display_name" defaultValue={profile?.display_name ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Zugfahrzeug<input name="garage_name" defaultValue={garage?.name ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Anhängelast gebremst O.1 kg<input name="tow_braked" type="number" defaultValue={garage?.tow_capacity_braked_kg ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Anhängelast ungebremst kg<input name="tow_unbraked" type="number" defaultValue={garage?.tow_capacity_unbraked_kg ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">zGG kg<input name="zgg" type="number" defaultValue={garage?.max_weight_kg ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Leergewicht kg<input name="curb" type="number" defaultValue={garage?.curb_weight_kg ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Stützlast kg<input name="nose" type="number" defaultValue={garage?.nose_weight_kg ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Zuggesamtgewicht kg<input name="train" type="number" defaultValue={garage?.gross_train_weight_kg ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-medium">Führerscheinklassen</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {LICENSE_CLASSES.map((item) => (
              <label key={item} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name={`license_${item}`} defaultChecked={profile?.license_classes.includes(item)} />
                {item}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="text-sm">Erwachsene<input name="adults" type="number" defaultValue={profile?.household_adults ?? 2} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Kinder<input name="kids" type="number" defaultValue={profile?.household_kids ?? 0} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Wunschgepäck kg<input name="luggage" type="number" defaultValue={profile?.target_luggage_kg ?? 40} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="pet" defaultChecked={profile?.has_pet} /> Haustier</label>
        <label className="text-sm">Finanzierungsszenario<input name="scenario_name" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Preis Euro<input name="scenario_price" type="number" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Anzahlung Euro<input name="scenario_down" type="number" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Laufzeit Monate<input name="scenario_term" type="number" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Zins Basispunkte<input name="scenario_rate" type="number" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Monatsrate Euro<input name="scenario_monthly" type="number" className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <Button type="submit" variant="cta" className="h-11">Garage speichern</Button>
      </form>
      <ul className="space-y-2">
        {(scenarios ?? []).map((scenario) => (
          <li key={scenario.id} className="text-sm">
            {scenario.name}: {formatEuroFromCents(scenario.monthly_rate_cents)} monatlich, {scenario.term_months ?? "–"} Monate
          </li>
        ))}
      </ul>
    </div>
  );
}
