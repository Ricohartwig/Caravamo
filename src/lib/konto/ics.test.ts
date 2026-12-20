import { describe, expect, it } from "vitest";
import { buildIcsCalendar } from "@/lib/konto/ics";

describe("buildIcsCalendar", () => {
  it("schreibt einen gültigen VEVENT mit UTC-Zeiten und maskierten Sonderzeichen", () => {
    const ics = buildIcsCalendar([
      {
        uid: "termin-1",
        title: "Besichtigung, Dresden",
        startsAt: "2026-12-21T09:00:00.000Z",
        endsAt: "2026-12-21T10:00:00.000Z",
        location: "Königsbrücker Straße 1; Dresden",
        description: "Bitte Fahrzeugschein\nmitbringen",
      },
    ]);

    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("UID:termin-1@caravamo");
    expect(ics).toContain("DTSTART:20261221T090000Z");
    expect(ics).toContain("DTEND:20261221T100000Z");
    expect(ics).toContain("SUMMARY:Besichtigung\\, Dresden");
    expect(ics).toContain("LOCATION:Königsbrücker Straße 1\\; Dresden");
    expect(ics).toContain("DESCRIPTION:Bitte Fahrzeugschein\\nmitbringen");
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
  });
});
