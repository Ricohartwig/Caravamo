import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/account/auth-forms";
import { Narrow } from "@/components/layout/narrow";
export const metadata: Metadata = { title: "Neues Passwort", robots: { index: false } };
export default function Page() { return <Narrow title="Neues Passwort"><NewPasswordForm /></Narrow>; }
