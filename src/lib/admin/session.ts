import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cookieHasAuthSession } from "@/lib/konto/session";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type PlatformRole = Database["public"]["Enums"]["platform_role"];

const ALL_ADMIN_ROLES: PlatformRole[] = ["super_admin", "moderator", "finance", "support", "content_seo"];

export async function requireAdminIdentity(allowed: PlatformRole[] = ALL_ADMIN_ROLES) {
  await connection();
  const cookieStore = await cookies();
  if (!cookieHasAuthSession(cookieStore.getAll())) {
    redirect("/login?next=/admin");
  }
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login?next=/admin");

  const { data: profile } = await supabase.from("profiles").select("platform_role, display_name").eq("id", data.user.id).maybeSingle();
  if (!profile?.platform_role || !allowed.includes(profile.platform_role)) {
    redirect("/konto");
  }

  return {
    supabase,
    userId: data.user.id,
    email: data.user.email ?? null,
    role: profile.platform_role,
    displayName: profile.display_name,
  };
}

export async function requireAdminSession(allowed: PlatformRole[] = ALL_ADMIN_ROLES) {
  const session = await requireAdminIdentity(allowed);
  const assurance = await session.supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (assurance.data?.currentLevel !== "aal2") {
    redirect("/admin-mfa");
  }
  return session;
}

export async function writeAuditLog(input: {
  actorUserId: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  organizationId?: string | null;
  payload?: Record<string, unknown>;
}) {
  const supabase = await createClient();
  await supabase.from("audit_logs").insert({
    actor_user_id: input.actorUserId,
    organization_id: input.organizationId ?? null,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId ?? null,
    payload: (input.payload ?? {}) as never,
  });
}
