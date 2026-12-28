import Link from "next/link";
import { redirect } from "next/navigation";
import { DealerForm } from "@/components/account/dealer-form";
import { Notice, VerifiedMark } from "@/components/ui/badge";
import { requireAccount } from "@/lib/data/account";

export const metadata = { title: "Händlerprofil" };

export default async function DealerProfile() {
  const { dealer } = await requireAccount("/konto/haendlerprofil");
  if (!dealer) redirect("/konto");
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl">Händlerprofil</h1>{dealer.legalName && <Link href={`/haendler/${dealer.slug}`} className="font-medium underline underline-offset-4">Händlerseite ansehen</Link>}</div>
      {dealer.verification === "verified" ? <VerifiedMark className="mt-3" /> : <Notice className="mt-5" title={dealer.legalName ? "Prüfung steht noch aus" : "Fülle zuerst dein Profil aus"}>{dealer.legalName ? "Wir gleichen deine Firmendaten ab. Danach erscheint das Prüfzeichen an deinen Fahrzeugen." : "Ohne Anschrift und Impressum lassen sich keine Fahrzeuge veröffentlichen."}</Notice>}
      <DealerForm dealer={dealer} />
    </>
  );
}
