import { requireDealerSession } from "@/lib/dealer/session";
import { createPrivateDownloadUrl } from "@/lib/r2";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await requireDealerSession(["owner", "accounting"]);
  if (!session.organization) return new Response("Keine Organisation", { status: 403 });
  const { id } = await context.params;
  const kind = new URL(request.url).searchParams.get("kind") === "pdf" ? "pdf" : "xml";
  const { data } = await session.supabase
    .from("e_invoices")
    .select("xml_r2_private_key, pdf_r2_private_key")
    .eq("id", id)
    .eq("organization_id", session.organization.id)
    .maybeSingle();
  const key = kind === "pdf" ? data?.pdf_r2_private_key : data?.xml_r2_private_key;
  if (!key) return new Response("Datei fehlt", { status: 404 });
  try {
    const url = await createPrivateDownloadUrl({ key, fileName: kind === "pdf" ? "e-rechnung.pdf" : "e-rechnung.xml" });
    return Response.redirect(url);
  } catch {
    return new Response("Privater Download ist nicht konfiguriert.", { status: 503 });
  }
}
