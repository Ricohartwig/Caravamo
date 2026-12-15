import {
  BadgeCheck,
  CalendarDays,
  Fuel,
  Gauge,
  Moon,
  Scale,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { formatMileage } from "@/lib/format";

type TechCell = {
  label: string;
  value: string;
  Icon: LucideIcon;
};

export function ListingTechGrid({ values }: { values: Record<string, unknown> }) {
  const cells = buildCells(values);
  if (cells.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="listing-tech-heading">
      <h2 id="listing-tech-heading" className="sr-only">
        Technische Daten
      </h2>
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
        {cells.map((cell) => (
          <li key={cell.label} className="flex items-start gap-3 bg-card px-3.5 py-3.5 sm:px-4 sm:py-4">
            <cell.Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-pine" strokeWidth={1.6} />
            <div className="min-w-0">
              <p className="text-[0.7rem] font-medium tracking-wide text-muted uppercase">{cell.label}</p>
              <p className="mt-0.5 truncate text-sm font-semibold text-ink sm:text-[0.95rem]">{cell.value}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function buildCells(values: Record<string, unknown>): TechCell[] {
  const condition = readText(values.condition);
  const registration = formatMonthYear(values.first_registration) ?? (typeof values.year === "number" ? String(values.year) : null);
  const mileage = typeof values.mileage === "number" ? formatMileage(values.mileage) : null;
  const power = typeof values.power_ps === "number" ? `${new Intl.NumberFormat("de-DE").format(values.power_ps)} PS` : null;
  const transmission = readText(values.transmission);
  const sleeping = typeof values.sleeping_places === "number" ? String(values.sleeping_places) : null;
  const weight =
    typeof values.gross_weight_kg === "number"
      ? `${new Intl.NumberFormat("de-DE").format(values.gross_weight_kg)} kg`
      : null;
  const fuel = readText(values.fuel);
  const inspection = formatInspection(values.next_inspection, values.next_gas_inspection);

  const candidates: Array<TechCell | null> = [
    condition ? { label: "Zustand", value: condition, Icon: BadgeCheck } : null,
    registration ? { label: "Erstzulassung", value: registration, Icon: CalendarDays } : null,
    mileage ? { label: "Kilometerstand", value: mileage, Icon: Gauge } : null,
    power ? { label: "Leistung", value: power, Icon: Settings2 } : null,
    transmission ? { label: "Getriebe", value: transmission, Icon: Settings2 } : null,
    sleeping ? { label: "Schlafplätze", value: sleeping, Icon: Moon } : null,
    weight ? { label: "Zul. Gesamtgewicht", value: weight, Icon: Scale } : null,
    fuel ? { label: "Kraftstoff", value: fuel, Icon: Fuel } : null,
    inspection ? { label: "HU / Gasprüfung", value: inspection, Icon: ShieldCheck } : null,
  ];

  return candidates.filter((cell): cell is TechCell => cell !== null).slice(0, 8);
}

function formatMonthYear(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const match = /^(\d{4})-(\d{2})/.exec(value);
  if (!match) {
    return null;
  }
  return `${match[2]}/${match[1]}`;
}

function formatDayMonthYear(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) {
    return null;
  }
  return `${match[3]}.${match[2]}.${match[1]}`;
}

function formatInspection(hu: unknown, gas: unknown): string | null {
  const huLabel = formatDayMonthYear(hu);
  const gasLabel = formatDayMonthYear(gas);
  if (huLabel && gasLabel) {
    return `${huLabel} / ${gasLabel}`;
  }
  return huLabel ?? gasLabel;
}

function readText(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}
