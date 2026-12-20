import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-border bg-card border-b">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="text-primary text-lg font-semibold tracking-tight"
        >
          Caravamo
        </Link>
        <p className="text-muted-foreground hidden text-sm sm:block">
          Marktplatz für Wohnmobile und Wohnwagen
        </p>
      </div>
    </header>
  );
}
