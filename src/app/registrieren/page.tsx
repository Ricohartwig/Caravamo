import type { Metadata } from "next";
import { SignUpForm } from "@/components/account/auth-forms";
import { DemoAccountHint, Narrow } from "@/components/layout/narrow";
export const metadata: Metadata = { title: "Konto anlegen", description: "Lege ein Konto an, um dein Wohnmobil oder deinen Wohnwagen zu verkaufen, privat oder als Händler.", alternates: { canonical: "/registrieren" } };
export default async function Page({ searchParams }: { searchParams: Promise<{ typ?: string }> }) {
  return <Narrow title="Konto anlegen"><DemoAccountHint /><SignUpForm dealer={(await searchParams).typ === "haendler"} /></Narrow>;
}
