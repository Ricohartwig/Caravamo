"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { Heart, Menu, Search, X } from "lucide-react";
import { CaravamoLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

const PRIMARY_LINKS = [
  { href: "/suche?category=motorhome", label: "Wohnmobile" },
  { href: "/suche?category=caravan", label: "Wohnwagen" },
  { href: "/finanzierung", label: "Finanzierung & Tools" },
  { href: "/ratgeber", label: "Ratgeber" },
  { href: "/haendler", label: "Händlerverzeichnis" },
  { href: "/standorte", label: "Standorte" },
];

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("caravamo-lists", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("caravamo-lists", onStoreChange);
  };
}

function readCount(key: string) {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const savedCount = useSyncExternalStore(
    subscribe,
    () => readCount("caravamo.merkliste"),
    () => 0,
  );
  const searchCount = useSyncExternalStore(
    subscribe,
    () => readCount("caravamo.suchauftraege"),
    () => 0,
  );
  const signedIn = useSyncExternalStore(
    () => () => undefined,
    () => document.cookie.includes("-auth-token"),
    () => false,
  );
  const drawerId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const drawer = drawerRef.current;
    const menuButton = menuButtonRef.current;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
      if (event.key !== "Tab" || !drawer) {
        return;
      }
      const focusable = drawer.querySelectorAll<HTMLElement>(
        'a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) {
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      menuButton?.focus();
    };
  }, [open]);

  return (
    <header className="border-border bg-card/95 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <CaravamoLogo />
        <nav
          className="hidden items-center gap-4 lg:flex"
          aria-label="Hauptnavigation"
        >
          {PRIMARY_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-foreground hover:text-primary text-sm font-medium"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/merkliste"
            className="hover:bg-muted relative inline-flex h-11 items-center gap-1 rounded-lg px-2 text-sm"
          >
            <Heart aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">Merkliste</span>
            <span className="tabular-nums" data-numeric>
              {savedCount}
            </span>
          </Link>
          <Link
            href="/suchauftraege"
            className="hover:bg-muted hidden h-11 items-center gap-1 rounded-lg px-2 text-sm md:inline-flex"
          >
            <Search aria-hidden="true" className="size-4" />
            Suchaufträge
            <span className="tabular-nums" data-numeric>
              {searchCount}
            </span>
          </Link>
          <Link
            href="/haendler-werden"
            className="hover:bg-muted hidden h-11 items-center rounded-lg px-2 text-sm lg:inline-flex"
          >
            Für Händler
          </Link>
          <Link
            href={signedIn ? "/konto" : "/login"}
            className="bg-primary text-primary-foreground hidden h-11 items-center rounded-lg px-3 text-sm font-medium lg:inline-flex"
          >
            {signedIn ? "Mein Caravamo" : "Login / Mein Caravamo"}
          </Link>
          <Button
            ref={menuButtonRef}
            type="button"
            variant="outline"
            size="icon"
            className="lg:hidden"
            aria-expanded={open}
            aria-controls={drawerId}
            aria-label={open ? "Menü schließen" : "Menü öffnen"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="bg-foreground/40 absolute inset-0"
            aria-label="Menü schließen"
            onClick={() => setOpen(false)}
          />
          <div
            ref={drawerRef}
            id={drawerId}
            role="dialog"
            aria-modal="true"
            aria-label="Mobiles Menü"
            className="bg-card absolute top-0 right-0 flex h-full w-[min(100%,20rem)] flex-col gap-4 p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <p className="font-semibold">Menü</p>
              <Button
                ref={closeRef}
                type="button"
                variant="outline"
                size="icon"
                aria-label="Menü schließen"
                onClick={() => setOpen(false)}
              >
                <X />
              </Button>
            </div>
            <nav className="flex flex-col gap-3" aria-label="Mobile Navigation">
              {PRIMARY_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:bg-muted rounded-lg px-2 py-2"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/merkliste" onClick={() => setOpen(false)}>
                Merkliste ({savedCount})
              </Link>
              <Link href="/suchauftraege" onClick={() => setOpen(false)}>
                Suchaufträge ({searchCount})
              </Link>
              <Link href="/haendler-werden" onClick={() => setOpen(false)}>
                Für Händler
              </Link>
              <Link href="/login" onClick={() => setOpen(false)}>
                Login / Mein Caravamo
              </Link>
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  );
}
