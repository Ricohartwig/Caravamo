import Image from "next/image";
import Link from "next/link";
import { VehicleActions } from "@/components/account/VehicleActions";
import { VehiclePlaceholder } from "@/components/VehiclePlaceholder";
import type { CardMarks } from "@/lib/account";
import { formatMileage, formatPrice } from "@/lib/format";

type VehicleCardProps = {
  vehicle: {
    id: string;
    title: string;
    price: number;
    type: string;
    firstRegistration: string;
    mileage: number | null;
    imageUrl?: string | null;
    brand?: string;
  };
  marks?: CardMarks;
  badge?: string;
};

export function VehicleCard({ vehicle, marks, badge }: VehicleCardProps) {
  const href = `/fahrzeug/${vehicle.id}`;
  const financeHint = Math.max(99, Math.round(vehicle.price / 120));
  const specs = [
    vehicle.firstRegistration,
    vehicle.mileage !== null ? formatMileage(vehicle.mileage) : null,
    vehicle.type,
  ].filter(Boolean);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.15rem] border border-line bg-card shadow-[0_1px_2px_rgba(15,26,22,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-pine/25 hover:shadow-[0_16px_40px_rgba(15,26,22,0.08)]">
      <div className="relative">
        {vehicle.imageUrl ? (
          <Link href={href} className="relative block aspect-[16/10] overflow-hidden">
            <Image
              src={vehicle.imageUrl}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, 100vw"
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          </Link>
        ) : (
          <Link href={href} aria-label={vehicle.title} className="block overflow-hidden">
            <VehiclePlaceholder title={vehicle.title} type={vehicle.type} tone={0} label="Front" decorative />
          </Link>
        )}
        {badge ? (
          <p className="absolute left-3 top-3 rounded-md bg-copper-dark px-2.5 py-1 text-[0.65rem] font-bold tracking-[0.06em] text-foam uppercase shadow-sm">
            {badge}
          </p>
        ) : (
          <p className="absolute left-3 top-3 rounded-md bg-foam/95 px-2.5 py-1 text-xs font-semibold text-ink backdrop-blur-sm">
            {vehicle.type}
          </p>
        )}
        {marks ? (
          <div className="absolute right-3 top-3 z-10">
            <VehicleActions vehicleId={vehicle.id} marks={marks} />
          </div>
        ) : null}
      </div>
      <Link href={href} className="flex flex-1 flex-col p-4 sm:p-5">
        <h2 className="line-clamp-2 font-display text-base font-semibold leading-6 text-ink sm:text-[1.05rem]">
          {vehicle.title}
        </h2>
        <p className="mt-2 text-sm text-muted">{specs.join(" · ")}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="font-display text-2xl font-semibold tracking-tight text-ink">{formatPrice(vehicle.price)}</p>
            <p className="mt-1 text-xs text-muted">Finanzierung ab {financeHint.toLocaleString("de-DE")} €/mtl.</p>
          </div>
          {vehicle.brand ? <p className="max-w-[40%] truncate text-right text-xs font-semibold text-pine">{vehicle.brand}</p> : null}
        </div>
      </Link>
    </article>
  );
}
