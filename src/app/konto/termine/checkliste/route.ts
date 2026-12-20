import { requireKontoSession } from "@/lib/konto/session";

const CHECKLIST = `Caravamo Besichtigungs-Checkliste

- Fahrzeugschein und Übereinstimmung von FIN prüfen
- G-607-Prüfdatum und Feuchtigkeitsmessung ansehen
- Reales Leergewicht, möglichst mit Wiegeschein
- Probefahrt nur nach Termin und vor Ort
- Keine Vorabüberweisung vor der Besichtigung
`;

export async function GET() {
  await requireKontoSession();
  return new Response(CHECKLIST, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="besichtigung-checkliste.txt"',
    },
  });
}
