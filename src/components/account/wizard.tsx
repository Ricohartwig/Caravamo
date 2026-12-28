"use client";
import { Check, CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { saveListing, setListingStatus } from "@/actions/account";
import { FloorplanDrawing, VehicleDrawing } from "@/components/market/drawing";
import { ListingCard } from "@/components/market/listing-card";
import { Notice } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Segmented, Select, Textarea } from "@/components/ui/form";
import { missingFields, toDraft, validateDraft, type Draft, type DraftErrors } from "@/lib/draft";
import { isDemo } from "@/lib/env";
import type { Listing, Media } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BEDS, CATEGORIES, COUNTRIES, FEATURES, FUELS, GEARBOXES, keysOf, type Country, type Fuel, type Gearbox } from "@/lib/vehicle";
import { MediaEditor } from "./media-editor";
import { PurchaseButton } from "./purchase-button";

const STEPS = ["Fahrzeug", "Grundriss und Maße", "Ausstattung", "Bilder", "Preis und Text", "Prüfen"] as const;
const FIELDS: (keyof Draft)[][] = [
  ["category", "condition", "make", "model", "baseVehicle", "firstRegistration", "mileageKm", "powerKw", "gearbox", "fuel", "emissionClass", "previousOwners"],
  ["beds", "sleeps", "seats", "lengthCm", "widthCm", "heightCm", "gvwKg", "massKg"], ["features", "huUntil", "gasUntil"], [],
  ["title", "description", "price", "currency", "negotiable", "vatDeductible", "postalCode", "city", "country"], [],
];
const MAKES = ["Adria", "Bürstner", "Carado", "Challenger", "Chausson", "Clever", "Concorde", "Dethleffs", "Eura Mobil", "Fendt", "Font Vendôme", "Ford", "Frankia", "Globecar", "Hobby", "Hymer", "Itineo", "Kabe", "Karmann-Mobil", "Knaus", "La Strada", "LMC", "Malibu", "McLouis", "Mercedes-Benz", "Mobilvetta", "Mooveo", "Morelo", "Niesmann+Bischoff", "Pilote", "Pössl", "Rapido", "Roller Team", "Sunlight", "Tabbert", "T@B", "VW", "Weinsberg", "Westfalia", "Wilk"];

