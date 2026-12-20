import { replyToLead, saveLeadNote, updateLeadStage } from "@/app/actions/dealer";
import { Button } from "@/components/ui/button";
import { minutesSince } from "@/lib/dealer/metrics";
import { requireDealerSession } from "@/lib/dealer/session";
import { leadStageLabel } from "@/lib/konto/labels";

export const instant = false;

const STAGES = ["new", "in_progress", "viewing_video", "offer", "won", "lost"] as const;

export default async function DealerLeadsPage() {
  const session = await requireDealerSession();
  if (!session.organization) return null;
  const [{ data: leads }, { data: members }] = await Promise.all([
    session.supabase.from("leads").select("id, stage, channel, created_at, first_reply_at, assigned_to, payload, vehicle_id").eq("organization_id", session.organization.id).order("created_at", { ascending: false }),
    session.supabase.from("organization_members").select("user_id, role").eq("organization_id", session.organization.id),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Lead-Inbox</h1>
      <section>
        <h2 className="text-xl font-semibold">Liste</h2>
        <ul className="text-sm">
          {(leads ?? []).map((lead) => (
            <li key={`list-${lead.id}`}>{leadStageLabel(lead.stage)} · {lead.channel ?? "Kanal offen"}</li>
          ))}
        </ul>
      </section>
      <div className="grid gap-3 lg:grid-cols-3">
        {STAGES.map((stage) => (
          <section key={stage} className="border-border rounded-xl border p-3">
            <h2 className="font-semibold">{leadStageLabel(stage)}</h2>
            <ul className="mt-2 space-y-3">
              {(leads ?? []).filter((lead) => lead.stage === stage).map((lead) => {
                const age = minutesSince(lead.created_at);
                const payload = (lead.payload ?? {}) as { internal_note?: string; trade_in?: boolean };
                return (
                  <li key={lead.id} className="space-y-2 text-sm">
                    <p>{lead.channel ?? "Kanal offen"} · {lead.first_reply_at ? "beantwortet" : `${age} Min. offen`}</p>
                    {payload.trade_in ? <p className="border-border rounded border p-2">Inzahlungnahme angefragt</p> : null}
                    <form action={updateLeadStage} className="flex flex-wrap gap-2">
                      <input type="hidden" name="id" value={lead.id} />
                      <select name="stage" defaultValue={lead.stage} className="border-input h-11 rounded-lg border px-2">
                        {STAGES.map((item) => <option key={item} value={item}>{leadStageLabel(item)}</option>)}
                      </select>
                      <select name="assigned_to" defaultValue={lead.assigned_to ?? ""} className="border-input h-11 rounded-lg border px-2">
                        <option value="">ohne Zuweisung</option>
                        {(members ?? []).map((member) => <option key={member.user_id} value={member.user_id}>{member.role}</option>)}
                      </select>
                      <Button type="submit" variant="outline" className="h-11">Speichern</Button>
                    </form>
                    <form action={saveLeadNote}>
                      <input type="hidden" name="id" value={lead.id} />
                      <input name="note" defaultValue={payload.internal_note ?? ""} placeholder="Interne Notiz" className="border-input h-11 w-full rounded-lg border px-2" />
                    </form>
                    <form action={replyToLead} className="space-y-1">
                      <input type="hidden" name="lead_id" value={lead.id} />
                      <textarea name="body" className="border-input min-h-16 w-full rounded-lg border px-2 py-1" placeholder="Antwort" />
                      <Button type="submit" variant="cta" className="h-11">Antworten</Button>
                    </form>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
