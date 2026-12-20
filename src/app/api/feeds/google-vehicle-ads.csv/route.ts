import { loadCanonicalListings } from "@/lib/listing/canonical";
import { renderGvaCsv } from "@/lib/listing/feed";

export async function GET() {
  const listings = await loadCanonicalListings();
  return new Response(renderGvaCsv(listings), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
