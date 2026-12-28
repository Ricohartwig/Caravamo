import { notFound } from "next/navigation";
import { Wizard } from "@/components/account/wizard";
import { getMyListing, hasActivePlan, requireAccount } from "@/lib/data/account";

const isPaid = (expiresAt: string | null | undefined) => Boolean(expiresAt && new Date(expiresAt) > new Date());

export default async function EditListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [account, listing] = await Promise.all([requireAccount(`/konto/inserate/${id}`), id === "neu" ? null : getMyListing(id)]);
  if (id !== "neu" && !listing) notFound();
  return (
    <>
      <h1 className="mb-5 text-4xl">{listing ? [listing.make, listing.model].filter(Boolean).join(" ") || "Entwurf bearbeiten" : "Fahrzeug inserieren"}</h1>
      <Wizard key={id} listing={listing} seller={account.dealer ? "dealer" : "private"} dealer={account.dealer} paid={isPaid(listing?.expiresAt)} canPublishWithPlan={hasActivePlan(account)} />
    </>
  );
}
