import Link from "next/link";
import { ImportPanel } from "@/components/dealer/import-panel";
import { saveDmsFeed } from "@/app/actions/dealer";
import { Button } from "@/components/ui/button";
import { requireDealerSession } from "@/lib/dealer/session";

export const instant = false;

export default async function DealerImportPage() {
  const session = await requireDealerSession();
  if (!session.organization) return null;
  const { data: logs } = await session.supabase
    .from("dms_import_logs")
    .select("id, status, imported_count, error_count, created_at, details")
    .eq("organization_id", session.organization.id)
    .order("created_at", { ascending: false })
    .limit(5);
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">CSV- und ZIP-Import</h1>
      <ImportPanel />
      <Link className="underline" href="/haendler-dashboard/import/fehler">Fehlerbericht als CSV</Link>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Phase-2-Feed</h2>
        <form action={saveDmsFeed} className="grid gap-2 sm:grid-cols-2">
          <select name="provider" className="border-input h-11 rounded-lg border px-3">
            <option value="mobile_de">mobile.de</option>
            <option value="syscara">SYSCARA</option>
            <option value="caracamp">Caracamp</option>
            <option value="custom">Eigener Feed</option>
          </select>
          <select name="sync_mode" className="border-input h-11 rounded-lg border px-3">
            <option value="manual">Manuell</option>
            <option value="pull">XML/JSON-Pull</option>
            <option value="sftp">SFTP</option>
          </select>
          <input name="endpoint_url" placeholder="Feed-URL" className="border-input h-11 rounded-lg border px-3" />
          <input name="sftp_host" placeholder="SFTP-Host" className="border-input h-11 rounded-lg border px-3" />
          <input name="sftp_path" placeholder="SFTP-Pfad" className="border-input h-11 rounded-lg border px-3" />
          <input name="webhook_url" placeholder="Webhook" className="border-input h-11 rounded-lg border px-3" />
          <Button type="submit" variant="outline" className="h-11">Feed speichern</Button>
        </form>
      </section>
      <ul className="text-sm">
        {(logs ?? []).map((log) => (
          <li key={log.id}>{log.status}: {log.imported_count} übernommen, {log.error_count} Fehler</li>
        ))}
      </ul>
    </div>
  );
}
