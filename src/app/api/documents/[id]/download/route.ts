import { NextResponse } from "next/server";
import {
  requireAuthenticatedUser,
  requireConversationAccess,
  requireEInvoiceAccess,
  requireOrganizationDocumentAccess,
  requireVehicleDocumentAccess,
  AuthError,
} from "@/lib/auth";
import { handleRouteError } from "@/lib/http";
import { createPrivateDownloadUrl } from "@/lib/r2";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const url = new URL(request.url);
    const kind = url.searchParams.get("kind") ?? "vehicle";
    const file = url.searchParams.get("file") ?? "pdf";
    const asJson = url.searchParams.get("format") === "json";
    const { supabase, actor } = await requireAuthenticatedUser();

    let key: string | null = null;

    if (kind === "vehicle") {
      const { data, error } = await supabase
        .from("vehicle_documents")
        .select("id, vehicle_id, r2_private_key")
        .eq("id", id)
        .maybeSingle();
      if (error || !data) {
        throw new AuthError("Dokument nicht gefunden.", 404);
      }
      await requireVehicleDocumentAccess(
        supabase,
        actor,
        data.vehicle_id,
        "read",
      );
      key = data.r2_private_key;
    } else if (kind === "organization") {
      const { data, error } = await supabase
        .from("organization_documents")
        .select("id, organization_id, r2_private_key")
        .eq("id", id)
        .maybeSingle();
      if (error || !data) {
        throw new AuthError("Dokument nicht gefunden.", 404);
      }
      await requireOrganizationDocumentAccess(
        supabase,
        actor,
        data.organization_id,
        "read",
      );
      key = data.r2_private_key;
    } else if (kind === "chat") {
      const { data, error } = await supabase
        .from("messages")
        .select("id, conversation_id, r2_attachment_key")
        .eq("id", id)
        .maybeSingle();
      if (error || !data?.r2_attachment_key) {
        throw new AuthError("Anhang nicht gefunden.", 404);
      }
      await requireConversationAccess(supabase, actor, data.conversation_id);
      key = data.r2_attachment_key;
    } else if (kind === "einvoice") {
      const invoice = await requireEInvoiceAccess(supabase, actor, id);
      key = file === "xml" ? invoice.xmlKey : invoice.pdfKey;
      if (!key) {
        throw new AuthError("Für diese E-Rechnung liegt keine Datei vor.", 404);
      }
    } else {
      throw new AuthError("Unbekannter Dokumenttyp.", 400);
    }

    const signedUrl = await createPrivateDownloadUrl(key, 300);
    if (asJson) {
      return NextResponse.json({ url: signedUrl, expiresIn: 300 });
    }
    return NextResponse.redirect(signedUrl, 302);
  } catch (error) {
    return handleRouteError(error);
  }
}
