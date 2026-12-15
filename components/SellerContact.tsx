import Link from "next/link";
import { MapPin } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { InquiryForm } from "@/components/account/InquiryForm";
import { isMailConfigured } from "@/lib/mail";
import { VehicleActions } from "@/components/account/VehicleActions";
import type { CardMarks } from "@/lib/account";

type SellerContactProps = {
  sellerName: string;
  sellerKind: string;
  sellerPlace: string | null;
  sellerAbout: string | null;
  sellerHref: string | null;
  sellerId: string;
  vehicleId: string;
  viewerId: string | null;
  marks: CardMarks;
};

export function SellerContact({
  sellerName,
  sellerKind,
  sellerPlace,
  sellerAbout,
  sellerHref,
  sellerId,
  vehicleId,
  viewerId,
  marks,
}: SellerContactProps) {
  const ownListing = viewerId !== null && viewerId === sellerId;

  return (
    <aside className="h-fit rounded-[1.35rem] border border-line bg-card p-5 shadow-[0_10px_30px_rgba(15,26,22,0.05)] lg:sticky lg:top-28">
      <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Verkäufer</p>
      <h2 className="font-display mt-2 text-xl font-semibold tracking-tight">
        {sellerHref ? (
          <Link href={sellerHref} className="hover:underline">
            {sellerName}
          </Link>
        ) : (
          sellerName
        )}
      </h2>
      <p className="mt-1 text-sm text-muted">{sellerKind}</p>
      {sellerPlace ? (
        <p className="mt-3 flex items-center gap-2 text-sm">
          <MapPin aria-hidden="true" className="size-4 text-pine" />
          {sellerPlace}
        </p>
      ) : null}
      {sellerAbout ? <p className="mt-3 line-clamp-4 text-sm leading-6">{sellerAbout}</p> : null}
      {sellerHref ? (
        <Link href={sellerHref} className="mt-3 inline-flex text-sm font-semibold text-pine hover:underline">
          Händlerseite
        </Link>
      ) : null}
      <div className="mt-5">
        <VehicleActions vehicleId={vehicleId} marks={marks} variant="stack" />
      </div>
      {ownListing ? (
        <p className="mt-5 text-sm leading-6 text-muted">
          Das ist dein Inserat. Anfragen dazu findest du im{" "}
          <Link href="/dashboard/anfragen" className="font-semibold text-pine hover:underline">
            Konto
          </Link>
          .
        </p>
      ) : viewerId ? (
        <InquiryForm vehicleId={vehicleId} mailReady={isMailConfigured()} />
      ) : (
        <>
          <ContactForm vehicleId={vehicleId} />
          <Link
            href={`/login?next=${encodeURIComponent(`/fahrzeug/${vehicleId}`)}`}
            className="mt-3 inline-flex text-sm font-medium text-pine hover:underline"
          >
            Mit Konto anfragen
          </Link>
        </>
      )}
    </aside>
  );
}
