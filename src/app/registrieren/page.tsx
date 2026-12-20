import Link from "next/link";
import { SimplePage } from "@/components/layout/simple-page";
import { RegisterForm } from "@/components/auth/auth-forms";

export default function RegisterPage() {
  return (
    <SimplePage title="Registrieren">
      <RegisterForm />
      <p className="mt-4 text-sm">
        Schon ein Konto? <Link href="/login" className="underline">Anmelden</Link>
      </p>
    </SimplePage>
  );
}
