import type { SupabaseClient } from "@supabase/supabase-js";
import { HttpError } from "@/lib/http";
import { isOrgMember, isPlatformRole } from "@/lib/auth";
import { MEDIA_WRITE_ROLES } from "@/lib/media-constants";
import type { Database } from "@/types/database";

type Client = SupabaseClient<Database>;

export async function requireVehicleMediaWriteAccess(
  supabase: Client,
  vehicleId: string,
): Promise<{ organizationId: string | null }> {
  const { data: vehicle, error } = await supabase
    .from("vehicles")
    .select("id, organization_id")
    .eq("id", vehicleId)
    .maybeSingle();

  if (error) {
    throw new HttpError(500, "Fahrzeug konnte nicht geladen werden.");
  }
  if (!vehicle) {
    throw new HttpError(404, "Fahrzeug nicht gefunden.");
  }

  const isAdmin = await isPlatformRole(supabase, ["super_admin"]);
  if (isAdmin) {
    return { organizationId: vehicle.organization_id };
  }

  if (
    vehicle.organization_id &&
    (await isOrgMember(supabase, vehicle.organization_id, [
      ...MEDIA_WRITE_ROLES,
    ]))
  ) {
    return { organizationId: vehicle.organization_id };
  }

  throw new HttpError(
    403,
    "Keine Berechtigung, Medien für dieses Fahrzeug zu ändern.",
  );
}

export async function requireVehicleDocumentAccess(
  supabase: Client,
  vehicleId: string,
  mode: "read" | "write",
): Promise<void> {
  const { data: vehicle, error } = await supabase
    .from("vehicles")
    .select("id, organization_id")
    .eq("id", vehicleId)
    .maybeSingle();

  if (error) {
    throw new HttpError(500, "Fahrzeug konnte nicht geladen werden.");
  }
  if (!vehicle?.organization_id) {
    throw new HttpError(404, "Fahrzeug nicht gefunden.");
  }

  if (mode === "write") {
    const allowed =
      (await isOrgMember(supabase, vehicle.organization_id, [
        "owner",
        "location_manager",
        "inventory",
      ])) || (await isPlatformRole(supabase, ["super_admin"]));
    if (!allowed) {
      throw new HttpError(403, "Keine Berechtigung für Fahrzeugdokumente.");
    }
    return;
  }

  const allowed =
    (await isOrgMember(supabase, vehicle.organization_id, [
      "owner",
      "location_manager",
      "inventory",
      "accounting",
    ])) || (await isPlatformRole(supabase, ["super_admin", "moderator"]));
  if (!allowed) {
    throw new HttpError(403, "Keine Berechtigung für Fahrzeugdokumente.");
  }
}

export async function requireOrganizationDocumentAccess(
  supabase: Client,
  organizationId: string,
  mode: "read" | "write",
): Promise<void> {
  if (mode === "write") {
    const allowed =
      (await isOrgMember(supabase, organizationId, ["owner"])) ||
      (await isPlatformRole(supabase, ["super_admin"]));
    if (!allowed) {
      throw new HttpError(403, "Keine Berechtigung für KYBC-Dokumente.");
    }
    return;
  }

  const allowed =
    (await isOrgMember(supabase, organizationId, ["owner"])) ||
    (await isPlatformRole(supabase, ["super_admin", "moderator"]));
  if (!allowed) {
    throw new HttpError(403, "Keine Berechtigung für KYBC-Dokumente.");
  }
}

export async function requireEinvoiceAccess(
  supabase: Client,
  organizationId: string,
): Promise<void> {
  const allowed =
    (await isOrgMember(supabase, organizationId, ["owner", "accounting"])) ||
    (await isPlatformRole(supabase, ["super_admin", "finance"]));
  if (!allowed) {
    throw new HttpError(403, "Keine Berechtigung für E-Rechnungen.");
  }
}

export async function requireConversationAccess(
  supabase: Client,
  conversationId: string,
  userId: string,
): Promise<void> {
  const { data: conversation, error } = await supabase
    .from("conversations")
    .select("id, buyer_user_id, organization_id")
    .eq("id", conversationId)
    .maybeSingle();

  if (error) {
    throw new HttpError(500, "Unterhaltung konnte nicht geladen werden.");
  }
  if (!conversation) {
    throw new HttpError(404, "Unterhaltung nicht gefunden.");
  }

  if (conversation.buyer_user_id === userId) {
    return;
  }

  const allowed =
    (await isOrgMember(supabase, conversation.organization_id, [
      "owner",
      "location_manager",
      "sales",
    ])) || (await isPlatformRole(supabase, ["super_admin", "support"]));

  if (!allowed) {
    throw new HttpError(403, "Keine Berechtigung für diesen Chat-Anhang.");
  }
}
