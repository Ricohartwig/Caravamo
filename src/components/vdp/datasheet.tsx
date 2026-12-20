import { envkvMode } from "@/lib/vdp/envkv";
import { displayDate, displayValue } from "@/lib/vdp/labels";
import type { VehicleDetail } from "@/lib/vehicle-detail";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b py-1 text-sm">
      <dt>{label}</dt>
      <dd className="tabular-nums" data-numeric>
        {value}
      </dd>
    </div>
  );
}

function text(value: string | number | null | undefined, suffix = "") {
  if (value == null || value === "") return "keine Angabe";
  if (typeof value === "number") return `${value}${suffix}`;
  return `${displayValue(value)}${suffix}`;
}

export function Datasheet({ detail }: { detail: VehicleDetail }) {
  const vehicle = detail.vehicle;
  const caravan = vehicle.category === "caravan";
  const envkv = envkvMode(vehicle.registration_class, vehicle.condition);

  return (
    <section className="mt-8 space-y-4">
      <h2 className="text-xl font-semibold">Technisches Datenblatt</h2>
      <div>
        <h3 className="font-medium">{caravan ? "Basis und Fahrwerk" : "Basis und Chassis"}</h3>
        <dl>
          <Row label="Marke" value={text(vehicle.make)} />
          <Row label="Modell" value={text(vehicle.model)} />
          <Row label="Erstzulassung" value={displayDate(vehicle.first_registration)} />
          <Row label="Zustand" value={text(vehicle.condition)} />
          <Row label="FIN" value={text(vehicle.vin)} />
          {caravan ? (
            <>
              <Row label="Achsen" value={text(detail.caravan?.axles)} />
              <Row label="Stützlast" value={text(detail.caravan?.nose_weight_kg, " kg")} />
              <Row label="Anti-Schlinger" value={detail.caravan?.anti_sway ? "ja" : "keine Angabe"} />
            </>
          ) : (
            <>
              <Row label="Basisfahrzeug" value={text(detail.motorhome?.chassis_brand)} />
              <Row label="Kraftstoff" value={text(detail.motorhome?.fuel_type)} />
              <Row label="Getriebe" value={text(detail.motorhome?.transmission)} />
              <Row label="Antrieb" value={text(detail.motorhome?.drivetrain)} />
              <Row label="Hubraum" value={text(detail.motorhome?.engine_displacement_ccm, " ccm")} />
            </>
          )}
        </dl>
      </div>
      <div>
        <h3 className="font-medium">Abmessungen</h3>
        <dl>
          <Row label="Länge" value={text(vehicle.length_cm, " cm")} />
          <Row label="Breite" value={text(vehicle.width_cm, " cm")} />
          <Row label="Höhe" value={text(vehicle.height_cm, " cm")} />
          <Row label="Innenstehhöhe" value={text(vehicle.interior_height_cm, " cm")} />
          <Row label="Bettenlänge" value={text(vehicle.min_bed_length_cm, " cm")} />
          <Row
            label="Bettarten"
            value={
              vehicle.bed_types?.length
                ? vehicle.bed_types.map((bed) => displayValue(bed)).join(", ")
                : "keine Angabe"
            }
          />
          {caravan ? (
            <Row label="Aufbaulänge" value={text(detail.caravan?.body_length_cm, " cm")} />
          ) : (
            <>
              <Row label="Heckgaragen-Türhöhe" value={text(detail.motorhome?.garage_door_height_cm, " cm")} />
              <Row label="Heckgaragen-Traglast" value={text(detail.motorhome?.garage_load_kg, " kg")} />
            </>
          )}
        </dl>
      </div>
      <div>
        <h3 className="font-medium">Gewichte</h3>
        <dl>
          <Row label="Zulässige Gesamtmasse" value={text(vehicle.gvw_kg, " kg")} />
          <Row label="Masse fahrbereit" value={text(vehicle.mass_in_running_order_kg, " kg")} />
          <Row label="Gewogenes Ist-Gewicht" value={text(vehicle.weighed_actual_kg, " kg")} />
        </dl>
      </div>
      <div>
        <h3 className="font-medium">Energie, Tanks, Heizung, Gas</h3>
        <dl>
          <Row label="Kühlschrank" value={`${text(vehicle.fridge_type)} · ${text(vehicle.fridge_volume_l, " l")}`} />
          {caravan ? null : <Row label="Kraftstofftank" value={text(detail.motorhome?.fuel_tank_l, " l")} />}
          <Row label="G 607 gültig bis" value={displayDate(vehicle.g607_valid_until)} />
        </dl>
      </div>
      <div>
        <h3 className="font-medium">Schlaf- und Sitzkonzept</h3>
        <dl>
          <Row label="Schlafplätze" value={text(vehicle.sleeps)} />
          <Row label="Sitzgruppe umbauen" value={vehicle.requires_dinette_conversion ? "ja" : "nein"} />
          <Row label="Bad" value={text(vehicle.bath_type)} />
          <Row label="WC" value={text(vehicle.wc_type)} />
        </dl>
      </div>
      {envkv === "wltp" ? (
        <div className="border-border rounded-xl border p-4">
          <h3 className="font-semibold">Pkw-EnVKV</h3>
          <p className="tabular-nums" data-numeric>
            WLTP {text(detail.motorhome?.wltp_consumption, " l/100 km")}
          </p>
          <p className="tabular-nums" data-numeric>
            CO₂ {text(detail.motorhome?.wltp_co2_g_km, " g/km")} · Klasse {text(detail.motorhome?.wltp_co2_class)}
          </p>
          {detail.motorhome?.wltp_power_kwh != null ? (
            <p className="tabular-nums" data-numeric>
              Strom {detail.motorhome.wltp_power_kwh} kWh · Reichweite {text(detail.motorhome.wltp_electric_range_km, " km")}
            </p>
          ) : null}
        </div>
      ) : null}
      {envkv === "exception" ? (
        <p className="text-muted-foreground text-sm">
          Für Fahrzeuge mit besonderer Zweckbestimmung ({vehicle.registration_class}) gilt die Ausnahme der Pkw-EnVKV.
        </p>
      ) : null}
    </section>
  );
}
