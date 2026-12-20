import { decideDsaTicket } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/admin/session";

export const instant = false;

export default async function AdminDsaPage() {
  const session = await requireAdminSession(["super_admin", "moderator"]);
  const { data: tickets } = await session.supabase
    .from("dsa_tickets")
    .select("id, article, status, is_trusted_flagger, decision_reason, created_at")
    .order("is_trusted_flagger", { ascending: false });
  const csv = ["id;article;status;trusted", ...(tickets ?? []).map((ticket) => `${ticket.id};${ticket.article};${ticket.status};${ticket.is_trusted_flagger}`)].join("\n");

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">DSA Trust und Safety</h1>
      <p className="text-sm">Beschwerden nach Art. 20 und 21 brauchen eine menschliche Entscheidung. Es gibt keinen automatischen Entscheid.</p>
      <a className="underline" href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}>Transparenz-CSV</a>
      <ul className="space-y-3">
        {(tickets ?? []).map((ticket) => (
          <li key={ticket.id} className="border-border rounded-xl border p-3 text-sm">
            <p>{ticket.article} · {ticket.status} · {ticket.is_trusted_flagger ? "Trusted Flagger" : "Meldung"}</p>
            <form action={decideDsaTicket} className="mt-2 space-y-2">
              <input type="hidden" name="id" value={ticket.id} />
              <textarea name="decision_reason" required minLength={8} placeholder="Begründete Entscheidung" className="border-input min-h-20 w-full rounded-lg border px-3 py-2" />
              <Button type="submit" variant="cta" className="h-11">Entscheidung speichern</Button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
