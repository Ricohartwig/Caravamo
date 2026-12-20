import { moderateVehicle, refreshFraudScore, toggleFeatureFlag } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/admin/session";

export const instant = false;

export default async function AdminModerationPage() {
  const session = await requireAdminSession(["super_admin", "moderator"]);
  const [{ data: vehicles }, { data: flag }] = await Promise.all([
    session.supabase
      .from("vehicles")
      .select("id, title, status, price_cents, quality_score, fraud_risk_score, category")
      .in("status", ["pending", "draft", "active"])
      .order("fraud_risk_score", { ascending: false })
      .limit(30),
    session.supabase.from("feature_flags").select("key, enabled").eq("key", "max_15_years").maybeSingle(),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Inserats-Moderation</h1>
      {session.role === "super_admin" ? (
        <form action={toggleFeatureFlag} className="flex items-center gap-2 text-sm">
          <input type="hidden" name="key" value="max_15_years" />
          <input type="hidden" name="enabled" value={flag?.enabled ? "false" : "true"} />
          <span>Max. 15 Jahre ist {flag?.enabled ? "aktiv" : "aus"}.</span>
          <Button type="submit" variant="outline" className="h-11">Umschalten</Button>
        </form>
      ) : (
        <p className="text-sm">Max. 15 Jahre ist {flag?.enabled ? "aktiv" : "aus"}.</p>
      )}
      <p className="text-sm">Risiko steigt bei mehr als 35 % unter dem Baureihen-Schnitt, doppeltem phash auf einem anderen Konto, Auslands-IP und Kontakt im Foto.</p>
      <ul className="space-y-3">
        {(vehicles ?? []).map((vehicle) => (
          <li key={vehicle.id} className="border-border rounded-xl border p-3 text-sm">
            <p className="font-medium">{vehicle.title}</p>
            <p>Qualität {vehicle.quality_score} · Risiko {vehicle.fraud_risk_score} · {vehicle.status}</p>
            <form action={refreshFraudScore} className="mt-2">
              <input type="hidden" name="id" value={vehicle.id} />
              <Button type="submit" variant="outline" className="h-11">Risiko neu berechnen</Button>
            </form>
            <form action={moderateVehicle} className="mt-2 flex flex-wrap gap-2">
              <input type="hidden" name="id" value={vehicle.id} />
              <select name="reason" className="border-input h-11 rounded-lg border px-3" defaultValue="Fachlich geprüft">
                <option>Fachlich geprüft</option>
                <option>Preis oder Angaben korrigieren</option>
                <option>Verdacht auf Betrug</option>
                <option>Foto oder Kontakt unzulässig</option>
              </select>
              <Button name="action" value="approve" variant="cta" className="h-11">Freigeben</Button>
              <Button name="action" value="correct" variant="outline" className="h-11">Korrektur</Button>
              <Button name="action" value="pause" variant="outline" className="h-11">Pausieren</Button>
              <Button name="action" value="delete" variant="outline" className="h-11">Löschen</Button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
