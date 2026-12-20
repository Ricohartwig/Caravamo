import { randomUUID } from "node:crypto";
import { requireAuthenticatedUser } from "@/lib/auth";
import { assertUuid, HttpError, jsonError } from "@/lib/http";
import {
  MAX_DOCUMENT_UPLOAD_BYTES,
  ORGANIZATION_DOCUMENT_TYPES,
  VEHICLE_DOCUMENT_TYPES,
} from "@/lib/media-constants";
import {
  requireConversationAccess,
  requireOrganizationDocumentAccess,
  requireVehicleDocumentAccess,
} from "@/lib/media-access";
import { detectMagicBytes, isAllowedImage, isPdf } from "@/lib/media-validate";
import { deletePrivateObject, putPrivateObject } from "@/lib/r2";

function isVehicleDocType(
  value: string,
): value is (typeof VEHICLE_DOCUMENT_TYPES)[number] {
  return (VEHICLE_DOCUMENT_TYPES as readonly string[]).includes(value);
}

function isOrganizationDocType(
  value: string,
): value is (typeof ORGANIZATION_DOCUMENT_TYPES)[number] {
  return (ORGANIZATION_DOCUMENT_TYPES as readonly string[]).includes(value);
}

export async function POST(request: Request) {
  try {
    const { supabase, userId } = await requireAuthenticatedUser();
    const form = await request.formData();
    const file = form.get("file");
    const scope = String(form.get("scope") ?? "vehicle");
    const docType = String(form.get("docType") ?? "");
    const label = String(form.get("label") ?? "").trim();
    const validUntil = String(form.get("validUntil") ?? "").trim();

    if (!(file instanceof File)) {
      throw new HttpError(400, "Datei fehlt.");
    }
    if (file.size > MAX_DOCUMENT_UPLOAD_BYTES) {
      throw new HttpError(413, "Das Dokument darf höchstens 20 MB groß sein.");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detected = detectMagicBytes(buffer);
    const chatImage = scope === "chat" && isAllowedImage(detected);
    if (!isPdf(detected) && !chatImage) {
      throw new HttpError(
        415,
        scope === "chat"
          ? "Im Chat sind PDF, JPEG, PNG und WebP erlaubt."
          : "Nur PDF-Dateien sind im Dokumenten-Tresor erlaubt.",
      );
    }

    if (scope === "vehicle") {
      const vehicleId = String(form.get("vehicleId") ?? "");
      assertUuid(vehicleId, "vehicleId");
      if (!isVehicleDocType(docType)) {
        throw new HttpError(400, "docType ist ungültig.");
      }
      await requireVehicleDocumentAccess(supabase, vehicleId, "write");

      const documentId = randomUUID();
      const key = `vehicles/${vehicleId}/documents/${documentId}.pdf`;
      await putPrivateObject({
        key,
        body: buffer,
        contentType: "application/pdf",
      });

      const { data, error } = await supabase
        .from("vehicle_documents")
        .insert({
          id: documentId,
          vehicle_id: vehicleId,
          doc_type: docType,
          r2_private_key: key,
          label: label || file.name,
          valid_until: validUntil || null,
        })
        .select("id, vehicle_id, doc_type, label, valid_until, created_at")
        .single();

      if (error || !data) {
        await deletePrivateObject(key).catch(() => undefined);
        throw new HttpError(500, "Dokument konnte nicht gespeichert werden.");
      }

      return Response.json({ document: data, scope });
    }

    if (scope === "organization") {
      const organizationId = String(form.get("organizationId") ?? "");
      assertUuid(organizationId, "organizationId");
      if (!isOrganizationDocType(docType)) {
        throw new HttpError(400, "docType ist ungültig.");
      }
      await requireOrganizationDocumentAccess(
        supabase,
        organizationId,
        "write",
      );

      const documentId = randomUUID();
      const key = `organizations/${organizationId}/kybc/${documentId}.pdf`;
      await putPrivateObject({
        key,
        body: buffer,
        contentType: "application/pdf",
      });

      const { data, error } = await supabase
        .from("organization_documents")
        .insert({
          id: documentId,
          organization_id: organizationId,
          doc_type: docType,
          r2_private_key: key,
          label: label || file.name,
        })
        .select("id, organization_id, doc_type, label, created_at")
        .single();

      if (error || !data) {
        await deletePrivateObject(key).catch(() => undefined);
        throw new HttpError(
          500,
          "KYBC-Dokument konnte nicht gespeichert werden.",
        );
      }

      return Response.json({ document: data, scope });
    }

    if (scope === "chat") {
      const conversationId = String(form.get("conversationId") ?? "");
      assertUuid(conversationId, "conversationId");
      await requireConversationAccess(supabase, conversationId, userId);

      const attachmentId = randomUUID();
      const extension = chatImage
        ? detected.type === "png"
          ? "png"
          : detected.type === "webp"
            ? "webp"
            : "jpg"
        : "pdf";
      const key = `chat/${conversationId}/${attachmentId}.${extension}`;
      await putPrivateObject({
        key,
        body: buffer,
        contentType: chatImage ? detected.mime : "application/pdf",
      });

      const { data, error } = await supabase
        .from("messages")
        .insert({
          conversation_id: conversationId,
          sender_user_id: userId,
          body: label || file.name,
          r2_attachment_key: key,
        })
        .select("id, conversation_id, r2_attachment_key, created_at")
        .single();

      if (error || !data) {
        await deletePrivateObject(key).catch(() => undefined);
        throw new HttpError(
          500,
          "Chat-Anhang konnte nicht gespeichert werden.",
        );
      }

      return Response.json({ document: data, scope });
    }

    throw new HttpError(
      400,
      "scope muss vehicle, organization oder chat sein.",
    );
  } catch (error) {
    return jsonError(error);
  }
}
