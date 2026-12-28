"use client";
import { SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Segmented, Select } from "@/components/ui/form";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { searchHref, SORTS, type Filters, type Sort } from "@/lib/filters";
import { money, plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BEDS, CATEGORIES, COUNTRIES, FEATURES, keysOf, type Country, type Feature } from "@/lib/vehicle";
import { FloorplanDrawing } from "./drawing";

const PRICES = [5000, 10000, 15000, 20000, 30000, 40000, 50000, 60000, 70000, 80000, 100000, 120000, 150000, 200000];
const MAIN_FEATURES: Feature[] = ["solar", "lifepo4", "markise", "ahk", "standheizung", "klima", "fahrradtraeger"];

/** Zeigt Änderungen sofort an, während die Ergebnisse noch laden. Schnelle Klicks bauen aufeinander auf. */
function useApply(filters: Filters) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [current, setCurrent] = useOptimistic(filters);
  const apply = (patch: Partial<Filters>) => start(() => {
    const next = { ...current, seite: 1, ...patch };
    setCurrent(next);
    router.replace(searchHref(next), { scroll: false });
  });
  return { current, apply, pending };
}

/** Übernimmt Texteingaben erst mit Enter oder beim Verlassen des Feldes. */
function CommitInput({ value, onCommit, ...props }: { value: string; onCommit: (v: string) => void } & Omit<React.ComponentProps<"input">, "value" | "onChange">) {
  const [draft, setDraft] = useState(value);
  const [previous, setPrevious] = useState(value);
  if (previous !== value) { setPrevious(value); setDraft(value); } // Filter wurde außerhalb geändert
  const commit = () => { if (draft.trim() !== value) onCommit(draft.trim()); };
  return <Input {...props} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } }} />;
}

function NumberSelect({ label, value, steps, format, onChange, empty = "Beliebig" }: { label: string; value?: number; steps: number[]; format: (n: number) => string; onChange: (n?: number) => void; empty?: string }) {
  const options = value !== undefined && !steps.includes(value) ? [...steps, value].sort((a, b) => a - b) : steps;
  return (
    <Field label={label}>
      {(p) => (
        <Select {...p} value={value ?? ""} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : undefined)}>
          <option value="">{empty}</option>
          {options.map((s) => <option key={s} value={s}>{format(s)}</option>)}
        </Select>
      )}
    </Field>
  );
}

