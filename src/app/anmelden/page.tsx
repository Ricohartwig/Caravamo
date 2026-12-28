import type { Metadata } from "next";
import { SignInForm } from "@/components/account/auth-forms";
import { DemoAccountHint, Narrow } from "@/components/layout/narrow";
import { Notice } from "@/components/ui/badge";
export const metadata: Metadata = { title: "Anmelden", robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ weiter?: string; fehler?: string }> }) {
  const { weiter, fehler } = await searchParams;
  return <Narrow title="Anmelden"><DemoAccountHint />{fehler === "link" && <Notice tone="danger" title="Dieser Link ist abgelaufen oder wurde schon benutzt." className="mb-5">Melde dich an oder fordere einen neuen Link an.</Notice>}<SignInForm next={weiter ?? "/konto"} /></Narrow>;
}
