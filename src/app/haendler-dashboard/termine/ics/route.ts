import { buildIcsCalendar } from "@/lib/konto/ics";
import { requireDealerSession } from "@/lib/dealer/session";

export async function GET() {
  const session = await requireDealerSession();
  if (!session.organization) return new Response("Keine Organisation", { status: 403 });
  const { data } = await session.supabase
    .from("appointments")
    .select("id, starts_at, ends_at, notes, status")
    .eq("organization_id", session.organization.id)
    .neq("status", "cancelled");
  const body = buildIcsCalendar((data ?? []).map((item) => ({
    uid: item.id,
    title: "Händlertermin",
    startsAt: item.starts_at,
    endsAt: item.ends_at,
    description: item.notes,
  })));
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="haendler-termine.ics"',
    },
  });
}
