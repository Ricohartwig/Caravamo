"use client";
import { CircleCheck, Flag, Mail } from "lucide-react";
import Link from "next/link";
import { useFormAction } from "@/lib/use-form-action";
import { reportListing, sendInquiry } from "@/actions/contact";
import { Notice } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const Done = ({ message }: { message: string }) => (
  <div role="status" className="grid justify-items-center gap-3 py-8 text-center"><CircleCheck className="size-12 text-success" /><p className="max-w-xs text-lg">{message}</p></div>
);

export function ContactSheet({ listingId, dealerId, seller, subject, label = "Anbieter kontaktieren", className, size = "lg" }: { listingId?: string; dealerId?: string; seller: string; subject?: string; label?: string; className?: string; size?: "md" | "lg" }) {
  const [state, action, pending] = useFormAction(sendInquiry);
  const err = state && !state.ok ? state.errors : undefined;
  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="accent" size={size} className={className}><Mail aria-hidden />{label}</Button></SheetTrigger>
      <SheetContent title={`Nachricht an ${seller}`}>
        {state?.ok ? <Done message={state.message} /> : (
          <form method="post" onSubmit={action} className="grid gap-4" noValidate>
            {subject && <p className="rounded-md bg-muted px-3 py-2">Es geht um: <strong className="font-semibold">{subject}</strong></p>}
            {state && !state.ok && <Notice tone="danger" title={state.message} />}
            <input type="hidden" name="listingId" value={listingId ?? ""} /><input type="hidden" name="dealerId" value={dealerId ?? ""} />
            <div aria-hidden className="absolute -left-[999rem]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            <Field label="Nachricht" error={err?.message}>{(p) => <Textarea {...p} name="message" rows={6} defaultValue={subject ? "Guten Tag,\n\nist das Fahrzeug noch verfügbar? Ich würde es gern besichtigen." : ""} />}</Field>
            <Field label="Name" error={err?.name}>{(p) => <Input {...p} name="name" autoComplete="name" />}</Field>
            <Field label="E-Mail" error={err?.email} hint="Hierhin geht die Antwort.">{(p) => <Input {...p} name="email" type="email" autoComplete="email" />}</Field>
            <Field label="Telefon" optional error={err?.phone}>{(p) => <Input {...p} name="phone" type="tel" autoComplete="tel" />}</Field>
            <Button type="submit" variant="accent" size="lg" disabled={pending}>{pending ? "Wird gesendet" : "Anfrage senden"}</Button>
            <p className="text-[0.95rem] text-muted-foreground">Deine Angaben gehen nur an diesen Anbieter. Mehr dazu in der <Link href="/datenschutz" className="underline underline-offset-4">Datenschutzerklärung</Link>.</p>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function ReportSheet({ listingId }: { listingId: string }) {
  const [state, action, pending] = useFormAction(reportListing);
  const err = state && !state.ok ? state.errors : undefined;
  return (
    <Sheet>
      <SheetTrigger className="inline-flex items-center gap-2 text-[0.95rem] text-muted-foreground underline underline-offset-4 hover:text-foreground"><Flag aria-hidden className="size-4" />Inserat melden</SheetTrigger>
      <SheetContent title="Inserat melden" description="Stimmt etwas nicht? Wir prüfen jede Meldung.">
        {state?.ok ? <Done message={state.message} /> : (
          <form method="post" onSubmit={action} className="grid gap-4" noValidate>
            {state && !state.ok && <Notice tone="danger" title={state.message} />}
            <input type="hidden" name="listingId" value={listingId} />
            <Field label="Grund">{(p) => (
              <Select {...p} name="reason"><option value="betrug">Verdacht auf Betrug</option><option value="falsch">Falsche Angaben</option><option value="rechte">Verletzt Rechte, z. B. fremde Bilder</option><option value="gewerblich">Händler gibt sich als privat aus</option><option value="sonstiges">Etwas anderes</option></Select>
            )}</Field>
            <Field label="Was ist dir aufgefallen?" error={err?.message}>{(p) => <Textarea {...p} name="message" />}</Field>
            <Field label="E-Mail für Rückfragen" optional error={err?.email}>{(p) => <Input {...p} name="email" type="email" autoComplete="email" />}</Field>
            <Button type="submit" size="lg" disabled={pending}>Meldung senden</Button>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
