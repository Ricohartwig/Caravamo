import { revalidatePath, revalidateTag } from "next/cache";

export function vehicleCacheTag(slug: string) {
  return `vehicle:${slug}`;
}

export function revalidateVehicle(slug: string) {
  revalidatePath(`/fahrzeug/${slug}`);
  revalidateTag(vehicleCacheTag(slug), "max");
}
