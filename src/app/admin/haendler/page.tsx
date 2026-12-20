import { reviewDealer, startImpersonation } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/admin/session";

export const instant = false;

export default async function AdminDealersPage() {
  const session = await requireAdminSession(["super_admin", "support"]);
  const { data: organizations } = await session.supabase
    .from("organizations")
    .select("id, name, kybc_status, vat_id, trade_register, trust_badge, is_frozen, imprint_text")
    .order("name");

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Händler und KYBC</h1>
      <ul className="space-y-3">
        {(organizations ?? []).map((organization) => (
          <li key={organization.id} className="border-border rounded-xl border p-3 text-sm">
            <p className="font-medium">{organization.name}</p>
            <p>KYBC {organization.kybc_status} · USt {organization.vat_id ?? "offen"} · HR {organization.trade_register ?? "offen"} · Siegel {organization.trust_badge ?? "keins"}</p>
            <p>{organization.imprint_text ?? "Impressum fehlt"}</p>
            <form action={reviewDealer} className="mt-2 flex flex-wrap gap-2">
              <input type="hidden" name="id" value={organization.id} />
              <Button name="action" value="verify" variant="cta" className="h-11">VIES und KYBC bestätigen</Button>
              <Button name="action" value="badge" variant="outline" className="h-11">Siegel vergeben</Button>
              <Button name="action" value="unbadge" variant="outline" className="h-11">Siegel entziehen</Button>
              <Button name="action" value={organization.is_frozen ? "unfreeze" : "freeze"} variant="outline" className="h-11">{organization.is_frozen ? "Freigeben" : "Einfrieren"}</Button>
            </form>
            <form action={startImpersonation} className="mt-2 flex flex-wrap gap-2">
              <input type="hidden" name="organization_id" value={organization.id} />
              <input name="ticket_reason" required minLength={8} placeholder="Ticket-Grund" className="border-input h-11 rounded-lg border px-3" />
              <Button type="submit" variant="outline" className="h-11">Als Händler anmelden</Button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