export function Wizard({ listing, seller, dealer, paid, canPublishWithPlan, initialStep = 0 }: { initialStep?: number; listing: Listing | null; seller: "private" | "dealer"; dealer: Listing["dealer"]; paid: boolean; canPublishWithPlan: boolean }) {
  const router = useRouter();
  const [id, setId] = useState(listing?.id ?? null);
  const [draft, setDraft] = useState<Draft>(() => toDraft(listing));
  const [media, setMedia] = useState<Media[]>(listing?.media ?? []);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [step, setStep] = useState(initialStep);
  const [saving, setSaving] = useState(false);
  const [pending, start] = useTransition();
  const [savedDraft, setSavedDraft] = useState(() => JSON.stringify(toDraft(listing)));
  const heading = useRef<HTMLHeadingElement>(null);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => { setDraft((d) => ({ ...d, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined })); };
  const dirty = JSON.stringify(draft) !== savedDraft;
  const images = media.filter((m) => m.kind === "image").length;
  const missing = missingFields(draft, images);
  const caravan = draft.category === "wohnwagen";
  const live = listing?.status === "active";

  useEffect(() => {
    if (!dirty || isDemo) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  /** Speichert den Entwurf und liefert seine ID, oder null bei einem Fehler. */
  async function save(): Promise<string | null> {
    const check = validateDraft(draft);
    if (!check.data) {
      setErrors(check.errors);
      const first = FIELDS.findIndex((f) => f.some((k) => check.errors[k]));
      if (first >= 0) setStep(first);
      toast.error("Bitte prüf die markierten Felder.");
      return null;
    }
    if (isDemo) return "demo";
    if (id && !dirty) return id;
    setSaving(true);
    const r = await saveListing(id, draft).catch(() => ({ ok: false as const, message: "Keine Verbindung. Deine Eingaben bleiben hier stehen, bitte versuch es gleich noch einmal.", errors: undefined }));
    setSaving(false);
    if (!r.ok) {
      if (r.errors) { setErrors(r.errors); const first = FIELDS.findIndex((f) => f.some((k) => r.errors?.[k])); if (first >= 0) setStep(first); }
      toast.error(r.message);
      return null;
    }
    setSavedDraft(JSON.stringify(draft));
    if (r.id) setId(r.id);
    return r.id ?? id;
  }
  const show = (n: number) => { setStep(n); requestAnimationFrame(() => { window.scrollTo({ top: 0 }); heading.current?.focus({ preventScroll: true }); }); };
  const goto = async (n: number) => {
    if (n === step) return;
    if (step === 0 && !draft.category) { setErrors({ category: "Bitte wähl den Fahrzeugtyp." }); return; }
    const isNew = !id && !isDemo, saved = await save();
    if (!saved) return;
    // Beim ersten Speichern bekommt der Entwurf seine eigene Adresse. Die Seite lädt ihn dort neu und öffnet den gewünschten Schritt.
    if (isNew) router.replace(`/konto/inserate/${saved}?schritt=${n + 1}`); else show(n);
  };
  const finish = () => start(async () => {
    const current = await save();
    if (!current) return;
    if (isDemo) { toast.info("Im Demo-Modus wird nichts gespeichert. Später geht dein Inserat hier online."); return; }
    if (live) { toast.success("Änderungen gespeichert."); router.push("/konto"); return; }
    const r = await setListingStatus(current, "active");
    if (r.ok) { toast.success("Dein Inserat ist online."); router.push("/konto"); } else toast.error(r.message);
  });

  const onPlz = async (postalCode: string, country: Country) => {
    if (postalCode.length < (country === "DE" ? 5 : 4)) return;
    try {
      const { place } = await (await fetch(`/api/plz?land=${country}&plz=${postalCode}`)).json();
      if (place) set("city", place.split(",")[0]); else setErrors((e) => ({ ...e, postalCode: `Diese PLZ gibt es in ${COUNTRIES[country]} nicht.` }));
    } catch { /* Ort lässt sich von Hand eintragen */ }
  };

  const text = (key: keyof Draft, label: string, props: React.ComponentProps<"input"> & { hint?: string; optional?: boolean } = {}) => {
    const { hint, optional, ...rest } = props;
    return <Field label={label} hint={hint} optional={optional} error={errors[key]}>{(p) => <Input {...p} value={String(draft[key])} onChange={(e) => set(key, e.target.value as never)} {...rest} />}</Field>;
  };
  const number = (key: keyof Draft, label: string, props: { hint?: string; optional?: boolean; placeholder?: string } = {}) => text(key, label, { inputMode: "numeric", ...props });

  const preview = useMemo<Listing>(() => {
    const n = (v: string) => (v ? Number(v.replace(/\D/g, "")) : null);
    return { ...(listing ?? { id: "vorschau", slug: "vorschau", status: "draft", sellerType: seller, dealer, priceEur: null, lat: null, lng: null, maxImages: 8, allowsVideo: false, topUntil: null, publishedAt: null, expiresAt: null, updatedAt: "" }),
      title: draft.title, category: draft.category || null, condition: draft.condition, make: draft.make || "Marke", model: draft.model || "Modell", baseVehicle: draft.baseVehicle, firstRegistration: draft.firstRegistration ? `${draft.firstRegistration}-01` : null,
      mileageKm: n(draft.mileageKm), powerKw: n(draft.powerKw), gearbox: draft.gearbox || null, fuel: draft.fuel || null, emissionClass: "", previousOwners: null, gvwKg: n(draft.gvwKg), massKg: n(draft.massKg), sleeps: n(draft.sleeps), seats: n(draft.seats),
      lengthCm: n(draft.lengthCm), widthCm: n(draft.widthCm), heightCm: n(draft.heightCm), beds: draft.beds, features: draft.features, huUntil: null, gasUntil: null, description: draft.description, price: n(draft.price), currency: draft.currency,
      negotiable: draft.negotiable, vatDeductible: draft.vatDeductible, postalCode: draft.postalCode, city: draft.city || "Ort", country: draft.country, media } as Listing;
  }, [draft, listing, media, seller, dealer]);

  return (
    <div>
      <nav aria-label="Schritte" className="scrollbar-none -mx-4 overflow-x-auto px-4">
        <ol className="flex min-w-max border-b">
          {STEPS.map((label, i) => {
            const done = i < 5 && !missing.some((m) => m.step === i) && (i === 3 || FIELDS[i].some((k) => (Array.isArray(draft[k]) ? (draft[k] as string[]).length : draft[k] && draft[k] !== "gebraucht" && draft[k] !== "EUR" && draft[k] !== "DE")));
            return (
              <li key={label}>
                <button type="button" onClick={() => void goto(i)} aria-current={i === step ? "step" : undefined} className={cn("-mb-px flex items-center gap-1.5 border-b-3 border-transparent px-3 py-3 font-medium whitespace-nowrap hover:bg-muted", i === step ? "border-accent font-semibold" : "text-muted-foreground")}>
                  {done && <Check aria-label="Erledigt" className="size-4 text-success" />}{label}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="mt-7 max-w-3xl">
        <h2 ref={heading} tabIndex={-1} className="text-3xl outline-none">{step === 5 ? "Prüfen und veröffentlichen" : STEPS[step]}</h2>

        {step === 0 && (
          <div className="mt-5 grid gap-6">
            <fieldset aria-describedby={errors.category ? "cat-e" : undefined}>
              <legend className="mb-2 font-medium">Fahrzeugtyp</legend>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {keysOf(CATEGORIES).map((c) => (
                  <label key={c} className={cn("cursor-pointer rounded-md border p-3 hover:border-primary has-focus-visible:outline-3 has-focus-visible:outline-ring", draft.category === c && "border-primary bg-muted outline-2 -outline-offset-2 outline-primary")}>
                    <input type="radio" name="category" value={c} checked={draft.category === c} onChange={() => set("category", c)} className="sr-only" />
                    <VehicleDrawing category={c} scaleTo={780} paint={{ body: "#dbe3e8", accent: "#f0a51f" }} /><span className="mt-1 block text-center font-semibold">{CATEGORIES[c].label}</span>
                  </label>
                ))}
              </div>
              {errors.category && <p id="cat-e" role="alert" className="mt-2 font-medium text-destructive">{errors.category}</p>}
            </fieldset>
            <Segmented name="condition" legend="Zustand" className="max-w-xs" value={draft.condition} onChange={(v) => set("condition", v)} options={[{ value: "gebraucht", label: "Gebraucht" }, { value: "neu", label: "Neu" }]} />
            <div className="grid gap-5 sm:grid-cols-2">
              {text("make", "Marke", { list: "marken", placeholder: "z. B. Hymer", autoComplete: "off" })}
              <datalist id="marken">{MAKES.map((m) => <option key={m} value={m} />)}</datalist>
              {text("model", "Modell", { placeholder: "z. B. Exsis-i 474", autoComplete: "off" })}
              {draft.condition === "gebraucht" && text("firstRegistration", "Erstzulassung", { type: "month", placeholder: "JJJJ-MM" })}
              {!caravan && number("mileageKm", "Kilometerstand", { placeholder: "z. B. 42000" })}
              {!caravan && number("powerKw", "Leistung in kW", { placeholder: "z. B. 103", hint: draft.powerKw && Number(draft.powerKw) ? `Das sind ${Math.round(Number(draft.powerKw) * 1.35962)} PS.` : undefined })}
              {!caravan && <Field label="Getriebe">{(p) => <Select {...p} value={draft.gearbox} onChange={(e) => set("gearbox", e.target.value as Gearbox | "")}><option value="">Bitte wählen</option>{keysOf(GEARBOXES).map((g) => <option key={g} value={g}>{GEARBOXES[g]}</option>)}</Select>}</Field>}
              {!caravan && <Field label="Kraftstoff">{(p) => <Select {...p} value={draft.fuel} onChange={(e) => set("fuel", e.target.value as Fuel | "")}><option value="">Bitte wählen</option>{keysOf(FUELS).map((g) => <option key={g} value={g}>{FUELS[g]}</option>)}</Select>}</Field>}
              {!caravan && text("baseVehicle", "Basisfahrzeug", { optional: true, placeholder: "z. B. Fiat Ducato" })}
              {!caravan && text("emissionClass", "Schadstoffklasse", { optional: true, placeholder: "z. B. Euro 6d" })}
              {draft.condition === "gebraucht" && number("previousOwners", "Vorbesitzer", { optional: true })}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="mt-5 grid gap-6">
            <fieldset>
              <legend className="mb-2 font-medium">Welche Betten gibt es? <span className="font-normal text-muted-foreground">(mehrere möglich)</span></legend>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {keysOf(BEDS).map((b) => (
                  <label key={b} className={cn("cursor-pointer rounded-md border p-3 hover:border-primary has-focus-visible:outline-3 has-focus-visible:outline-ring", draft.beds.includes(b) && "border-primary bg-muted outline-2 -outline-offset-2 outline-primary")}>
                    <input type="checkbox" checked={draft.beds.includes(b)} onChange={() => set("beds", draft.beds.includes(b) ? draft.beds.filter((x) => x !== b) : [...draft.beds, b])} className="sr-only" />
                    <FloorplanDrawing bed={b} category={draft.category || "teilintegriert"} /><span className="mt-1.5 block text-center font-semibold">{BEDS[b].label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
              {number("sleeps", "Schlafplätze")}{!caravan && number("seats", "Sitze mit Gurt")}
              {number("lengthCm", "Länge in cm", { placeholder: "599" })}{number("widthCm", "Breite in cm", { optional: true, placeholder: "205" })}{number("heightCm", "Höhe in cm", { optional: true, placeholder: "261" })}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {number("gvwKg", "Zulässiges Gesamtgewicht in kg", { placeholder: "3500", hint: "Fahrzeugschein, Feld F.1 oder F.2" })}
              {number("massKg", "Masse in fahrbereitem Zustand in kg", { optional: true, placeholder: "2890", hint: "Fahrzeugschein, Feld G. Daraus berechnen wir die Zuladung." })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-5 grid gap-6">
            <fieldset><legend className="sr-only">Ausstattung</legend><div className="grid gap-x-6 sm:grid-cols-2">{keysOf(FEATURES).map((f) => <Checkbox key={f} label={FEATURES[f]} checked={draft.features.includes(f)} onChange={() => set("features", draft.features.includes(f) ? draft.features.filter((x) => x !== f) : [...draft.features, f])} />)}</div></fieldset>
            <div className="grid gap-5 sm:grid-cols-2">{text("huUntil", "HU gültig bis", { type: "month", placeholder: "JJJJ-MM", optional: true, hint: "TÜV, Pickerl oder MFK" })}{text("gasUntil", "Gasprüfung gültig bis", { type: "month", placeholder: "JJJJ-MM", optional: true })}</div>
          </div>
        )}

        {step === 3 && <div className="mt-5"><p className="mb-4 text-muted-foreground">Am besten wirken Tageslicht und eine Ansicht schräg von vorn. Danach: Wohnraum, Bett, Küche, Bad und Mängel.</p><MediaEditor listingId={isDemo ? null : id} media={media} onChange={setMedia} maxImages={listing?.maxImages ?? (seller === "dealer" ? 30 : 8)} allowsVideo={listing?.allowsVideo ?? seller === "dealer"} ensureSaved={save} />
          {seller === "private" && !isDemo && id && !(listing?.allowsVideo) && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md bg-muted px-4 py-3"><span>Du brauchst mehr als 8 Bilder?</span><PurchaseButton listingId={id} purchase="medien" seller={seller} label="Extra ansehen" before={save} /></div>}</div>}

        {step === 4 && (
          <div className="mt-5 grid gap-5">
            {text("title", "Titel", { maxLength: 90, placeholder: "z. B. Teilintegrierter mit Einzelbetten und Solar", hint: "Marke und Modell stehen schon darüber. Nenn hier, was das Fahrzeug besonders macht." })}
            <Field label="Beschreibung" optional error={errors.description} hint={`${draft.description.length.toLocaleString("de-DE")} von 6.000 Zeichen`}>{(p) => <Textarea {...p} rows={9} maxLength={6000} value={draft.description} onChange={(e) => set("description", e.target.value)} placeholder="Zustand, Wartung, Extras, bekannte Mängel, Grund für den Verkauf" />}</Field>
            <div className="grid grid-cols-[1fr_8rem] gap-4 sm:max-w-md">
              {number("price", "Preis", { placeholder: "48900" })}
              <Field label="Währung">{(p) => <Select {...p} value={draft.currency} onChange={(e) => set("currency", e.target.value as "EUR" | "CHF")}><option value="EUR">Euro</option><option value="CHF">Franken</option></Select>}</Field>
            </div>
            <div><Checkbox label="Preis ist verhandelbar" checked={draft.negotiable} onChange={(e) => set("negotiable", e.target.checked)} />{seller === "dealer" && <Checkbox label="MwSt. ausweisbar" checked={draft.vatDeductible} onChange={(e) => set("vatDeductible", e.target.checked)} />}</div>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Land">{(p) => <Select {...p} value={draft.country} onChange={(e) => { const c = e.target.value as Country; set("country", c); setErrors((x) => ({ ...x, postalCode: undefined })); void onPlz(draft.postalCode, c); }}>{keysOf(COUNTRIES).map((c) => <option key={c} value={c}>{COUNTRIES[c]}</option>)}</Select>}</Field>
              {text("postalCode", "PLZ", { inputMode: "numeric", maxLength: 5, onBlur: () => void onPlz(draft.postalCode.trim(), draft.country) })}
              {text("city", "Ort")}
            </div>
            <p className="text-[0.95rem] text-muted-foreground">Im Inserat stehen nur PLZ und Ort. Interessenten schreiben dir über das Kontaktformular.</p>
          </div>
        )}

        {step === 5 && (
          <div className="mt-5 grid gap-8 sm:grid-cols-[minmax(0,21rem)_1fr]">
            <div inert><ListingCard listing={preview} /></div>
            <div>
              {missing.length > 0 ? (
                <Notice tone="warning" title="Das fehlt noch"><ul className="mt-2 grid gap-1.5">{missing.map((m) => <li key={m.label}><button type="button" onClick={() => show(m.step)} className="inline-flex items-center gap-2 text-left underline underline-offset-4"><CircleAlert aria-hidden className="size-4 shrink-0" />{m.label}</button></li>)}</ul></Notice>
              ) : live || paid || canPublishWithPlan || isDemo ? (
                <><p className="text-lg">{live ? "Das Inserat ist online. Änderungen erscheinen sofort nach dem Speichern." : "Alles vollständig. Nach dem Veröffentlichen ist dein Fahrzeug in der Suche zu finden."}</p>
                <Button variant="accent" size="lg" className="mt-5" onClick={finish} disabled={pending || saving}>{live ? "Änderungen speichern" : "Inserat veröffentlichen"}</Button></>
              ) : (
                <><p className="text-lg">Alles vollständig. Nach der Zahlung geht dein Inserat automatisch online.</p>
                <div className="mt-5 flex flex-wrap gap-3"><PurchaseButton listingId={id} purchase="inserat" seller={seller} label="Bezahlen und veröffentlichen" variant="accent" size="lg" before={save} />{seller === "dealer" && <Button variant="outline" size="lg" onClick={() => router.push("/konto/abo")}>Händler-Pakete ansehen</Button>}</div></>
              )}
            </div>
          </div>
        )}

        <div className="mt-9 flex flex-wrap items-center gap-3 border-t pt-5">
          {step > 0 && <Button variant="outline" onClick={() => void goto(step - 1)} disabled={saving}>Zurück</Button>}
          {step < 5 && <Button onClick={() => void goto(step + 1)} disabled={saving}>{saving ? "Wird gespeichert" : "Weiter"}</Button>}
          <span role="status" className="text-[0.95rem] text-muted-foreground">{isDemo ? "Demo: Eingaben werden nicht gespeichert." : saving ? "" : dirty ? "Noch nicht gespeichert" : id ? "Gespeichert" : ""}</span>
        </div>
      </div>
    </div>
  );
}
