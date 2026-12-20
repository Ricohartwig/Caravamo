import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  requireAuthenticatedUser,
  requireConversationAccess,
  requireOrganizationDocumentAccess,
  requireVehicleDocumentAccess,
  AuthError,
} from "@/lib/auth";
import { handleRouteError, readUploadFile } from "@/lib/http";
import { detectMimeFromBytes } from "@/lib/magic-bytes";
import {
  chatAttachmentObjectKey,
  organizationDocumentObjectKey,
  vehicleDocumentObjectKey,
} from "@/lib/media-keys";
import { MAX_DOCUMENT_BYTES } from "@/lib/media-processor";
import { deletePrivateObject, putPrivateObject } from "@/lib/r2";

const VEHICLE_DOC_TYPES = [
  "g607",
  "damp_test",
  "coc",
  "weight_ticket",
] as const;
const ORG_DOC_TYPES = ["kybc_hr", "kybc_gewerbe", "kybc_ubo"] as const;

export async function POST(request: Request) {
  let storedKey: string | null = null;

  try {
    const { supabase, actor } = await requireAuthenticatedUser();
    const formData = await request.formData();
    const kind = String(formData.get("kind") ?? "");
    const { bytes, buffer } = await readUploadFile(formData);

    if (buffer.byteLength > MAX_DOCUMENT_BYTES) {
      throw new AuthError("Dokument überschreitet 20 MB.", 413);
    }

    const mime = detectMimeFromBytes(bytes);
    if (mime !== "application/pdf") {
      throw new AuthError(
        "Nur PDF-Dateien mit gültiger Signatur sind im Tresor erlaubt.",
        415,
      );
    }

    const documentId = randomUUID();
    const label = String(formData.get("label") ?? "").trim() || null;
    const validUntil = String(formData.get("validUntil") ?? "").trim() || null;

    if (kind === "vehicle") {
      const vehicleId = String(formData.get("vehicleId") ?? "");
      const docType = String(formData.get("docType") ?? "");
      if (
        !vehicleId ||
        !VEHICLE_DOC_TYPES.includes(
          docType as (typeof VEHICLE_DOC_TYPES)[number],
        )
      ) {
        throw new AuthError("Fahrzeug oder Dokumenttyp ungültig.", 400);
      }
      await requireVehicleDocumentAccess(supabase, actor, vehicleId, "write");
      storedKey = vehicleDocumentObjectKey(vehicleId, documentId, "pdf");
      await putPrivateObject(storedKey, buffer, "application/pdf");
      const { data, error } = await supabase
        .from("vehicle_documents")
        .insert({
          id: documentId,
          vehicle_id: vehicleId,
          doc_type: docType,
          r2_private_key: storedKey,
          label,
          valid_until: validUntil,
        })
        .select("id, doc_type, label, valid_until, created_at")
        .single();
      if (error || !data) {
        await deletePrivateObject(storedKey);
        throw new AuthError(
          error?.message ?? "Dokument konnte nicht gespeichert werden.",
          400,
        );
      }
      return NextResponse.json({ document: data, kind });
    }

    if (kind === "organization") {
      const organizationId = String(formData.get("organizationId") ?? "");
      const docType = String(formData.get("docType") ?? "");
      if (
        !organizationId ||
        !ORG_DOC_TYPES.includes(docType as (typeof ORG_DOC_TYPES)[number])
      ) {
        throw new AuthError("Händler oder KYBC-Typ ungültig.", 400);
      }
      await requireOrganizationDocumentAccess(
        supabase,
        actor,
        organizationId,
        "write",
      );
      storedKey = organizationDocumentObjectKey(
        organizationId,
        documentId,
        "pdf",
      );
      await putPrivateObject(storedKey, buffer, "application/pdf");
      const { data, error } = await supabase
        .from("organization_documents")
        .insert({
          id: documentId,
          organization_id: organizationId,
          doc_type: docType,
          r2_private_key: storedKey,
          label,
          valid_until: validUntil,
        })
        .select("id, doc_type, label, valid_until, created_at")
        .single();
      if (error || !data) {
        await deletePrivateObject(storedKey);
        throw new AuthError(
          error?.message ?? "KYBC-Dokument konnte nicht gespeichert werden.",
          400,
        );
      }
      return NextResponse.json({ document: data, kind });
    }

    if (kind === "chat") {
      const conversationId = String(formData.get("conversationId") ?? "");
      if (!conversationId) {
        throw new AuthError("conversationId fehlt.", 400);
      }
      await requireConversationAccess(supabase, actor, conversationId);
      storedKey = chatAttachmentObjectKey(conversationId, documentId, "pdf");
      await putPrivateObject(storedKey, buffer, "application/pdf");
      const { data, error } = await supabase
        .from("messages")
        .insert({
          id: documentId,
          conversation_id: conversationId,
          sender_user_id: actor.userId,
          body: label,
          r2_attachment_key: storedKey,
        })
        .select("id, conversation_id, created_at")
        .single();
      if (error || !data) {
        await deletePrivateObject(storedKey);
        throw new AuthError(
          error?.message ?? "Chat-Anhang konnte nicht gespeichert werden.",
          400,
        );
      }
      return NextResponse.json({ document: data, kind });
    }

    throw new AuthError("kind muss vehicle, organization oder chat sein.", 400);
  } catch (error) {
    if (storedKey) {
      try {
        await deletePrivateObject(storedKey);
      } catch {
        // Best-Effort
      }
    }
    return handleRouteError(error);
  }
}
