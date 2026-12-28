import "server-only";
import { revalidatePath } from "next/cache";

/** Nach jeder Änderung am Bestand: alle zwischengespeicherten Seiten, auf denen Fahrzeuge stehen. */
export function revalidateMarket(slug?: string | null) {
  if (slug) revalidatePath(`/fahrzeug/${slug}`);
  for (const path of ["/", "/wohnmobile", "/wohnwagen", "/haendler", "/marken"]) revalidatePath(path);
  revalidatePath("/wohnmobile/[thema]", "page");
  revalidatePath("/marken/[marke]", "page");
}
