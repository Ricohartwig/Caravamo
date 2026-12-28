"use client";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { VehicleDrawing } from "@/components/market/drawing";
import { Button } from "@/components/ui/button";
import { Field, Input, Segmented, Select } from "@/components/ui/form";
import { TYPICAL_SIZE } from "@/lib/drawings/vehicle";
import { searchHref } from "@/lib/filters";
import { metres, money } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CATEGORIES, keysOf, type Category } from "@/lib/vehicle";

export const PRICE_STEPS = [10000, 20000, 30000, 40000, 50000, 60000, 80000, 100000, 150000];

const Mountains = () => (
  <svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden className="absolute inset-x-0 bottom-0 h-[78%] w-full">
    <path d="M0 300 190 120 300 215 540 20 720 200 890 90 1120 280 1300 130 1600 310V420H0Z" fill="#294b65" />
    <path d="M540 20l74 74-42 12-32-34-36 40-34-24zM890 90l58 48-38 8-26-22-34 18-20-12zM190 120l46 40-32 12-40-12z" fill="#5d7f98" />
    <path d="M0 350 260 220 500 330 820 210 1160 340 1600 220V420H0Z" fill="#21425a" />
    <path d="M0 390Q400 320 800 370T1600 350V420H0Z" fill="#1b374c" />
  </svg>
);

/** Fahrzeugtyp wählen, die Zeichnung daneben zeigt sofort die typischen Maße. */
export function HeroSearch({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [type, setType] = useState<Category | null>(null);
  const [weight, setWeight] = useState<"alle" | "3500">("alle");
  const [price, setPrice] = useState("");
  const [plz, setPlz] = useState("");
  const [radius, setRadius] = useState("100");
  const shown = type ?? "teilintegriert";
  const size = TYPICAL_SIZE[shown];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = plz.replace(/\D/g, "");
    start(() => router.push(searchHref({
      typ: type ? [type] : [], preisBis: Number(price) || undefined, gewichtBis: weight === "3500" ? 3500 : undefined,
      plz: code.length >= 4 ? code : undefined, umkreis: code.length >= 4 && radius ? Number(radius) : undefined,
    })));
  };

  return (
    <section className="relative isolate overflow-hidden bg-primary text-white">
      <div className="absolute inset-0 -z-10"><Mountains /></div>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-16 bg-[#142736]"><div className="mt-9 border-t-4 border-dashed border-white/25" /></div>
      <div className="container-page grid gap-x-10 pt-10 lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:pt-16">
        <div className="lg:pb-24">
          {children}
          <form onSubmit={submit} action="/suche" className="mt-7 rounded-lg bg-background p-4 text-foreground sm:p-5">
            <fieldset>
              <legend className="mb-2 font-medium">Was suchst du?</legend>
              <div className="grid grid-cols-3 gap-2">
                {keysOf(CATEGORIES).map((c) => (
                  <label key={c} className={cn("grid cursor-pointer gap-1 rounded-md border px-1 pt-2 pb-1.5 text-center text-[0.88rem] leading-tight sm:px-2 sm:text-[0.98rem] hover:border-primary has-focus-visible:outline-3 has-focus-visible:outline-ring", type === c && "border-primary bg-muted font-semibold outline-2 -outline-offset-2 outline-primary")}>
                    <input type="checkbox" name="typ" value={c} checked={type === c} onChange={() => setType(type === c ? null : c)} className="sr-only" />
                    <VehicleDrawing category={c} scaleTo={780} paint={{ body: "#dbe3e8", accent: "#f0a51f" }} />
                    {CATEGORIES[c].label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Field label="Preis bis" className="col-span-2 sm:col-span-1">
                {(p) => (
                  <Select {...p} name="preisBis" value={price} onChange={(e) => setPrice(e.target.value)}>
                    <option value="">Beliebig</option>
                    {PRICE_STEPS.map((s) => <option key={s} value={s}>{money(s)}</option>)}
                  </Select>
                )}
              </Field>
              <Segmented name="gewichtBis" legend="Gewicht" value={weight} onChange={setWeight} className="order-first col-span-2 sm:order-none sm:col-span-1 [&_label]:px-1"
                options={[{ value: "alle", label: "Alle" }, { value: "3500", label: "bis 3,5 t" }]} />
              <Field label="PLZ">
                {(p) => <Input {...p} name="plz" inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder="z. B. 80331" value={plz} onChange={(e) => setPlz(e.target.value)} />}
              </Field>
              <Field label="Umkreis">
                {(p) => (
                  <Select {...p} name="umkreis" value={radius} onChange={(e) => setRadius(e.target.value)}>
                    {[25, 50, 100, 200, 300].map((r) => <option key={r} value={r}>{r} km</option>)}
                    <option value="">Egal</option>
                  </Select>
                )}
              </Field>
            </div>
            <Button type="submit" variant="accent" size="lg" className="mt-4 w-full" disabled={pending}><Search aria-hidden />{type ? `${CATEGORIES[type].plural} anzeigen` : "Fahrzeuge anzeigen"}</Button>
          </form>
        </div>
        <figure className="relative mx-auto mt-10 w-full max-w-md self-end pb-5 lg:mt-0 lg:max-w-none">
          <div className="mb-2 px-[2%]" aria-hidden>
            <div className="relative mx-auto flex items-center gap-3 border-x-2 border-accent" style={{ width: `${(size.length / 760) * 100}%` }}>
              <span className="h-0.5 flex-1 bg-accent" /><span className="nums font-display text-xl font-semibold">{metres(size.length)}</span><span className="h-0.5 flex-1 bg-accent" />
            </div>
          </div>
          <VehicleDrawing category={shown} scaleTo={790} />
          <figcaption className="sr-only">{CATEGORIES[shown].label}, typische Länge {metres(size.length)}, typische Höhe {metres(size.height)}</figcaption>
        </figure>
      </div>
    </section>
  );
}
