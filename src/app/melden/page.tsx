import { ReportForm } from "@/components/legal/report-form";

export default function MeldenPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none sm:px-6"
    >
      <h1 className="text-3xl font-semibold">Inhalt melden</h1>
      <p className="text-muted-foreground mt-3">
        Elektronische Kontakt- und Meldestelle nach DSA Art. 16. Die Meldung
        wird in Moderationsbericht und DSA-Ticket gespeichert.
      </p>
      <ReportForm />
    </main>
  );
}
