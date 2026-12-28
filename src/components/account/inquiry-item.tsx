"use client";
import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { setInquiryStatus } from "@/actions/account";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { dayTime } from "@/lib/format";
import type { Inquiry } from "@/lib/types";

const LABEL = { new: ["Neu", "accent"], read: ["Gelesen", "neutral"], answered: ["Beantwortet", "success"], archived: ["Archiviert", "neutral"] } as const;

export function InquiryItem({ inquiry: q }: { inquiry: Inquiry }) {
  const [pending, start] = useTransition();
  const mark = (s: "read" | "answered" | "archived") => start(async () => { const r = await setInquiryStatus(q.id, s); if (!r.ok) toast.error(r.message); });
  const mail = `mailto:${q.senderEmail}?subject=${encodeURIComponent(`Deine Anfrage${q.listing ? ` zu ${q.listing.title}` : ""}`)}`;
  return (
    <li className="border-b py-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h2 className="text-xl">{q.senderName}</h2><Badge tone={LABEL[q.status][1]}>{LABEL[q.status][0]}</Badge><time dateTime={q.createdAt} className="nums ml-auto text-[0.95rem] text-muted-foreground">{dayTime(q.createdAt)}</time></div>
      {q.listing && <p className="mt-0.5 text-muted-foreground">zu <Link href={`/fahrzeug/${q.listing.slug}`} className="underline underline-offset-4">{q.listing.title}</Link></p>}
      <p className="mt-3 max-w-2xl whitespace-pre-line">{q.message}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild size="sm"><a href={mail} onClick={() => q.status !== "answered" && mark("answered")}><Mail aria-hidden />Per E-Mail antworten</a></Button>
        {q.senderPhone && <Button asChild variant="outline" size="sm"><a href={`tel:${q.senderPhone.replace(/[^+\d]/g, "")}`}><Phone aria-hidden />{q.senderPhone}</a></Button>}
        {q.status === "new" && <Button variant="ghost" size="sm" disabled={pending} onClick={() => mark("read")}>Als gelesen markieren</Button>}
        {q.status !== "archived" && q.status !== "new" && <Button variant="ghost" size="sm" disabled={pending} onClick={() => mark("archived")}>Archivieren</Button>}
      </div>
    </li>
  );
}
