import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PublicVehicle } from "@/lib/catalog";
import {
  categoryLabel,
  formatEuroFromCents,
  formatKm,
  formatKw,
  formatLengthMeters,
} from "@/lib/format";
import { getMediaUrl } from "@/lib/media-url";

function mediaSrc(vehicle: PublicVehicle) {
  if (!vehicle.cardKey) {
    return null;
  }
  try {
    return getMediaUrl(vehicle.cardKey);
  } catch {
    return null;
  }
}

export function VehicleCard({ vehicle }: { vehicle: PublicVehicle }) {
  const sold = vehicle.status === "sold";
  const image = mediaSrc(vehicle);
  const isCaravan = vehicle.category === "caravan";

  return (
    <Card className={sold ? "opacity-70" : undefined}>
      <div className="bg-muted relative aspect-[4/3]">
        {image ? (
          // R2 liefert voroptimierte Derivate. next/image bleibt unoptimized.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={vehicle.altText ?? vehicle.title ?? "Fahrzeugfoto"}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
            Foto folgt
          </div>
        )}
        {sold ? (
          <Badge className="absolute top-3 left-3" variant="secondary">
            Verkauft
          </Badge>
        ) : null}
      </div>
      <CardHeader>
        <CardTitle>
          <Link href={`/suche?slug=${vehicle.slug ?? ""}`}>
            {vehicle.title}
          </Link>
        </CardTitle>
        <CardDescription>
          {categoryLabel(vehicle.category)}
          {vehicle.city ? ` · ${vehicle.city}` : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-lg font-semibold tabular-nums" data-numeric>
          {formatEuroFromCents(vehicle.price_cents)}
        </p>
        {vehicle.previous_price_cents &&
        vehicle.price_cents &&
        vehicle.previous_price_cents > vehicle.price_cents ? (
          <p className="text-cta text-sm tabular-nums" data-numeric>
            statt {formatEuroFromCents(vehicle.previous_price_cents)} · spare{" "}
            {formatEuroFromCents(
              vehicle.previous_price_cents - vehicle.price_cents,
            )}
          </p>
        ) : null}
        <ul className="text-muted-foreground text-sm tabular-nums" data-numeric>
          {vehicle.length_cm ? (
            <li>Länge {formatLengthMeters(vehicle.length_cm)}</li>
          ) : null}
          {vehicle.sleeps ? <li>{vehicle.sleeps} Schlafplätze</li> : null}
          {vehicle.gvw_kg ? <li>zGG {vehicle.gvw_kg} kg</li> : null}
          {!isCaravan && vehicle.mileageKm != null ? (
            <li>{formatKm(vehicle.mileageKm)}</li>
          ) : null}
          {!isCaravan && vehicle.enginePowerKw != null ? (
            <li>{formatKw(vehicle.enginePowerKw)}</li>
          ) : null}
        </ul>
      </CardContent>
    </Card>
  );
}
