"use client";
import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { AccountLink } from "./account-link";

export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="grid size-11 place-items-center rounded-md hover:bg-muted lg:hidden" aria-label="Menü öffnen"><Menu className="size-6" /></SheetTrigger>
      <SheetContent title="Menü" footer={<Button asChild variant="accent" size="lg" className="w-full"><Link href="/konto/inserate/neu" onClick={() => setOpen(false)}>Fahrzeug inserieren</Link></Button>}>
        <nav onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)} className="-mx-2 grid text-xl">
          {links.map((l) => <Link key={l.href} href={l.href} className="rounded-md px-2 py-3 font-medium hover:bg-muted">{l.label}</Link>)}
          <AccountLink className="flex items-center gap-2 rounded-md px-2 py-3 font-medium hover:bg-muted" />
        </nav>
      </SheetContent>
    </Sheet>
  );
}
