import { Suspense } from "react";
import { getSystemStatus } from "@/lib/catalog";

export default function StatusPage() {
  return (
    <Suspense fallback={<main id="main-content">Status wird geladen.</main>}>
      <StatusContent />
    </Suspense>
  );
}

async function StatusContent() {
  const rows = await getSystemStatus();
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none sm:px-6"
    >
      <h1 className="text-3xl font-semibold">System-Status</h1>
      <ul className="mt-6 space-y-3">
        {rows.length === 0 ? (
          <li className="text-muted-foreground">Keine Statusdaten geladen.</li>
        ) : (
          rows.map((row) => (
            <li
              key={row.component}
              className="border-border bg-card flex items-center justify-between rounded-lg border px-4 py-3"
            >
              <span>{row.component}</span>
              <span className="tabular-nums" data-numeric>
                {row.status}
              </span>
            </li>
          ))
        )}
      </ul>
    </main>
  );
}
