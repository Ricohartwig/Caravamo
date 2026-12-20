import { Suspense } from "react";
import { acceptInvitation } from "@/app/actions/dealer";
import { Button } from "@/components/ui/button";
import { requireDealerSession } from "@/lib/dealer/session";

export const instant = false;

export default function InvitationPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return (
    <Suspense fallback={<main id="main-content" className="mx-auto w-full max-w-xl px-4 py-10">Einladung wird geladen.</main>}>
      <InvitationForm searchParams={searchParams} />
    </Suspense>
  );
}

async function InvitationForm({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  await requireDealerSession();
  const { token } = await searchParams;
  return (
    <main id="main-content" className="mx-auto w-full max-w-xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Einladung annehmen</h1>
      <form action={acceptInvitation} className="mt-4 space-y-3">
        <input type="hidden" name="token" value={token ?? ""} />
        <Button type="submit" variant="cta" className="h-11">Organisation beitreten</Button>
      </form>
    </main>
  );
}
