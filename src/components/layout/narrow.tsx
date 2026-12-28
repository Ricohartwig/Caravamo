import Link from "next/link";
import { Notice } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isDemo } from "@/lib/env";

export const Narrow = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="container-page py-10 lg:py-16"><div className="mx-auto max-w-md"><h1 className="mb-6 text-4xl">{title}</h1>{children}</div></div>
);
export const DemoAccountHint = () => (isDemo ? (
  <Notice tone="warning" title="Demo-Modus" className="mb-6">Anmelden geht erst, wenn die Datenbank verbunden ist. Den Händlerbereich kannst du trotzdem ansehen.<Button asChild size="sm" className="mt-3 flex w-fit"><Link href="/konto">Demo-Konto ansehen</Link></Button></Notice>
) : null);
