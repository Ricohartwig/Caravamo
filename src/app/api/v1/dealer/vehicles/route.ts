import { requireDealerApiKey } from "@/lib/dealer/api-auth";

export async function GET(request: Request) {
  const auth = await requireDealerApiKey(request);
  if (!auth) return Response.json({ error: "API-Schlüssel ungültig." }, { status: 401 });
  const { data } = await auth.supabase
    .from("vehicles")
    .select("id, slug, title, status, category, price_cents, dms_external_id, updated_at")
    .eq("organization_id", auth.organizationId)
    .order("updated_at", { ascending: false });
  return Response.json({ vehicles: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireDealerApiKey(request);
  if (!auth) return Response.json({ error: "API-Schlüssel ungültig." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as {
    externalId?: string;
    category?: string;
    title?: string;
    make?: string;
    model?: string;
    priceCents?: number;
  } | null;
  if (!body?.externalId || (body.category !== "motorhome" && body.category !== "caravan") || !body.title) {
    return Response.json({ error: "externalId, category und title sind Pflicht." }, { status: 400 });
  }
  const category: "motorhome" | "caravan" = body.category;
  const { data: existing } = await auth.supabase
    .from("vehicles")
    .select("id")
    .eq("organization_id", auth.organizationId)
    .eq("dms_external_id", body.externalId)
    .maybeSingle();
  const payload = {
    organization_id: auth.organizationId,
    category,
    title: body.title,
    make: body.make ?? null,
    model: body.model ?? null,
    price_cents: body.priceCents ?? null,
    dms_external_id: body.externalId,
    offer_type: "buy" as const,
    status: "draft" as const,
    registration_class: category === "caravan" ? "SE" as const : "M1_SA" as const,
  };
  if (existing?.id) {
    await auth.supabase.from("vehicles").update(payload).eq("id", existing.id);
    return Response.json({ id: existing.id, updated: true });
  }
  const { data } = await auth.supabase
    .from("vehicles")
    .insert({ ...payload, slug: `${body.externalId}-${Date.now()}`.toLowerCase().replace(/[^a-z0-9]+/g, "-") })
    .select("id")
    .single();
  return Response.json({ id: data?.id, created: true }, { status: 201 });
}
