export function AuthorBox({
  authorName,
  reviewedAt,
}: {
  authorName: string | null;
  reviewedAt: string | null;
}) {
  return (
    <aside className="border-border bg-card mt-8 rounded-xl border p-4 text-sm">
      <h2 className="font-semibold">Autor und Prüfung</h2>
      <p className="mt-2">Autor: {authorName ?? "Redaktion Caravamo"}</p>
      <p>
        Fachlich geprüft:{" "}
        {reviewedAt
          ? new Date(`${reviewedAt}T00:00:00`).toLocaleDateString("de-DE")
          : "noch nicht vermerkt"}
      </p>
      <p className="text-muted-foreground mt-2">Keine Rechts- oder Steuerberatung.</p>
    </aside>
  );
}
