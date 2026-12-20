import type { ReactNode } from "react";

export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none sm:px-6"
    >
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="bg-warning text-warning-foreground mt-4 rounded-lg px-3 py-2 text-sm">
        [Rechtstext vor Go-Live anwaltlich finalisieren]
      </p>
      <div className="text-muted-foreground mt-6 space-y-4">{children}</div>
    </main>
  );
}
