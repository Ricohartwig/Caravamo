import { notFound } from "next/navigation";
import { Wizard } from "@/components/account/wizard";
import { getMyListing, hasActivePlan, requireAccount } from "@/lib/data/account";

const isPaid = (expiresAt: string | null | undefined) => Boolean(expiresAt && new Date(expiresAt) > new Date());

export const metadata = { title: "Fahrzeug inserieren" };

export default async function EditListing({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ schritt?: string }> }) {
  const [{ id }, { schritt }] = await Promise.all([params, searchParams]);
  const step = Math.min(5, Math.max(0, (Number.parseInt(schritt ?? "1", 10) || 1) - 1));
  const [account, listing] = await Promise.all([requireAccount(`/konto/inserate/${id}`), id === "neu" ? null : getMyListing(id)]);
  if (id !== "neu" && !listing) notFound();
  return (
    <>
      <h1 className="mb-5 text-4xl">{listing ? [listing.make, listing.model].filter(Boolean).join(" ") || "Entwurf bearbeiten" : "Fahrzeug inserieren"}</h1>
      <Wizard key={id} initialStep={listing ? step : 0} listing={listing} seller={account.dealer ? "dealer" : "private"} dealer={account.dealer} paid={isPaid(listing?.expiresAt)} canPublishWithPlan={hasActivePlan(account)} />
    </>
  );
}
