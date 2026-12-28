import { getListingsByIds } from "@/lib/data/market";

/** Aktive Inserate zur lokalen Merkliste. */
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "").split(",").filter((id) => /^(demo-\d+|[0-9a-f-]{36})$/.test(id)).slice(0, 60);
  return Response.json({ items: await getListingsByIds(ids) });
}
