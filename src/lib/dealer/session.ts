import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cookieHasAuthSession } from "@/lib/konto/session";
import { createClient } from "@/lib/supabase/server";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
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
    const impersonationId = cookieStore.get("caravamo_impersonation")?.value;
    const service = impersonationId ? createServiceSupabaseClient() : null;
    if (impersonationId && service) {
      const assurance = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      const { data: profile } = await supabase.from("profiles").select("platform_role").eq("id", session.userId).maybeSingle();
      const { data: impersonation } = await service
        .from("impersonation_sessions")
        .select("organization_id, expires_at, ended_at, admin_user_id")
        .eq("id", impersonationId)
        .maybeSingle();
      const active =
        assurance.data?.currentLevel === "aal2" &&
        (profile?.platform_role === "super_admin" || profile?.platform_role === "support") &&
        impersonation?.admin_user_id === session.userId &&
        !impersonation.ended_at &&
        new Date(impersonation.expires_at).getTime() > Date.now();
      if (active && impersonation) {
        const { data: organization } = await service
          .from("organizations")
          .select("id, slug, name, kybc_status, avg_response_minutes, crm_settings, imprint_text, terms_url, privacy_url, withdrawal_url, vat_id, vies_checked_at, trade_register, stripe_customer_id")
          .eq("id", impersonation.organization_id)
          .maybeSingle();
        return {
          supabase: service,
          userId: session.userId,
          email: session.email,
          membership: { organization_id: impersonation.organization_id, role: "viewer" as const, location_ids: [] },
          organization,
        };
      }
    }
    return { ...session, membership: null, organization: null };
  }

  if (allowed && !allowed.includes(membership.role)) {
    redirect("/haendler-dashboard");
  }

  const { data: organization } = await session.supabase
    .from("organizations")
    .select("id, slug, name, kybc_status, avg_response_minutes, crm_settings, imprint_text, terms_url, privacy_url, withdrawal_url, vat_id, vies_checked_at, trade_register, stripe_customer_id")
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
