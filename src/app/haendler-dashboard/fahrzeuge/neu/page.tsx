import { VehicleWizard } from "@/components/dealer/vehicle-wizard";
import { requireDealerSession } from "@/lib/dealer/session";

export const instant = false;

export default async function NewDealerVehiclePage() {
  const session = await requireDealerSession();
  if (!session.organization) return null;
  const { data: locations } = await session.supabase.from("locations").select("id, name").eq("organization_id", session.organization.id);
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Fahrzeug anlegen</h1>
      <VehicleWizard locations={locations ?? []} />
    </div>
  );
}
