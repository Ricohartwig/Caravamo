import type { VehicleDetail } from "@/lib/vehicle-detail";

const GROUPS = [
  ["Fahrerhaus und GSR II", ["gsr2_notbrems", "gsr2_spurhalte", "isofix", "rueckfahrkamera", "alarmanlage"]],
  ["Aufbau und Isolierung", ["doppelboden", "gfk_dach", "kastenwagen", "teilintegriert", "vollintegriert", "alkoven"]],
  ["Wohnen und Schlafen", ["einzelbetten", "hubbett", "rundsitzgruppe", "stockbett", "dinette", "sitzgruppe_face"]],
  ["Küche", ["kuehlschrank_kompressor", "kuehlschrank_absorber", "backofen", "drei_flammen"]],
  ["Bad", ["separates_bad", "kassettentoilette", "separierte_dusche", "banktoilette"]],
  ["Multimedia und Internet", ["sat", "tv", "navi"]],
  ["Autarkie und Strom", ["solar", "lithium", "wechselrichter"]],
  ["Gas und Heizung", ["gasheizung", "dieselheizung", "warmwasser_alde", "klima"]],
  ["Außen und Transport", ["markise", "fahrradtraeger", "heckgarage", "mover", "anhaengerkupplung"]],
  ["Wintertauglichkeit", ["doppelboden", "dieselheizung", "gasheizung"]],
] as const;

export function EquipmentLists({ detail }: { detail: VehicleDetail }) {
  const caravan = detail.vehicle.category === "caravan";
  const gsr = detail.motorhome?.gsr2_flags;
  const gsrItems =
    !caravan && gsr && typeof gsr === "object" && !Array.isArray(gsr)
      ? Object.entries(gsr as Record<string, unknown>)
          .filter(([, value]) => value === true)
          .map(([key]) => `GSR II ${key.toUpperCase()}`)
      : [];

  return (
    <section className="mt-8 space-y-4">
      <h2 className="text-xl font-semibold">Ausstattung</h2>
      {GROUPS.map(([title, codes]) => {
        if (caravan && title.startsWith("Fahrerhaus")) return null;
        const items = detail.features.filter((feature) =>
          (codes as readonly string[]).includes(feature.code),
        );
        const extra = title.startsWith("Fahrerhaus") ? gsrItems : [];
        return (
          <div key={title}>
            <h3 className="font-medium">{title}</h3>
            <ul className="mt-1 list-disc pl-5 text-sm">
              {items.length + extra.length > 0 ? (
                <>
                  {items.map((item) => (
                    <li key={item.code}>{item.label}</li>
                  ))}
                  {extra.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </>
              ) : (
                <li>keine Angabe</li>
              )}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
