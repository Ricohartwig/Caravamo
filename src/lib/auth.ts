import { createUserSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type OrgRole = Database["public"]["Enums"]["org_role"];
export type PlatformRole = Database["public"]["Enums"]["platform_role"];

export type AuthenticatedActor = {
  userId: string;
  platformRole: PlatformRole | null;
};

const MEDIA_WRITE_ROLES: OrgRole[] = ["owner", "location_manager", "inventory"];

export async function requireAuthenticatedUser(): Promise<{
  supabase: Awaited<ReturnType<typeof createUserSupabaseClient>>;
  actor: AuthenticatedActor;
}> {
  const supabase = await createUserSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new AuthError("Anmeldung erforderlich.", 401);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("platform_role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    supabase,
    actor: {
      userId: user.id,
      platformRole: profile?.platform_role ?? null,
    },
  };
}

export function isPlatformAdmin(role: PlatformRole | null): boolean {
  return role === "super_admin" || role === "moderator";
}

const DOCUMENT_WRITE_ROLES: OrgRole[] = [
  "owner",
  "location_manager",
  "inventory",
];

export async function requireVehicleMediaAccess(
  supabase: Awaited<ReturnType<typeof createUserSupabaseClient>>,
  actor: AuthenticatedActor,
  vehicleId: string,
): Promise<{ organizationId: string | null }> {
  const { data: vehicle, error } = await supabase
    .from("vehicles")
    .select("id, organization_id, seller_user_id")
    .eq("id", vehicleId)
    .maybeSingle();

  if (error || !vehicle) {
    throw new AuthError("Fahrzeug nicht gefunden.", 404);
  }

  if (isPlatformAdmin(actor.platformRole)) {
    return { organizationId: vehicle.organization_id };
  }

  if (vehicle.seller_user_id === actor.userId) {
    return { organizationId: vehicle.organization_id };
  }

  if (!vehicle.organization_id) {
    throw new AuthError("Keine Berechtigung für dieses Fahrzeug.", 403);
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", vehicle.organization_id)
    .eq("user_id", actor.userId)
    .maybeSingle();

  if (!membership || !MEDIA_WRITE_ROLES.includes(membership.role)) {
    throw new AuthError("Keine Berechtigung für Medien dieses Händlers.", 403);
  }

  return { organizationId: vehicle.organization_id };
}

export async function requireVehicleDocumentAccess(
  supabase: Awaited<ReturnType<typeof createUserSupabaseClient>>,
  actor: AuthenticatedActor,
  vehicleId: string,
  mode: "read" | "write",
): Promise<{ organizationId: string | null }> {
  const { data: vehicle, error } = await supabase
    .from("vehicles")
    .select("id, organization_id")
    .eq("id", vehicleId)
    .maybeSingle();

  if (error || !vehicle) {
    throw new AuthError("Fahrzeug nicht gefunden.", 404);
  }

  if (isPlatformAdmin(actor.platformRole)) {
    return { organizationId: vehicle.organization_id };
  }

  if (!vehicle.organization_id) {
    throw new AuthError("Keine Berechtigung für Fahrzeugdokumente.", 403);
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", vehicle.organization_id)
    .eq("user_id", actor.userId)
    .maybeSingle();

  const allowed =
    mode === "write"
      ? DOCUMENT_WRITE_ROLES
      : [...DOCUMENT_WRITE_ROLES, "accounting" as OrgRole];

  if (!membership || !allowed.includes(membership.role)) {
    throw new AuthError("Keine Berechtigung für Fahrzeugdokumente.", 403);
  }

  return { organizationId: vehicle.organization_id };
}

export async function requireOrganizationDocumentAccess(
  supabase: Awaited<ReturnType<typeof createUserSupabaseClient>>,
  actor: AuthenticatedActor,
  organizationId: string,
  mode: "read" | "write",
): Promise<void> {
  if (mode === "read" && isPlatformAdmin(actor.platformRole)) {
    return;
  }
  if (mode === "write" && actor.platformRole === "super_admin") {
    return;
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", organizationId)
    .eq("user_id", actor.userId)
    .maybeSingle();

  if (!membership || membership.role !== "owner") {
    throw new AuthError(
      "KYBC-Dokumente sind nur für Inhaber oder Plattform-Admins zugänglich.",
      403,
    );
  }
}

export async function requireConversationAccess(
  supabase: Awaited<ReturnType<typeof createUserSupabaseClient>>,
  actor: AuthenticatedActor,
  conversationId: string,
): Promise<{ organizationId: string }> {
  const { data: conversation, error } = await supabase
    .from("conversations")
    .select("id, organization_id, buyer_user_id")
    .eq("id", conversationId)
    .maybeSingle();

  if (error || !conversation) {
    throw new AuthError("Unterhaltung nicht gefunden.", 404);
  }

  if (conversation.buyer_user_id === actor.userId) {
    return { organizationId: conversation.organization_id };
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", conversation.organization_id)
    .eq("user_id", actor.userId)
    .maybeSingle();

  if (
    membership &&
    (membership.role === "owner" ||
      membership.role === "location_manager" ||
      membership.role === "sales")
  ) {
    return { organizationId: conversation.organization_id };
  }

  throw new AuthError("Keine Berechtigung für diese Unterhaltung.", 403);
}

export async function requireEInvoiceAccess(
  supabase: Awaited<ReturnType<typeof createUserSupabaseClient>>,
  actor: AuthenticatedActor,
  eInvoiceId: string,
): Promise<{
  organizationId: string;
  xmlKey: string | null;
  pdfKey: string | null;
}> {
  const { data: invoice, error } = await supabase
    .from("e_invoices")
    .select("id, organization_id, xml_r2_private_key, pdf_r2_private_key")
    .eq("id", eInvoiceId)
    .maybeSingle();

  if (error || !invoice) {
    throw new AuthError(
      "E-Rechnung nicht gefunden oder nicht berechtigt.",
      404,
    );
  }

  if (
    actor.platformRole === "super_admin" ||
    actor.platformRole === "finance"
  ) {
    return {
      organizationId: invoice.organization_id,
      xmlKey: invoice.xml_r2_private_key,
      pdfKey: invoice.pdf_r2_private_key,
    };
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", invoice.organization_id)
    .eq("user_id", actor.userId)
    .maybeSingle();

  if (
    !membership ||
    (membership.role !== "owner" && membership.role !== "accounting")
  ) {
    throw new AuthError(
      "E-Rechnungen sind nur für Buchhaltung oder Inhaber zugänglich.",
      403,
    );
  }

  return {
    organizationId: invoice.organization_id,
    xmlKey: invoice.xml_r2_private_key,
    pdfKey: invoice.pdf_r2_private_key,
  };
}

export class AuthError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
