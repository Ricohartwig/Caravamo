"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitVehicleLead, type LeadActionState } from "@/app/actions/leads";
import { estimateMonthlyRate } from "@/lib/vdp/finance";
import { formatEuroFromCents } from "@/lib/format";
import { qrSvg } from "@/lib/vdp/qr";
import { publicEnv } from "@/lib/env";

const initial: LeadActionState = { ok: false, message: "" };

export function PriceBox({
  vehicleId,
  organizationId,
  slug,
  title,
  priceCents,
  previousPriceCents,
  monthlyRateCents,
  vatLabel,
  sold,
  history,
  marketAverageCents,
  peerCount,
}: {
  vehicleId: string;
  organizationId: string;
  slug: string;
  title: string;
  priceCents: number | null;
  previousPriceCents: number | null;
  monthlyRateCents: number | null;
  vatLabel: string;
  sold: boolean;
  history: Array<{ priceCents: number }>;
  marketAverageCents: number | null;
  peerCount: number;
}) {
  const [down, setDown] = useState(20);
  const [months, setMonths] = useState(60);
  const [balloon, setBalloon] = useState(10);
  const [phone, setPhone] = useState<string | null>(null);
  const [phoneMessage, setPhoneMessage] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [state, action] = useActionState(submitVehicleLead, initial);
  const siteKey = publicEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const rate = useMemo(() => {
    if (priceCents == null) return null;
    return estimateMonthlyRate({
      priceCents,
      downPaymentCents: Math.round((priceCents * down) / 100),
      months,
      balloonCents: Math.round((priceCents * balloon) / 100),
    });
  }, [priceCents, down, months, balloon]);
  const pageUrl =
    typeof window === "undefined" ? `/fahrzeug/${slug}` : window.location.href;
  const points =
    history.length > 1
      ? history
      : [
          { priceCents: previousPriceCents ?? priceCents ?? 0 },
          { priceCents: priceCents ?? 0 },
        ];
  const prices = points.map((item) => item.priceCents);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = Math.max(max - min, 1);
  const path = points
    .map((item, index) => {
      const x = (index / Math.max(points.length - 1, 1)) * 160;
      const y = 36 - ((item.priceCents - min) / span) * 28;
      return `${index === 0 ? "M" : "L"}${x} ${y}`;
    })
    .join(" ");
  const qr = shareOpen ? qrSvg(pageUrl) : null;

  useEffect(() => {
    if (!shareOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShareOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shareOpen]);

  return (
    <aside className="border-border bg-card space-y-4 rounded-xl border p-4 lg:sticky lg:top-4">
      <p className="text-2xl font-semibold tabular-nums" data-numeric>
        {formatEuroFromCents(priceCents)}
      </p>
      <p className="text-sm">{vatLabel}</p>
      {previousPriceCents && priceCents && previousPriceCents > priceCents ? (
        <p className="text-cta text-sm tabular-nums" data-numeric>
          statt {formatEuroFromCents(previousPriceCents)}
        </p>
      ) : null}
      {history.length > 1 ? (
        <div>
          <svg viewBox="0 0 160 44" className="h-12 w-full" role="img" aria-label="Preishistorie">
            <path d={path} fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <p className="text-muted-foreground text-xs tabular-nums" data-numeric>
            von {formatEuroFromCents(history[0]?.priceCents)} auf {formatEuroFromCents(history[history.length - 1]?.priceCents)}
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">Bisher ist ein Preisstand hinterlegt.</p>
      )}
      {marketAverageCents != null && priceCents != null ? (
        <p className="text-sm tabular-nums" data-numeric>
          Marktpreis-Schnitt {formatEuroFromCents(marketAverageCents)} aus {peerCount} Angeboten
        </p>
      ) : (
        <p className="text-muted-foreground text-sm">
          Marktpreis-Einordnung erscheint ab drei vergleichbaren Angeboten.
        </p>
      )}
      <div className="space-y-2 text-sm">
        <p className="font-medium">Unverbindliches Rechenbeispiel</p>
        <label className="block">
          Anzahlung {down}%
          <input
            className="accent-primary w-full"
            type="range"
            min={0}
            max={60}
            value={down}
            onChange={(event) => setDown(Number(event.target.value))}
          />
        </label>
        <label className="block">
          Laufzeit {months} Monate
          <input
            className="accent-primary w-full"
            type="range"
            min={12}
            max={96}
            step={12}
            value={months}
            onChange={(event) => setMonths(Number(event.target.value))}
          />
        </label>
        <label className="block">
          Schlussrate {balloon}%
          <input
            className="accent-primary w-full"
            type="range"
            min={0}
            max={40}
            value={balloon}
            onChange={(event) => setBalloon(Number(event.target.value))}
          />
        </label>
        <p className="tabular-nums" data-numeric>
          Beispielrate {rate != null ? formatEuroFromCents(rate) : "–"} / Monat
          {monthlyRateCents ? ` · Händlerangabe ab ${formatEuroFromCents(monthlyRateCents)}` : ""}
        </p>
      </div>
      {sold ? (
        <Button type="button" disabled className="w-full">
          Verkauft
        </Button>
      ) : (
        <form action={action} className="space-y-2">
          <input type="hidden" name="vehicleId" value={vehicleId} />
          <input type="hidden" name="organizationId" value={organizationId} />
          <Input name="name" placeholder="Name" required />
          <Input name="email" type="email" placeholder="E-Mail" required />
          <Input name="message" placeholder="Nachricht" />
          {siteKey ? <div className="cf-turnstile" data-sitekey={siteKey} /> : null}
          <Button type="submit" name="channel" value="message" variant="cta" className="w-full">
            Nachricht senden
          </Button>
          <Button type="submit" name="channel" value="callback" variant="outline" className="w-full">
            Rückruf anfordern
          </Button>
          <Button type="submit" name="channel" value="viewing" variant="outline" className="w-full">
            Besichtigung/Video-Tour buchen
          </Button>
          <Button type="submit" name="channel" value="trade_in" variant="outline" className="w-full">
            Inzahlungnahme anfragen
          </Button>
          {state.message ? <p className="text-sm">{state.message}</p> : null}
        </form>
      )}
      {sold ? null : (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => {
            const data = new FormData();
            data.set("vehicleId", vehicleId);
            data.set("organizationId", organizationId);
            data.set("channel", "phone");
            void submitVehicleLead(initial, data).then((result) => {
              setPhoneMessage(result.message);
              if (result.phone) setPhone(result.phone);
            });
          }}
        >
          {phone ? phone : "Telefon anzeigen"}
        </Button>
      )}
      {phone ? (
        <a className="block text-center text-sm underline" href={`tel:${phone.replace(/\s/g, "")}`}>
          {phone} anrufen
        </a>
      ) : null}
      {phoneMessage && !phone ? <p className="text-sm">{phoneMessage}</p> : null}
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => {
          const raw = window.localStorage.getItem("caravamo.merkliste");
          const current = raw ? (JSON.parse(raw) as string[]) : [];
          if (!current.includes(vehicleId)) {
            window.localStorage.setItem(
              "caravamo.merkliste",
              JSON.stringify([...current, vehicleId]),
            );
          }
          if (document.cookie.includes("-auth-token")) {
            void import("@/app/actions/konto").then(({ syncLocalMerkliste }) =>
              syncLocalMerkliste([vehicleId]),
            );
          }
        }}
      >
        Merken
      </Button>
      <Button type="button" variant="outline" className="w-full" onClick={() => setShareOpen(true)}>
        Teilen
      </Button>
      {shareOpen ? (
        <div className="border-border space-y-2 rounded-lg border p-3 text-sm" role="dialog" aria-label="Teilen">
          <a className="break-all underline" href={pageUrl}>
            {pageUrl}
          </a>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              void navigator.clipboard.writeText(pageUrl).then(() => setCopied(true));
            }}
          >
            {copied ? "Link kopiert" : "Link kopieren"}
          </Button>
          <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${pageUrl}`)}`}>WhatsApp</a>
          {qr ? (
            <div
              className="mx-auto h-40 w-40 bg-white p-2 text-black"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
          ) : (
            <p>Der QR-Code ist für diesen Link zu lang.</p>
          )}
          <Button type="button" size="sm" variant="outline" onClick={() => setShareOpen(false)}>
            Schließen
          </Button>
        </div>
      ) : null}
    </aside>
  );
}
