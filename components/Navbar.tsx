import Link from "next/link";
import type { ReactNode } from "react";
import { Heart, Menu, Plus, Scale, Search, UserRound } from "lucide-react";
import { signOut } from "@/actions/auth";
import { listingCategories } from "@/lib/listing-options";

export type NavbarUser = {
  email: string;
  admin: boolean;
};

const primaryLinks = [
  { href: "/suche", label: "Kaufen", active: true },
  { href: "/suche?type=Wohnmobil", label: "Wohnmobile" },
  { href: "/suche?type=Wohnwagen", label: "Wohnwagen" },
  { href: "/#suchhilfe", label: "Suchhilfe" },
  { href: "/marken", label: "Marken" },
  { href: "/haendler", label: "Händler" },
  { href: "/inserieren", label: "Verkaufen" },
] as const;

const infoLinks = [
  { href: "/preise", label: "Preise" },
  { href: "/impressum", label: "Impressum" },
  { href: "/datenschutz", label: "Datenschutz" },
  { href: "/agb", label: "AGB" },
] as const;

export function Navbar({ user }: { user: NavbarUser | null }) {
  const savedHref = user ? "/dashboard/merkliste" : "/login?next=%2Fdashboard%2Fmerkliste";
  const compareHref = user ? "/dashboard/vergleich" : "/login?next=%2Fdashboard%2Fvergleich";
  const accountHref = user ? "/dashboard" : "/login";

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-foam/95 backdrop-blur-md">
      <div className="page-shell flex h-[4.25rem] items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5 font-display text-[1.05rem] font-semibold tracking-tight text-ink">
          <span className="grid size-9 place-items-center rounded-xl bg-pine text-sm font-bold text-foam shadow-[inset_0_-1px_0_rgba(255,255,255,0.15)]">
            C
          </span>
          <span>Caravamo</span>
        </Link>

        <nav aria-label="Hauptnavigation" className="hidden flex-1 items-center justify-center gap-0.5 xl:flex">
          {primaryLinks.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                "active" in link && link.active
                  ? "text-copper-dark underline decoration-2 underline-offset-8"
                  : "text-muted hover:bg-sand hover:text-ink"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user?.admin ? (
            <Link href="/admin" className="rounded-xl px-3 py-2 text-sm font-medium text-muted hover:bg-sand hover:text-ink">
              Administration
            </Link>
          ) : null}
        </nav>

        <div className="ml-auto hidden items-center gap-1 lg:flex">
          <form action="/suche" method="get" className="mr-2 hidden max-w-xs xl:block">
            <label className="sr-only" htmlFor="nav-search">
              Schnellsuche
            </label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input
                id="nav-search"
                name="brand"
                placeholder="Marke oder Modell…"
                className="h-10 w-56 rounded-full border border-line bg-mist pr-3 pl-9 text-sm outline-none transition focus:border-pine focus:bg-card focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
          </form>
          <IconLink href="/suche" label="Suche" caption="Suche">
            <Search aria-hidden="true" className="size-4" />
          </IconLink>
          <IconLink href={compareHref} label="Vergleichen" caption="Vergleich">
            <Scale aria-hidden="true" className="size-4" />
          </IconLink>
          <IconLink href={savedHref} label="Merkliste" caption="Merkliste">
            <Heart aria-hidden="true" className="size-4" />
          </IconLink>
          <IconLink href={accountHref} label="Mein Konto" caption="Konto">
            <UserRound aria-hidden="true" className="size-4" />
          </IconLink>
          <div className="ml-2 flex items-center gap-2">
            <AccountLinks user={user} />
          </div>
        </div>

        <details className="ml-auto lg:hidden">
          <summary className="inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-xl border border-line bg-card [&::-webkit-details-marker]:hidden">
            <Menu aria-hidden="true" className="size-5" />
            <span className="sr-only">Menü</span>
          </summary>
          <nav
            aria-label="Mobilnavigation"
            className="absolute inset-x-0 top-[4.25rem] z-50 max-h-[calc(100vh-4.25rem)] overflow-y-auto border-t border-line bg-foam px-4 py-3 shadow-lg"
          >
            <ul className="flex flex-col gap-1 pb-4">
              {primaryLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="px-3 pt-2 text-xs font-semibold tracking-wide text-muted">Weitere Typen</li>
              {listingCategories.map((type) => (
                <li key={type}>
                  <Link href={`/suche?type=${encodeURIComponent(type)}`} className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand">
                    {type}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={savedHref} className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand">
                  Merkliste
                </Link>
              </li>
              <li>
                <Link href={compareHref} className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand">
                  Vergleich
                </Link>
              </li>
              {infoLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand">
                    {link.label}
                  </Link>
                </li>
              ))}
              {user?.admin ? (
                <li>
                  <Link href="/admin" className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand">
                    Administration
                  </Link>
                </li>
              ) : null}
              <li className="px-3 py-2">
                <AccountLinks user={user} stacked />
              </li>
            </ul>
          </nav>
        </details>
      </div>
    </header>
  );
}

function IconLink({
  href,
  label,
  caption,
  children,
}: {
  href: string;
  label: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="inline-flex h-10 flex-col items-center justify-center rounded-xl px-2 text-ink hover:bg-sand"
    >
      {children}
      <span className="mt-0.5 text-[0.65rem] font-semibold text-muted">{caption}</span>
    </Link>
  );
}

function AccountLinks({
  user,
  stacked = false,
}: {
  user: NavbarUser | null;
  stacked?: boolean;
}) {
  if (!user) {
    return (
      <>
        {!stacked ? null : (
          <Link href="/login" className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand">
            Login
          </Link>
        )}
        <Link href="/inserieren" className="btn-primary gap-1.5">
          <Plus aria-hidden="true" className="size-4" />
          Inserat aufgeben
        </Link>
      </>
    );
  }

  return (
    <div className={stacked ? "flex flex-col gap-2" : "flex items-center gap-3"}>
      {stacked ? (
        <>
          <p className="px-3 text-sm text-muted" title={user.email}>
            {user.email}
          </p>
          <Link href="/dashboard" className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand">
            Mein Konto
          </Link>
          <form action={signOut}>
            <button type="submit" className="block w-full rounded-xl px-3 py-3 text-left text-base font-medium hover:bg-sand">
              Abmelden
            </button>
          </form>
        </>
      ) : (
        <form action={signOut}>
          <button type="submit" className="text-sm font-semibold text-muted hover:text-pine">
            Abmelden
          </button>
        </form>
      )}
      <Link href="/inserieren" className="btn-primary gap-1.5">
        <Plus aria-hidden="true" className="size-4" />
        Inserat aufgeben
      </Link>
    </div>
  );
}
