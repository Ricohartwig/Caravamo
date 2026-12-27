import { floorplanGroup } from "@/lib/drawings/floorplan";
import { DEFAULT_PAINT, TYPICAL_SIZE, vehicleGroup, type Paint } from "@/lib/drawings/vehicle";
import { cn } from "@/lib/utils";
import type { Bed, Category } from "@/lib/vehicle";

/** Seitenansicht. Mit `scaleTo` teilen sich mehrere Zeichnungen denselben Maßstab (Breite in cm). */
export function VehicleDrawing({ category, paint = DEFAULT_PAINT, scaleTo, className }: { category: Category; paint?: Paint; scaleTo?: number; className?: string }) {
  const { length } = TYPICAL_SIZE[category];
  const w = scaleTo ?? length;
  return (
    <svg viewBox={`${-(w - length) / 2} -320 ${w} 326`} aria-hidden className={cn("block w-full", className)}>
      <g dangerouslySetInnerHTML={{ __html: vehicleGroup(category, paint) }} />
    </svg>
  );
}

export function FloorplanDrawing({ category = "teilintegriert", bed, length = 690, width = 225, className }: { category?: Category; bed: Bed; length?: number; width?: number; className?: string }) {
  const p = floorplanGroup(category, bed, length, width);
  return (
    <svg viewBox={`-6 -6 ${p.w + 12} ${p.h + 12}`} aria-hidden className={cn("block w-full", className)}>
      <g dangerouslySetInnerHTML={{ __html: p.svg }} />
    </svg>
  );
}
