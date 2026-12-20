import { buildIcsCalendar } from "@/lib/konto/ics";
import { appointmentKindLabel } from "@/lib/konto/labels";
import { requireKontoSession } from "@/lib/konto/session";

export async function GET() {
  const { supabase, userId } = await requireKontoSession();
  const { data } = await supabase
    .from("appointments")
    .select("id, starts_at, ends_at, kind, notes")
    .eq("user_id", userId)
    .neq("status", "cancelled");
  const body = buildIcsCalendar(
    (data ?? []).map((item) => ({
      uid: item.id,
      title: appointmentKindLabel(item.kind),
      startsAt: item.starts_at,
      endsAt: item.ends_at,
      description: item.notes,
    })),
  );
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="caravamo-termine.ics"',
    },
  });
}
