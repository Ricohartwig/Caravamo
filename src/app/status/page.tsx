import { Suspense } from "react";
import { getSystemStatus } from "@/lib/catalog";
import { checkDatabaseHealth, checkR2Health } from "@/lib/health";

export default function StatusPage() {
  return (
    <Suspense fallback={<main id="main-content">Status wird geladen.</main>}>
      <StatusContent />
    </Suspense>
  );
}

async function StatusContent() {
  const [rows, database, r2] = await Promise.all([
    getSystemStatus(),
    checkDatabaseHealth(),
    checkR2Health(),
  ]);
  const checks = [
    { component: "Datenbank", status: database.ok ? "ok" : "störung", detail: database.detail },
    { component: "R2-Medien", status: r2.ok ? "ok" : "störung", detail: r2.detail },
  ];

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none sm:px-6"
    >
      <h1 className="text-3xl font-semibold">System-Status</h1>
      <ul className="mt-6 space-y-3">
        {checks.map((row) => (
          <li
            key={row.component}
            className="border-border bg-card flex items-center justify-between rounded-lg border px-4 py-3"
          >
            <span>
              {row.component}
              <span className="text-muted-foreground mt-1 block text-sm">{row.detail}</span>
            </span>
            <span className="tabular-nums" data-numeric>
              {row.status}
            </span>
          </li>
        ))}
        {rows.map((row) => (
          <li
            key={row.component}
            className="border-border bg-card flex items-center justify-between rounded-lg border px-4 py-3"
          >
            <span>{row.component}</span>
            <span className="tabular-nums" data-numeric>
              {row.status}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
