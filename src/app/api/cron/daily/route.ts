import { isDemo } from "@/lib/env";
import { sendMail } from "@/lib/email";
import { day } from "@/lib/format";
import { revalidateMarket } from "@/lib/revalidate";
import { adminClient } from "@/lib/supabase/server";

/** Läuft täglich über Vercel Cron: abgelaufene Inserate, Erinnerungen, Wechselkurs, alte Daten. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Nicht erlaubt", { status: 401 });
  if (isDemo) return Response.json({ demo: true });
  const db = adminClient();
  const result: Record<string, unknown> = {};

  result.expired = (await db.rpc("expire_listings")).data;

  // Erinnerung drei Tage vor Ablauf. Das Fenster von genau einem Tag sorgt für eine einzige Mail.
  const from = new Date(Date.now() + 3 * 86_400_000), to = new Date(from.getTime() + 86_400_000);
  const { data: ending } = await db.from("listings").select("id, owner_id, make, model, expires_at").eq("status", "active").gte("expires_at", from.toISOString()).lt("expires_at", to.toISOString()).limit(500);
  for (const l of ending ?? []) {
    const email = (await db.auth.admin.getUserById(l.owner_id)).data.user?.email;
    if (email) await sendMail({ to: email, key: `ablauf/${l.id}/${l.expires_at}`, subject: `Dein Inserat läuft am ${day(l.expires_at)} ab`, heading: `${l.make} ${l.model} ist noch bis ${day(l.expires_at)} online`, paragraphs: ["Noch nicht verkauft? Verlängere das Inserat um 30 Tage. Ist das Fahrzeug weg, musst du nichts tun."], button: { label: "Inserat verwalten", path: "/konto" } });
  }
  result.reminders = ending?.length ?? 0;

  // Referenzkurs der EZB, angegeben als CHF je Euro
  try {
    const xml = await (await fetch("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml", { cache: "no-store" })).text();
    const chf = Number(xml.match(/currency='CHF' rate='([\d.]+)'/)?.[1]);
    if (chf > 0.5 && chf < 2) { await db.rpc("set_chf_rate", { p_eur_per_chf: (1 / chf).toFixed(6) }); result.chf = chf; }
  } catch (e) { console.error("Wechselkurs nicht aktualisiert", e); }

  // Datensparsamkeit: Hashes nach 7 Tagen entfernen, Stripe-Ereignisse nach 60 Tagen
  const week = new Date(Date.now() - 7 * 86_400_000).toISOString();
  await db.from("inquiries").update({ sender_hash: null }).lt("created_at", week).not("sender_hash", "is", null);
  await db.from("reports").update({ sender_hash: null }).lt("created_at", week).not("sender_hash", "is", null);
  await db.from("stripe_events").delete().lt("processed_at", new Date(Date.now() - 60 * 86_400_000).toISOString());
  revalidateMarket();
  return Response.json(result);
}
