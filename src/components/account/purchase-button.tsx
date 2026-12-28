"use client";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { startPurchase } from "@/actions/account";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/form";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { PURCHASES, type PurchaseId } from "@/config/plans";
import { cents } from "@/lib/format";

/** Zeigt Leistung, Preis und bei Privatkunden den Widerrufshinweis, bevor es zu Stripe geht. */
export function PurchaseButton({ listingId, purchase, seller, label, variant = "outline", size = "sm", before }: { listingId: string | null; purchase: PurchaseId; seller: "private" | "dealer"; label: string; variant?: "outline" | "accent" | "link"; size?: "sm" | "md" | "lg"; before?: () => Promise<string | null> }) {
  const p = PURCHASES[purchase];
  const [open, setOpen] = useState(false);
  const [id, setId] = useState(listingId);
  const [consent, setConsent] = useState(false);
  const [pending, start] = useTransition();
  const onOpen = async (next: boolean) => {
    if (next && before) { const saved = await before(); if (!saved) return; setId(saved); }
    setOpen(next);
  };
  return (
    <Sheet open={open} onOpenChange={onOpen}>
      <SheetTrigger asChild><Button variant={variant} size={size}>{label}</Button></SheetTrigger>
      <SheetContent title={p.name} footer={
        <Button variant="accent" size="lg" className="w-full" disabled={pending || (seller === "private" && !consent)} onClick={() => start(async () => { const r = await startPurchase(id ?? "", purchase, consent); if (r && !r.ok) toast.error(r.message); })}>
          {pending ? "Bezahlseite wird geöffnet" : `Für ${cents(p.amount[seller])} weiter zur Bezahlung`}
        </Button>}>
        <p className="text-lg">{p.description}.</p>
        <p className="nums mt-4 font-display text-4xl font-semibold">{cents(p.amount[seller])}</p>
        <p className="text-muted-foreground">einmalig, inkl. MwSt. Keine automatische Verlängerung.</p>
        {seller === "private" && <Checkbox className="mt-6 rounded-md bg-muted p-3.5" checked={consent} onChange={(e) => setConsent(e.target.checked)} label="Ich möchte, dass die Leistung sofort beginnt. Mir ist bekannt, dass mein Widerrufsrecht erlischt, sobald sie vollständig erbracht ist." />}
        <p className="mt-4 text-[0.95rem] text-muted-foreground">Die Zahlung läuft über Stripe. Die Rechnung kommt per E-Mail.</p>
      </SheetContent>
    </Sheet>
  );
}
