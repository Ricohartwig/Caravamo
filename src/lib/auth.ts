import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { HttpError } from "@/lib/http";
import type { Database } from "@/types/database";
import { getSupabasePublicConfig } from "@/lib/supabase/env";

export type AuthedClient = {
  supabase: SupabaseClient<Database>;
  userId: string;
};

export async function requireAuthenticatedUser(): Promise<AuthedClient> {
  if (!getSupabasePublicConfig()) {
    throw new HttpError(503, "Supabase ist nicht konfiguriert.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (error || typeof userId !== "string" || userId.length === 0) {
    throw new HttpError(401, "Anmeldung erforderlich.");
  }

  return { supabase, userId };
}

export async function isOrgMember(
  supabase: SupabaseClient<Database>,
  organizationId: string,
  allowedRoles: Database["public"]["Enums"]["org_role"][],
): Promise<boolean> {
  const { data, error } = await supabase.rpc("is_org_member", {
    org_id: organizationId,
    allowed_roles: allowedRoles,
  });
  if (error) {
    throw new HttpError(500, "Rollenprüfung fehlgeschlagen.");
  }
  return data === true;
}

export async function isPlatformRole(
  supabase: SupabaseClient<Database>,
  allowedRoles: Database["public"]["Enums"]["platform_role"][],
): Promise<boolean> {
  const { data, error } = await supabase.rpc("is_platform_role", {
    allowed_roles: allowedRoles,
  });
  if (error) {
    throw new HttpError(500, "Admin-Prüfung fehlgeschlagen.");
  }
  return data === true;
}
