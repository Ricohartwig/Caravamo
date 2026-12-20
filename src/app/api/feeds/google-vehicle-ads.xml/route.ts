import { loadCanonicalListings } from "@/lib/listing/canonical";
import { renderGvaXml } from "@/lib/listing/feed";

export async function GET() {
  const listings = await loadCanonicalListings();
  return new Response(renderGvaXml(listings), {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
