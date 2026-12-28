import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { demoAccount, demoInquiries, demoListings } from "@/data/demo";
import { getPlan } from "@/config/plans";
import { isDemo } from "@/lib/env";
import { getUser } from "@/lib/supabase/server";
import type { Account, Inquiry, Listing, Subscription } from "@/lib/types";
import { LISTING_SELECT, toDealer, toListing } from "./mappers";

export const getAccount = cache(async (): Promise<Account | null> => {
  if (isDemo) return demoAccount;
  const { supabase, user } = await getUser();
  if (!user) return null;
  const [{ data: profile }, { data: dealer }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("dealers").select("*").eq("owner_id", user.id).maybeSingle(),
  ]);
  if (!profile) return null;
  let subscription: Subscription | null = null;
  if (dealer) {
    const { data: s } = await supabase.from("subscriptions").select("*").eq("dealer_id", dealer.id).maybeSingle();
    const plan = getPlan(s?.plan_id);
    if (s && plan) subscription = { plan: plan.id, status: s.status, currentPeriodEnd: s.current_period_end, cancelAtPeriodEnd: s.cancel_at_period_end };
  }
  return { id: user.id, email: user.email, name: profile.display_name, phone: profile.phone ?? "", role: profile.role, dealer: dealer ? toDealer(dealer) : null, subscription, hasBillingProfile: Boolean(profile.stripe_customer_id) };
});

export async function requireAccount(next = "/konto"): Promise<Account> {
  return (await getAccount()) ?? redirect(`/anmelden?weiter=${encodeURIComponent(next)}`);
}

export const hasActivePlan = (a: Account) => Boolean(a.subscription && ["active", "trialing", "past_due"].includes(a.subscription.status));

export async function getMyListings(): Promise<Listing[]> {
  if (isDemo) return demoListings.filter((l) => l.dealer?.id === demoAccount.dealer!.id);
  const { supabase, user } = await getUser();
  if (!user) return [];
  const { data, error } = await supabase.from("listings").select(LISTING_SELECT).eq("owner_id", user.id).order("updated_at", { ascending: false }).limit(500);
  if (error) throw new Error(`Inserate nicht ladbar: ${error.message}`);
  return (data ?? []).map(toListing);
}

export async function getMyListing(id: string): Promise<Listing | null> {
  if (isDemo) return demoListings.find((l) => l.id === id) ?? null;
  const { supabase, user } = await getUser();
  if (!user || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await supabase.from("listings").select(LISTING_SELECT).eq("id", id).eq("owner_id", user.id).maybeSingle();
  return data ? toListing(data) : null;
}

export async function getMyInquiries(): Promise<Inquiry[]> {
  if (isDemo) return demoInquiries;
  const { supabase, user } = await getUser();
  if (!user) return [];
  const { data, error } = await supabase.from("inquiries")
    .select("id, sender_name, sender_email, sender_phone, message, status, created_at, listing:listings(slug, make, model)").eq("recipient_id", user.id)
    .order("created_at", { ascending: false }).limit(300);
  if (error) throw new Error(`Anfragen nicht ladbar: ${error.message}`);
  return (data ?? []).map((r) => {
    const l = r.listing as unknown as { slug: string; make: string; model: string } | null;
    return { id: r.id, listing: l && { slug: l.slug, title: `${l.make} ${l.model}` }, senderName: r.sender_name, senderEmail: r.sender_email, senderPhone: r.sender_phone, message: r.message, status: r.status, createdAt: r.created_at };
  });
}
