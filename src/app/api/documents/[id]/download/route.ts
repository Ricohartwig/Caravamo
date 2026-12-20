import { requireAuthenticatedUser } from "@/lib/auth";
import { assertUuid, HttpError, jsonError } from "@/lib/http";
import {
  requireConversationAccess,
  requireEinvoiceAccess,
  requireOrganizationDocumentAccess,
  requireVehicleDocumentAccess,
} from "@/lib/media-access";
import { createPrivateDownloadUrl } from "@/lib/r2";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const { supabase, userId } = await requireAuthenticatedUser();
    const { id } = await context.params;
    assertUuid(id, "id");

    const url = new URL(request.url);
    const kind = url.searchParams.get("kind") ?? "vehicle";
    const part = url.searchParams.get("part") ?? "pdf";
    const redirect = url.searchParams.get("redirect") === "1";

    let key: string | null = null;
    let fileName = "dokument.pdf";

    if (kind === "vehicle") {
      const { data, error } = await supabase
        .from("vehicle_documents")
        .select("id, vehicle_id, r2_private_key, label, doc_type")
        .eq("id", id)
        .maybeSingle();
      if (error) {
        throw new HttpError(500, "Dokument konnte nicht geladen werden.");
      }
      if (!data) {
        throw new HttpError(404, "Dokument nicht gefunden.");
      }
      await requireVehicleDocumentAccess(supabase, data.vehicle_id, "read");
      key = data.r2_private_key;
      fileName = `${data.doc_type}.pdf`;
    } else if (kind === "organization") {
      const { data, error } = await supabase
        .from("organization_documents")
        .select("id, organization_id, r2_private_key, doc_type")
        .eq("id", id)
        .maybeSingle();
      if (error) {
        throw new HttpError(500, "KYBC-Dokument konnte nicht geladen werden.");
      }
      if (!data) {
        throw new HttpError(404, "Dokument nicht gefunden.");
      }
      await requireOrganizationDocumentAccess(
        supabase,
        data.organization_id,
        "read",
      );
      key = data.r2_private_key;
      fileName = `${data.doc_type}.pdf`;
    } else if (kind === "einvoice") {
      const { data, error } = await supabase
        .from("e_invoices")
        .select(
          "id, organization_id, xml_r2_private_key, pdf_r2_private_key, format",
        )
        .eq("id", id)
        .maybeSingle();
      if (error) {
        throw new HttpError(500, "E-Rechnung konnte nicht geladen werden.");
      }
      if (!data) {
        throw new HttpError(404, "E-Rechnung nicht gefunden.");
      }
      await requireEinvoiceAccess(supabase, data.organization_id);
      key = part === "xml" ? data.xml_r2_private_key : data.pdf_r2_private_key;
      fileName = part === "xml" ? `${data.format}.xml` : `${data.format}.pdf`;
    } else if (kind === "message") {
      const { data, error } = await supabase
        .from("messages")
        .select("id, conversation_id, r2_attachment_key")
        .eq("id", id)
        .maybeSingle();
      if (error) {
        throw new HttpError(500, "Nachricht konnte nicht geladen werden.");
      }
      if (!data?.r2_attachment_key) {
        throw new HttpError(404, "Anhang nicht gefunden.");
      }
      await requireConversationAccess(supabase, data.conversation_id, userId);
      key = data.r2_attachment_key;
      fileName = "anhang.pdf";
    } else {
      throw new HttpError(
        400,
        "kind muss vehicle, organization, einvoice oder message sein.",
      );
    }

    if (!key) {
      throw new HttpError(
        404,
        "Für dieses Dokument ist keine Datei hinterlegt.",
      );
    }

    const signedUrl = await createPrivateDownloadUrl({ key, fileName });
    if (redirect) {
      return Response.redirect(signedUrl, 302);
    }

    return Response.json({
      url: signedUrl,
      expiresInSeconds: 300,
    });
  } catch (error) {
    return jsonError(error);
  }
}
