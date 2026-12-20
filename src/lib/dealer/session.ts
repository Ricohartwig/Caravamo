import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cookieHasAuthSession } from "@/lib/konto/session";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type OrgRole = Database["public"]["Enums"]["org_role"];

export async function requireDealerSession(allowed?: OrgRole[]) {
  await connection();
  const cookieStore = await cookies();
  if (!cookieHasAuthSession(cookieStore.getAll())) {
    redirect("/login?next=/haendler-dashboard");
  }
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    redirect("/login?next=/haendler-dashboard");
  }
  const session = {
    supabase,
    userId: data.user.id,
    email: data.user.email ?? null,
  };
  const { data: membership } = await session.supabase
    .from("organization_members")
    .select("organization_id, role, location_ids")
    .eq("user_id", session.userId)
    .limit(1)
    .maybeSingle();

  if (!membership) {
    return { ...session, membership: null, organization: null };
  }

  if (allowed && !allowed.includes(membership.role)) {
    redirect("/haendler-dashboard");
  }

  const { data: organization } = await session.supabase
    .from("organizations")
    .select("id, slug, name, kybc_status, avg_response_minutes, crm_settings, imprint_text, terms_url, privacy_url, withdrawal_url, vat_id, trade_register")
    .eq("id", membership.organization_id)
    .maybeSingle();

  return { ...session, membership, organization };
}

export function canWriteInventory(role: OrgRole) {
  return role === "owner" || role === "location_manager" || role === "inventory" || role === "sales";
}

export function canManageLeads(role: OrgRole) {
  return role === "owner" || role === "location_manager" || role === "sales";
}
