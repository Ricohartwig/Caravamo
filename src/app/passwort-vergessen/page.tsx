import { SimplePage } from "@/components/layout/simple-page";
import { ResetRequestForm } from "@/components/auth/auth-forms";

export default function ForgotPasswordPage() {
  return (
    <SimplePage title="Passwort vergessen">
      <ResetRequestForm />
    </SimplePage>
  );
}
