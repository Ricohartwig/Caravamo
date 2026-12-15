"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { listingCategories } from "@/lib/listing-options";

type NavLink = { href: string; label: string };

export function MobileNav({
  primaryLinks,
  infoLinks,
  savedHref,
  compareHref,
  admin,
  account,
}: {
  primaryLinks: readonly NavLink[];
  infoLinks: readonly NavLink[];
  savedHref: string;
  compareHref: string;
  admin: boolean;
  account: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const summaryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("overflow-hidden");

    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("overflow-hidden");
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const panel = document.getElementById(panelId);
    const first = panel?.querySelector<HTMLElement>("a, button");
    first?.focus();
  }, [open, panelId]);

  return (
    <div className="ml-auto lg:ml-0 xl:hidden">
      <button
        ref={summaryRef}
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-xl border border-line bg-card"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
        <span className="sr-only">{open ? "Menü schließen" : "Menü"}</span>
      </button>

      {open ? (
        <>
          <button
            type="button"
            aria-label="Menü schließen"
            className="fixed inset-0 top-[4.25rem] z-40 bg-ink/40"
            onClick={() => setOpen(false)}
          />
          <nav
            id={panelId}
            aria-label="Mobilnavigation"
            className="absolute inset-x-0 top-[4.25rem] z-50 max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-t border-line bg-foam px-4 py-3 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg"
          >
            <ul className="flex flex-col gap-1 pb-4">
              {primaryLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand"
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="px-3 pt-2 text-xs font-semibold tracking-wide text-muted">Weitere Typen</li>
              {listingCategories.map((type) => (
                <li key={type}>
                  <Link
                    href={`/suche?type=${encodeURIComponent(type)}`}
                    className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand"
                    onClick={() => setOpen(false)}
                  >
                    {type}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={savedHref}
                  className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand"
                  onClick={() => setOpen(false)}
                >
                  Merkliste
                </Link>
              </li>
              <li>
                <Link
                  href={compareHref}
                  className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand"
                  onClick={() => setOpen(false)}
                >
                  Vergleich
                </Link>
              </li>
              {infoLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand"
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {admin ? (
                <li>
                  <Link
                    href="/admin"
                    className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand"
                    onClick={() => setOpen(false)}
                  >
                    Administration
                  </Link>
                </li>
              ) : null}
              <li className="px-3 py-2" onClick={() => setOpen(false)}>
                {account}
              </li>
            </ul>
          </nav>
        </>
      ) : null}
    </div>
  );
}
