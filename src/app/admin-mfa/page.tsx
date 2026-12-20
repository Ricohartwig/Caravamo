import { Suspense } from "react";
import { MfaSetup } from "@/components/konto/mfa-setup";
import { requireAdminIdentity } from "@/lib/admin/session";

export const instant = false;

export default function AdminMfaPage() {
  return (
    <Suspense fallback={<main id="main-content" className="mx-auto w-full max-w-xl px-4 py-10">Zwei-Faktor wird geladen.</main>}>
      <AdminMfaBody />
    </Suspense>
  );
}

async function AdminMfaBody() {
  await requireAdminIdentity();
  return (
    <main id="main-content" className="mx-auto w-full max-w-xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Admin-Zwei-Faktor</h1>
      <p className="mt-2 text-sm">Der Adminbereich verlangt eine bestätigte Sitzung mit aal2.</p>
      <div className="mt-4">
        <MfaSetup />
      </div>
    </main>
  );
}

