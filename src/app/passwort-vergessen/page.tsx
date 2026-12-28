import type { Metadata } from "next";
import { ResetForm } from "@/components/account/auth-forms";
import { Narrow } from "@/components/layout/narrow";
export const metadata: Metadata = { title: "Passwort vergessen", robots: { index: false } };
export default function Page() { return <Narrow title="Passwort vergessen"><p className="mb-5">Wir schicken dir einen Link, mit dem du ein neues Passwort festlegst.</p><ResetForm /></Narrow>; }
