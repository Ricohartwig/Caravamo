import Image from "next/image";
import Link from "next/link";
import {
  listManufacturers,
  manufacturerHref,
  manufacturerLogoPath,
  type Manufacturer,
} from "@/lib/manufacturers";

type BrandGridProps = {
  manufacturers?: readonly Manufacturer[];
  limit?: number;
  featuredOnly?: boolean;
};

export function BrandGrid({ manufacturers, limit, featuredOnly = false }: BrandGridProps) {
  const source = manufacturers ?? listManufacturers();
  const entries = (featuredOnly ? source.filter((entry) => entry.rank <= 20) : source).slice(
    0,
    limit ?? source.length,
  );

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {entries.map((manufacturer) => (
        <li key={manufacturer.slug}>
          <Link
            href={manufacturerHref(manufacturer)}
            className="group flex h-full flex-col overflow-hidden rounded-[1.1rem] border border-line bg-card transition duration-300 hover:-translate-y-0.5 hover:border-pine/30 hover:shadow-[0_12px_28px_rgba(15,26,22,0.08)]"
          >
            <div className="relative aspect-[2/1] bg-mist/60 px-4 py-3">
              <Image
                src={manufacturerLogoPath(manufacturer)}
                alt={`${manufacturer.name} Logo`}
                fill
                sizes="(min-width: 1024px) 12vw, (min-width: 640px) 25vw, 45vw"
                className="object-contain p-2 transition duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="border-t border-line px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-ink">{manufacturer.name}</p>
              <p className="mt-0.5 truncate text-xs text-muted">{manufacturer.focus}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
