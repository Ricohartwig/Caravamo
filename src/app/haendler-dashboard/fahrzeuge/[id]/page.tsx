import { changeVehicleStatus, cloneVehicle } from "@/app/actions/dealer";
import { VehicleWizard } from "@/components/dealer/vehicle-wizard";
import { MediaUploader } from "@/components/media/media-uploader";
import { Button } from "@/components/ui/button";
import { requireDealerSession } from "@/lib/dealer/session";

export const instant = false;

export default async function EditDealerVehiclePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireDealerSession();
  if (!session.organization) return null;
  const { id } = await params;
  const [{ data: vehicle }, { data: locations }, { data: documents }] = await Promise.all([
    session.supabase.from("vehicles").select("*").eq("id", id).eq("organization_id", session.organization.id).maybeSingle(),
    session.supabase.from("locations").select("id, name").eq("organization_id", session.organization.id),
    session.supabase.from("vehicle_documents").select("id, doc_type, label").eq("vehicle_id", id),
  ]);
  if (!vehicle) return <p>Fahrzeug nicht gefunden.</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{vehicle.title}</h1>
      <VehicleWizard locations={locations ?? []} initial={vehicle} />
      <form action={changeVehicleStatus} className="flex flex-wrap gap-2">
        <input type="hidden" name="id" value={vehicle.id} />
        {["draft", "pending", "active", "reserved", "sold", "archived"].map((status) => (
          <Button key={status} name="status" value={status} variant="outline" className="h-11">{status}</Button>
        ))}
      </form>
      <form action={cloneVehicle}>
        <input type="hidden" name="id" value={vehicle.id} />
        <Button type="submit" variant="outline" className="h-11">Ähnliches Fahrzeug klonen</Button>
      </form>
      <section>
        <h2 className="text-xl font-semibold">Medien</h2>
        <p className="text-sm">Der Uploader prüft den GVA-Status und enthält den Grundriss-Slot.</p>
        <MediaUploader vehicleId={vehicle.id} />
      </section>
      <section>
        <h2 className="text-xl font-semibold">Dokumenten-Tresor</h2>
        <p className="text-sm">G 607, Dichtigkeitsheft, CoC und Waagenbeleg liegen privat.</p>
        <ul className="text-sm">{(documents ?? []).map((doc) => <li key={doc.id}>{doc.doc_type}: {doc.label}</li>)}</ul>
        <form action="/api/documents/upload" method="post" encType="multipart/form-data" className="mt-2 space-y-2">
          <input type="hidden" name="scope" value="vehicle" />
          <input type="hidden" name="vehicleId" value={vehicle.id} />
          <select name="docType" className="border-input h-11 rounded-lg border px-3">
            <option value="g607">G 607</option>
            <option value="damp_test">Dichtigkeitsheft</option>
            <option value="coc">CoC</option>
            <option value="weight_ticket">Waagenbeleg</option>
          </select>
          <input type="file" name="file" accept="application/pdf" required />
          <Button type="submit" variant="outline" className="h-11">Dokument hochladen</Button>
        </form>
      </section>
    </div>
  );
}
