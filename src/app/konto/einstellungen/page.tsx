import { signOut } from "@/actions/auth";
import { DeleteForm, PasswordForm, ProfileForm } from "@/components/account/settings-forms";
import { Button } from "@/components/ui/button";
import { requireAccount } from "@/lib/data/account";

export const metadata = { title: "Einstellungen" };

export default async function Settings() {
  const account = await requireAccount("/konto/einstellungen");
  return (
    <div className="grid max-w-xl gap-10">
      <div><h1 className="text-4xl">Einstellungen</h1><p className="mt-2 text-muted-foreground">Angemeldet als {account.email}</p><form action={signOut} className="mt-3 lg:hidden"><Button type="submit" variant="outline" size="sm">Abmelden</Button></form></div>
      <section className="grid gap-4"><h2 className="text-2xl">Deine Daten</h2><ProfileForm name={account.name} phone={account.phone} /></section>
      <section className="grid gap-4 border-t pt-7"><h2 className="text-2xl">Passwort</h2><PasswordForm /></section>
      <section className="grid gap-4 border-t pt-7"><h2 className="text-2xl">Konto löschen</h2><p>Dein Konto, alle Inserate, Bilder und Anfragen werden gelöscht. Rechnungen bewahren wir auf, soweit das Gesetz es verlangt.</p><DeleteForm /></section>
    </div>
  );
}
