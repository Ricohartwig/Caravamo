import { z } from "zod";
import { isDemo } from "@/lib/env";
import { createVideo, videoReady } from "@/lib/storage";
import { getUser } from "@/lib/supabase/server";

/** Legt ein leeres Video bei Bunny an und gibt die Signatur für den Direkt-Upload zurück. */
export async function POST(request: Request) {
  if (isDemo || !videoReady) return Response.json({ error: "Der Videospeicher ist noch nicht verbunden." }, { status: 503 });
  const body = z.object({ listingId: z.uuid() }).safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Ungültige Anfrage." }, { status: 400 });
  const { supabase, user } = await getUser();
  if (!user) return Response.json({ error: "Bitte melde dich erneut an." }, { status: 401 });
  const { data } = await supabase.from("listings").select("id, allows_video, media:listing_media(kind)").eq("id", body.data.listingId).eq("owner_id", user.id).maybeSingle();
  if (!data) return Response.json({ error: "Inserat nicht gefunden." }, { status: 404 });
  if (!data.allows_video) return Response.json({ error: "Für ein Video brauchst du das Extra „Mehr Bilder und Video“." }, { status: 403 });
  if (data.media.some((m: { kind: string }) => m.kind === "video")) return Response.json({ error: "Pro Inserat ist ein Video möglich. Lösch erst das vorhandene." }, { status: 409 });
  try { return Response.json(await createVideo(data.id)); }
  catch (e) { console.error(e); return Response.json({ error: "Der Videodienst antwortet gerade nicht. Bitte versuch es später noch einmal." }, { status: 502 }); }
}
