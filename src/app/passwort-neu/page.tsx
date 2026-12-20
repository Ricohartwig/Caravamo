import { SimplePage } from "@/components/layout/simple-page";
import { NewPasswordForm } from "@/components/auth/auth-forms";

export default function NewPasswordPage() {
  return (
    <SimplePage title="Neues Passwort">
      <p className="mb-4 text-sm">Der Link aus der E-Mail hat die Sitzung für diese Änderung geöffnet.</p>
      <NewPasswordForm />
    </SimplePage>
  );
}
