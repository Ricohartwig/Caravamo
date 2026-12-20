import { replayWebhook, toggleFeatureFlag } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/admin/session";

export const instant = false;

export default async function AdminSystemPage() {
  const session = await requireAdminSession(["super_admin", "finance", "support"]);
  const [{ data: flags }, { data: emails }, { data: events }, { data: logs }, { data: blocks }, { data: gvaReports }] = await Promise.all([
    session.supabase.from("feature_flags").select("key, enabled, description"),
    session.supabase.from("email_logs").select("id, template_key, recipient, status").limit(20),
    session.supabase.from("stripe_webhook_events").select("event_id, event_type, processed_at").limit(20),
    session.supabase.from("audit_logs").select("id, action, entity_type, created_at").order("created_at", { ascending: false }).limit(30),
    session.supabase.from("user_blocks").select("id, blocked_user_id").limit(20),
    session.supabase
      .from("gva_validation_reports")
      .select("vehicle_slug, issues, checked_at")
      .order("checked_at", { ascending: false })
      .limit(12),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">System, Flags und Audit</h1>
      <ul className="space-y-2">
        {(flags ?? []).map((flag) => (
          <li key={flag.key}>
            <form action={toggleFeatureFlag} className="flex gap-2 text-sm">
              <input type="hidden" name="key" value={flag.key} />
              <input type="hidden" name="enabled" value={flag.enabled ? "false" : "true"} />
              <span>{flag.key} · {flag.enabled ? "an" : "aus"}</span>
              <Button type="submit" variant="outline" className="h-11">Umschalten</Button>
            </form>
          </li>
        ))}
      </ul>
      <section>
        <h2 className="text-xl font-semibold">E-Mail-Templates und Logs</h2>
        <p className="text-sm">Templates: {[...new Set((emails ?? []).map((email) => email.template_key))].join(", ") || "noch keine Logs"}</p>
        <ul className="text-sm">{(emails ?? []).map((email) => <li key={email.id}>{email.template_key} · {email.recipient} · {email.status}</li>)}</ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Webhooks</h2>
        {(events ?? []).map((event) => (
          <form key={event.event_id} action={replayWebhook} className="mt-2 flex gap-2 text-sm">
            <input type="hidden" name="event_id" value={event.event_id} />
            <span>{event.event_id} · {event.event_type}</span>
            <Button type="submit" variant="outline" className="h-11">Replay</Button>
          </form>
        ))}
      </section>
      <section>
        <h2 className="text-xl font-semibold">Audit-Log</h2>
        <ul className="text-sm">{(logs ?? []).map((log) => <li key={log.id}>{log.created_at} · {log.action} · {log.entity_type}</li>)}</ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Rate-Limit und Blockliste</h2>
        <p className="text-sm">Gesperrte Konten stehen in der Blockliste. Schreibende Admin-Aktionen landen im Audit-Log.</p>
        <ul className="text-sm">{(blocks ?? []).map((block) => <li key={block.id}>{block.blocked_user_id}</li>)}</ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Google-Vehicle-Ads-Prüfung</h2>
        <ul className="text-sm">
          {(gvaReports ?? []).map((report) => (
            <li key={`${report.vehicle_slug}-${report.checked_at}`}>
              {report.vehicle_slug} · {Array.isArray(report.issues) ? report.issues.length : 0} Hinweise · {report.checked_at}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
