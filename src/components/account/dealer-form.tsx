"use client";
import { ImageUp } from "lucide-react";
import { useRef, useState } from "react";
import { useFormAction } from "@/lib/use-form-action";
import { toast } from "sonner";
import { saveDealer } from "@/actions/account";
import { Notice } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { isDemo } from "@/lib/env";
import type { Dealer } from "@/lib/types";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";
import { COUNTRIES, keysOf } from "@/lib/vehicle";

function ImageSlot({ kind, label, hint, url: initial, className }: { kind: "logo" | "cover"; label: string; hint: string; url: string | null; className: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(initial);
  const [busy, setBusy] = useState(false);
  const pick = async (file?: File) => {
    if (!file) return;
    if (isDemo) { toast.info("Im Demo-Modus wird nichts gespeichert."); return; }
    setBusy(true);
    try { setUrl((await uploadImage<{ url: string }>(file, { dealer: kind })).url); toast.success(`${label} gespeichert.`); } catch (e) { toast.error(e instanceof Error ? e.message : "Der Upload hat nicht geklappt."); }
    setBusy(false);
  };
  return (
    <div>
      <p className="mb-1.5 font-medium">{label}</p>
      <button type="button" onClick={() => input.current?.click()} disabled={busy} aria-label={`${label} ${url ? "ersetzen" : "hochladen"}`} className={cn("grid place-items-center overflow-hidden rounded-md border-2 border-dashed border-input bg-muted text-muted-foreground hover:border-primary", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url ? <img src={url} alt="" className={cn("h-full w-full", kind === "logo" ? "object-contain" : "object-cover")} /> : busy ? "Wird hochgeladen" : <ImageUp className="size-7" />}
      </button>
      <p className="mt-1.5 text-[0.95rem] text-muted-foreground">{hint}</p>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}

export function DealerForm({ dealer: d }: { dealer: Dealer }) {
  const [state, action, pending] = useFormAction(saveDealer);
  const err = state && !state.ok ? state.errors : undefined;
  const input = (name: keyof Dealer, label: string, props: React.ComponentProps<"input"> & { hint?: string; optional?: boolean; wrap?: string } = {}) => {
    const { hint, optional, wrap, ...rest } = props;
    return <Field label={label} hint={hint} optional={optional} error={err?.[name]} className={wrap}>{(p) => <Input {...p} name={name} defaultValue={String(d[name] ?? "")} {...rest} />}</Field>;
  };
  const group = "grid gap-5 border-t pt-7";
  return (
    <div className="mt-6 grid max-w-3xl gap-8">
      <div className="grid gap-6 sm:grid-cols-[10rem_1fr]">
        <ImageSlot kind="logo" label="Logo" hint="Am besten quadratisch" url={d.logoUrl} className="size-36 bg-background" />
        <ImageSlot kind="cover" label="Titelbild" hint="Querformat, z. B. dein Hof oder Ausstellungsraum" url={d.coverUrl} className="h-36 w-full" />
      </div>
      <form method="post" onSubmit={action} className="grid gap-8" noValidate>
        <section className={group}><h2 className="text-2xl">Auftritt</h2>
          {input("name", "Name des Betriebs", { autoComplete: "organization" })}
          <Field label="Beschreibung" optional error={err?.description}>{(p) => <Textarea {...p} name="description" rows={6} defaultValue={d.description} maxLength={4000} placeholder="Schwerpunkte, Marken, Service, Werkstatt" />}</Field>
          <Field label="Öffnungszeiten" optional hint="Eine Zeile pro Eintrag, z. B. Montag bis Freitag: 9:00 bis 18:00 Uhr" error={err?.hours}>{(p) => <Textarea {...p} name="hours" className="min-h-28" defaultValue={d.openingHours.map((h) => `${h.day}: ${h.hours}`).join("\n")} />}</Field>
        </section>
        <section className={group}><h2 className="text-2xl">Standort und Kontakt</h2>
          {input("street", "Straße und Hausnummer", { autoComplete: "street-address" })}
          <div className="grid gap-5 sm:grid-cols-[8rem_1fr_11rem]">{input("postalCode", "PLZ", { inputMode: "numeric", autoComplete: "postal-code" })}{input("city", "Ort", { autoComplete: "address-level2" })}<Field label="Land">{(p) => <Select {...p} name="country" defaultValue={d.country}>{keysOf(COUNTRIES).map((c) => <option key={c} value={c}>{COUNTRIES[c]}</option>)}</Select>}</Field></div>
          <div className="grid gap-5 sm:grid-cols-2">{input("phone", "Telefon", { type: "tel" })}{input("whatsapp", "WhatsApp", { type: "tel", optional: true, placeholder: "+49 …" })}{input("email", "E-Mail für Anfragen", { type: "email" })}{input("website", "Website", { optional: true })}</div>
        </section>
        <section className={group}><div><h2 className="text-2xl">Impressum</h2><p className="mt-1 text-muted-foreground">Diese Angaben sind Pflicht und stehen auf deiner Händlerseite. Änderst du sie nach der Prüfung, prüfen wir sie erneut.</p></div>
          {input("legalName", "Firma mit Rechtsform", { placeholder: "z. B. Muster Reisemobile GmbH" })}
          <div className="grid gap-5 sm:grid-cols-2">{input("legalRepresentative", "Vertreten durch", { optional: true })}{input("registerEntry", "Registereintrag", { optional: true, placeholder: "Amtsgericht, HRB-Nummer" })}{input("vatId", "USt-IdNr. / UID", { optional: true })}{input("supervisoryAuthority", "Aufsichtsbehörde", { optional: true })}</div>
        </section>
        {state && <Notice tone={state.ok ? "success" : "danger"} title={state.message} />}
        <Button type="submit" size="lg" className="justify-self-start" disabled={pending}>{pending ? "Wird gespeichert" : "Händlerprofil speichern"}</Button>
      </form>
    </div>
  );
}
