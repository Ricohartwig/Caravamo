import { revalidatePath } from "next/cache";
import { z } from "zod";
import { mediaUrl } from "@/lib/data/mappers";
import { isDemo } from "@/lib/env";
import { deleteObjects, objectExists, videoBelongsTo } from "@/lib/storage";
import { adminClient, getUser } from "@/lib/supabase/server";

const Body = z.union([
  z.object({ listingId: z.uuid(), key: z.string().max(200), thumbKey: z.string().max(200) }),
  z.object({ listingId: z.uuid(), videoId: z.uuid() }),
  z.object({ dealer: z.enum(["logo", "cover"]), key: z.string().max(200), thumbKey: z.string().max(200) }),
]);
const fileName = /^[0-9a-f-]{36}-[gk]\.(webp|jpg)$/;

/** Trägt eine hochgeladene Datei ein, nachdem Besitz, Pfad und Existenz geprüft sind. */
export async function POST(request: Request) {
  if (isDemo) return Response.json({ error: "Im Demo-Modus nicht verfügbar." }, { status: 503 });
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Ungültige Anfrage." }, { status: 400 });
  const { supabase, user } = await getUser();
  if (!user) return Response.json({ error: "Bitte melde dich erneut an." }, { status: 401 });
  const db = adminClient();
  const d = body.data;
  const validKeys = async (prefix: string, keys: string[]) =>
    keys.every((k) => k.startsWith(`${prefix}/`) && fileName.test(k.slice(prefix.length + 1))) && (await Promise.all(keys.map(objectExists))).every(Boolean);

  if ("dealer" in d) {
    const { data: dealer } = await supabase.from("dealers").select("id, slug, logo_url, cover_url").eq("owner_id", user.id).maybeSingle();
    if (!dealer || !(await validKeys(`haendler/${dealer.id}/${d.dealer}`, [d.key, d.thumbKey]))) return Response.json({ error: "Der Upload wurde nicht gefunden." }, { status: 400 });
    const column = d.dealer === "logo" ? "logo_url" : "cover_url";
    const url = mediaUrl(d.dealer === "logo" ? d.thumbKey : d.key);
    const { error } = await db.from("dealers").update({ [column]: url }).eq("id", dealer.id);
    if (error) return Response.json({ error: "Das Bild konnte nicht gespeichert werden." }, { status: 500 });
    revalidatePath(`/haendler/${dealer.slug}`);
    return Response.json({ url });
  }

  const { data: listing } = await supabase.from("listings").select("id, slug, media:listing_media(position)").eq("id", d.listingId).eq("owner_id", user.id).maybeSingle();
  if (!listing) return Response.json({ error: "Inserat nicht gefunden." }, { status: 404 });
  const position = Math.max(-1, ...listing.media.map((m: { position: number }) => m.position)) + 1;
  const isVideo = "videoId" in d;
  if (isVideo ? !(await videoBelongsTo(d.videoId, listing.id)) : !(await validKeys(`inserate/${listing.id}`, [d.key, d.thumbKey]))) return Response.json({ error: "Der Upload wurde nicht gefunden." }, { status: 400 });
  const { data: row, error } = await db.from("listing_media").insert(
    isVideo ? { listing_id: listing.id, kind: "video", video_id: d.videoId, position } : { listing_id: listing.id, kind: "image", object_key: d.key, thumb_key: d.thumbKey, position },
  ).select("id").single();
  if (error) {
    if (!isVideo) await deleteObjects([d.key, d.thumbKey]);
    const limit = error.message.includes("limit") || error.message.includes("not_allowed");
    return Response.json({ error: limit ? "Das Kontingent für dieses Inserat ist ausgeschöpft." : "Die Datei konnte nicht gespeichert werden." }, { status: limit ? 409 : 500 });
  }
  if (listing.slug) revalidatePath(`/fahrzeug/${listing.slug}`);
  return Response.json({ media: isVideo ? { id: row.id, kind: "video", url: "", thumb: "", videoId: d.videoId } : { id: row.id, kind: "image", url: mediaUrl(d.key), thumb: mediaUrl(d.thumbKey) } });
}
