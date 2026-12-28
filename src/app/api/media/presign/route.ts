import { randomUUID } from "node:crypto";
import { z } from "zod";
import { isDemo } from "@/lib/env";
import { presignPut, storageReady } from "@/lib/storage";
import { getUser } from "@/lib/supabase/server";

const MB = 1024 * 1024;
const Body = z.object({
  target: z.union([z.object({ listingId: z.uuid() }), z.object({ dealer: z.enum(["logo", "cover"]) })]),
  type: z.enum(["image/webp", "image/jpeg"]),
  large: z.number().int().min(100).max(3 * MB),
  thumb: z.number().int().min(100).max(1 * MB),
});

/** Prüft Besitz und Kontingent und gibt zwei befristete Upload-Adressen zurück (großes Bild und Vorschau). */
export async function POST(request: Request) {
  if (isDemo || !storageReady) return Response.json({ error: "Der Bildspeicher ist noch nicht verbunden." }, { status: 503 });
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Dieses Bild kann nicht verarbeitet werden." }, { status: 400 });
  const { supabase, user } = await getUser();
  if (!user) return Response.json({ error: "Bitte melde dich erneut an." }, { status: 401 });
  const { target, type, large, thumb } = body.data;

  let prefix: string;
  if ("listingId" in target) {
    const { data } = await supabase.from("listings").select("id, max_images, media:listing_media(id, kind)").eq("id", target.listingId).eq("owner_id", user.id).maybeSingle();
    if (!data) return Response.json({ error: "Inserat nicht gefunden." }, { status: 404 });
    if (data.media.filter((m: { kind: string }) => m.kind === "image").length >= data.max_images) return Response.json({ error: `Mehr als ${data.max_images} Bilder sind bei diesem Inserat nicht möglich.` }, { status: 409 });
    prefix = `inserate/${data.id}`;
  } else {
    const { data } = await supabase.from("dealers").select("id").eq("owner_id", user.id).maybeSingle();
    if (!data) return Response.json({ error: "Händlerprofil nicht gefunden." }, { status: 404 });
    prefix = `haendler/${data.id}/${target.dealer}`;
  }
  const id = randomUUID();
  const ext = type === "image/webp" ? "webp" : "jpg";
  const key = `${prefix}/${id}-g.${ext}`, thumbKey = `${prefix}/${id}-k.${ext}`;
  const [largeUrl, thumbUrl] = await Promise.all([presignPut(key, type, large), presignPut(thumbKey, type, thumb)]);
  return Response.json({ key, thumbKey, largeUrl, thumbUrl });
}
