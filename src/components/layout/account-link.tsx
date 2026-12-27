"use client";
import { CircleUser } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isDemo } from "@/lib/env";
import { browserClient } from "@/lib/supabase/browser";

/** Liest die Sitzung im Browser, damit öffentliche Seiten statisch ausgeliefert werden können. */
export function AccountLink({ className }: { className?: string }) {
  const path = usePathname();
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (isDemo) return;
    const supabase = browserClient();
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_, session) => setSignedIn(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, [path]);
  return (
    <Link href={signedIn ? "/konto" : "/anmelden"} className={className}>
      <CircleUser aria-hidden className="size-5" />{signedIn ? "Mein Konto" : "Anmelden"}
    </Link>
  );
}