const Group = ({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) => (
  <details open={open} className="group border-b py-4 last:border-b-0">
    <summary className="flex list-none items-center justify-between rounded-sm font-display text-lg font-semibold [&::-webkit-details-marker]:hidden">
      {title}<span aria-hidden className="text-2xl leading-none font-normal text-muted-foreground group-open:hidden">+</span><span aria-hidden className="hidden text-2xl leading-none font-normal text-muted-foreground group-open:block">−</span>
    </summary>
    <div className="mt-3.5 grid gap-3.5">{children}</div>
  </details>
);

export function FilterFields({ filters, makes }: { filters: Filters; makes: string[] }) {
  const { current: f, apply, pending } = useApply(filters);
  const cur = f.waehrung ?? "EUR";
  const year = new Date().getFullYear();
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const m = (cm: number) => `${(cm / 100).toLocaleString("de-DE")} m`;
  return (
    <div aria-busy={pending}>
      <Group title="Fahrzeugtyp" open>
        <div className="grid grid-cols-2 gap-x-3 lg:grid-cols-1">
          {keysOf(CATEGORIES).map((c) => <Checkbox key={c} label={CATEGORIES[c].label} checked={f.typ.includes(c)} onChange={() => apply({ typ: toggle(f.typ, c) })} />)}
        </div>
      </Group>
      <Group title="Ort" open>
        <div className="grid grid-cols-2 gap-3">
          <Field label="PLZ">{(p) => <CommitInput {...p} inputMode="numeric" maxLength={5} value={f.plz ?? ""} placeholder="z. B. 80331" onCommit={(v) => apply(v.length >= 4 ? { plz: v, umkreis: f.umkreis ?? 100 } : { plz: undefined, umkreis: undefined })} />}</Field>
          <NumberSelect label="Umkreis" value={f.umkreis} steps={[25, 50, 100, 150, 200, 300, 500]} format={(n) => `${n} km`} onChange={(umkreis) => apply({ umkreis })} empty="Egal" />
        </div>
        <Field label="Land">
          {(p) => (
            <Select {...p} value={f.land ?? ""} onChange={(e) => apply({ land: (e.target.value || undefined) as Country | undefined })}>
              <option value="">Alle Länder</option>{keysOf(COUNTRIES).map((c) => <option key={c} value={c}>{COUNTRIES[c]}</option>)}
            </Select>
          )}
        </Field>
      </Group>
      <Group title="Preis" open>
        <Segmented name="waehrung" legend="Währung" hideLegend value={cur} onChange={(v) => apply({ waehrung: v === "CHF" ? "CHF" : undefined })} options={[{ value: "EUR", label: "Euro" }, { value: "CHF", label: "Franken" }]} />
        <div className="grid grid-cols-2 gap-3">
          <NumberSelect label="Von" value={f.preisVon} steps={PRICES} format={(n) => money(n, cur)} onChange={(preisVon) => apply({ preisVon })} />
          <NumberSelect label="Bis" value={f.preisBis} steps={PRICES} format={(n) => money(n, cur)} onChange={(preisBis) => apply({ preisBis })} />
        </div>
        <Checkbox label="MwSt. ausweisbar" checked={Boolean(f.mwst)} onChange={(e) => apply({ mwst: e.target.checked || undefined })} />
      </Group>
      <Group title="Grundriss" open>
        <div className="grid grid-cols-2 gap-2">
          {keysOf(BEDS).map((b) => (
            <label key={b} className={cn("grid cursor-pointer gap-1.5 rounded-md border p-2 text-center text-[0.98rem] leading-tight hover:border-primary has-focus-visible:outline-3 has-focus-visible:outline-ring", f.bett.includes(b) && "border-primary bg-muted font-semibold outline-2 -outline-offset-2 outline-primary")}>
              <input type="checkbox" className="sr-only" checked={f.bett.includes(b)} onChange={() => apply({ bett: toggle(f.bett, b) })} />
              <FloorplanDrawing bed={b} />{BEDS[b].label}
            </label>
          ))}
        </div>
      </Group>
      <Group title="Gewicht und Maße" open>
        <NumberSelect label="Zulässiges Gesamtgewicht" value={f.gewichtBis} steps={[750, 1000, 1500, 2000, 2500, 3000, 3500, 4250, 5000, 7500]} format={(n) => `bis ${(n / 1000).toLocaleString("de-DE")} t`} onChange={(gewichtBis) => apply({ gewichtBis })} />
        <div className="grid grid-cols-2 gap-3">
          <NumberSelect label="Länge" value={f.laengeBis} steps={[500, 550, 600, 650, 700, 750, 800]} format={(n) => `bis ${m(n)}`} onChange={(laengeBis) => apply({ laengeBis })} />
          <NumberSelect label="Höhe" value={f.hoeheBis} steps={[200, 220, 250, 270, 300, 320]} format={(n) => `bis ${m(n)}`} onChange={(hoeheBis) => apply({ hoeheBis })} />
          <NumberSelect label="Schlafplätze" value={f.schlafplaetze} steps={[2, 3, 4, 5, 6]} format={(n) => `ab ${n}`} onChange={(schlafplaetze) => apply({ schlafplaetze })} />
          <NumberSelect label="Sitze mit Gurt" value={f.sitzplaetze} steps={[2, 4, 5, 6]} format={(n) => `ab ${n}`} onChange={(sitzplaetze) => apply({ sitzplaetze })} />
        </div>
      </Group>
      <Group title="Marke, Alter und Motor" open={Boolean(f.marke || f.jahrVon || f.kmBis || f.getriebe || f.kwVon || f.zustand)}>
        <Field label="Marke">
          {(p) => <Select {...p} value={f.marke ?? ""} onChange={(e) => apply({ marke: e.target.value || undefined })}><option value="">Alle Marken</option>{makes.map((x) => <option key={x}>{x}</option>)}</Select>}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <NumberSelect label="Erstzulassung" value={f.jahrVon} steps={[25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1].map((n) => year - n)} format={(n) => `ab ${n}`} onChange={(jahrVon) => apply({ jahrVon })} />
          <NumberSelect label="Kilometer" value={f.kmBis} steps={[10000, 25000, 50000, 75000, 100000, 150000, 200000]} format={(n) => `bis ${n.toLocaleString("de-DE")}`} onChange={(kmBis) => apply({ kmBis })} />
          <NumberSelect label="Leistung" value={f.kwVon} steps={[88, 96, 103, 118, 130]} format={(n) => `ab ${n} kW`} onChange={(kwVon) => apply({ kwVon })} />
          <Field label="Zustand">
            {(p) => <Select {...p} value={f.zustand ?? ""} onChange={(e) => apply({ zustand: (e.target.value || undefined) as Filters["zustand"] })}><option value="">Alle</option><option value="neu">Neu</option><option value="gebraucht">Gebraucht</option></Select>}
          </Field>
        </div>
        <Checkbox label="Nur Automatik" checked={f.getriebe === "automatik"} onChange={(e) => apply({ getriebe: e.target.checked ? "automatik" : undefined })} />
      </Group>
      <Group title="Ausstattung" open>
        <div>
          {MAIN_FEATURES.map((x) => <Checkbox key={x} label={FEATURES[x]} checked={f.extras.includes(x)} onChange={() => apply({ extras: toggle(f.extras, x) })} />)}
          <details className="mt-1" open={f.extras.some((x) => !MAIN_FEATURES.includes(x))}>
            <summary className="w-fit py-1 font-medium underline underline-offset-4">Weitere Ausstattung</summary>
            {keysOf(FEATURES).filter((x) => !MAIN_FEATURES.includes(x)).map((x) => <Checkbox key={x} label={FEATURES[x]} checked={f.extras.includes(x)} onChange={() => apply({ extras: toggle(f.extras, x) })} />)}
          </details>
        </div>
      </Group>
      <Group title="Prüfungen und Anbieter" open={Boolean(f.hu || f.gas || f.anbieter)}>
        <div>
          <Checkbox label="Gültige HU (TÜV, Pickerl, MFK)" checked={Boolean(f.hu)} onChange={(e) => apply({ hu: e.target.checked || undefined })} />
          <Checkbox label="Gültige Gasprüfung" checked={Boolean(f.gas)} onChange={(e) => apply({ gas: e.target.checked || undefined })} />
        </div>
        <Segmented name="anbieter" legend="Anbieter" value={f.anbieter ?? "alle"} onChange={(v) => apply({ anbieter: v === "alle" ? undefined : v })} options={[{ value: "alle", label: "Alle" }, { value: "dealer", label: "Händler" }, { value: "private", label: "Privat" }]} />
      </Group>
    </div>
  );
}

export function FilterDrawer({ filters, makes, total, active }: { filters: Filters; makes: string[]; total: number; active: number }) {
  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="outline" className="lg:hidden"><SlidersHorizontal aria-hidden />Filter{active > 0 && <span className="nums grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-sm text-white">{active}</span>}</Button></SheetTrigger>
      <SheetContent title="Filter" footer={<SheetClose asChild><Button variant="accent" size="lg" className="w-full">{total === 0 ? "Keine Treffer" : `${plural(total, "Fahrzeug", "Fahrzeuge")} anzeigen`}</Button></SheetClose>}>
        <div className="-mt-4"><FilterFields filters={filters} makes={makes} /></div>
      </SheetContent>
    </Sheet>
  );
}

export function SortSelect({ filters }: { filters: Filters }) {
  const { current, apply } = useApply(filters);
  return (
    <label className="flex items-center gap-2">
      <span className="hidden whitespace-nowrap text-muted-foreground sm:inline">Sortieren nach</span>
      <span className="sr-only sm:hidden">Sortieren nach</span>
      <Select value={current.sort} onChange={(e) => apply({ sort: e.target.value as Sort })} className="min-w-44">
        {keysOf(SORTS).filter((s) => s !== "entfernung" || filters.plz).map((s) => <option key={s} value={s}>{SORTS[s]}</option>)}
      </Select>
    </label>
  );
}
