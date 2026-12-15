import Link from "next/link";
import type { ReactNode } from "react";
import { Heart, Plus, Scale, Search, UserRound } from "lucide-react";
import { signOut } from "@/actions/auth";
import { MobileNav } from "@/components/MobileNav";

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
    <header className="sticky top-0 z-40 border-b border-line/80 bg-foam/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="page-shell relative flex h-14 min-w-0 items-center gap-2 sm:h-16 sm:gap-3">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 font-display text-[1.05rem] font-semibold tracking-tight text-ink"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-pine text-sm font-bold text-foam shadow-[inset_0_-1px_0_rgba(255,255,255,0.15)]">
            C
          </span>
          <span>Caravamo</span>
        </Link>

        <nav aria-label="Hauptnavigation" className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex">
          {primaryLinks.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className={`rounded-xl px-2.5 py-2 text-sm font-semibold transition 2xl:px-3 ${
                "active" in link && link.active
                  ? "text-copper-dark underline decoration-2 underline-offset-8"
                  : "text-muted hover:bg-sand hover:text-ink"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user?.admin ? (
            <Link href="/admin" className="rounded-xl px-2.5 py-2 text-sm font-medium text-muted hover:bg-sand hover:text-ink 2xl:px-3">
              Administration
            </Link>
          ) : null}
        </nav>

        <div className="ml-auto hidden min-w-0 shrink items-center gap-0.5 lg:flex xl:ml-0">
          <form action="/suche" method="get" className="mr-1 hidden max-w-xs 2xl:block">
            <label className="sr-only" htmlFor="nav-search">
              Schnellsuche
            </label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input
                id="nav-search"
                name="brand"
                placeholder="Marke oder Modell…"
                className="h-10 w-52 rounded-full border border-line bg-mist pr-3 pl-9 text-sm outline-none transition focus:border-pine focus:bg-card focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
          </form>
          <IconLink href="/suche" label="Suche" caption="Suche" className="2xl:hidden">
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
          <div className="ml-1 flex items-center gap-2">
            <AccountLinks user={user} />
          </div>
        </div>

        <MobileNav
          primaryLinks={primaryLinks}
          infoLinks={infoLinks}
          savedHref={savedHref}
          compareHref={compareHref}
          admin={Boolean(user?.admin)}
          account={<AccountLinks user={user} stacked />}
        />
      </div>
    </header>
  );
}

function IconLink({
  href,
  label,
  caption,
  children,
  className = "",
}: {
  href: string;
  label: string;
  caption: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={`inline-flex h-10 flex-col items-center justify-center rounded-xl px-1.5 text-ink hover:bg-sand sm:px-2 ${className}`}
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
  const cta = stacked ? (
    <Link href="/inserieren" className="btn-primary w-full gap-1.5">
      <Plus aria-hidden="true" className="size-4" />
      Inserat aufgeben
    </Link>
  ) : (
    <Link href="/inserieren" className="btn-primary gap-1.5 px-3 2xl:px-[1.1rem]">
      <Plus aria-hidden="true" className="size-4" />
      <span className="2xl:hidden">Inserieren</span>
      <span className="hidden 2xl:inline">Inserat aufgeben</span>
    </Link>
  );

  if (!user) {
    return (
      <>
        {!stacked ? null : (
          <Link href="/login" className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-sand">
            Login
          </Link>
        )}
        {cta}
      </>
    );
  }

  return (
    <div className={stacked ? "flex flex-col gap-2" : "flex items-center gap-3"}>
      {stacked ? (
        <>
          <p className="truncate px-3 text-sm text-muted" title={user.email}>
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
      {cta}
    </div>
  );
}
