import { demoImageIds, demoImageSpec } from "@/data/demo";
import { exteriorSvg, floorplanSvg } from "@/lib/drawings/scene";
import { isDemo } from "@/lib/env";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => (isDemo ? demoImageIds() : ["demo-1"]).flatMap((id) => ["aussen", "grundriss", "detail"].map((ansicht) => ({ id, ansicht })));

/** Gezeichnete Bilder für Beispielinserate. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string; ansicht: string }> }) {
  const { id, ansicht } = await params;
  const spec = demoImageSpec(id);
  if (!spec) return new Response("Nicht gefunden", { status: 404 });
  const svg =
    ansicht === "grundriss" ? floorplanSvg(spec.cat, spec.bed, spec.dims[0], spec.dims[1])
    : exteriorSvg(spec.cat, spec.paint, spec.scene, ansicht === "detail" ? 1.55 : 1);
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" } });
}
