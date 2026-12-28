"use client";
import { useFormAction } from "@/lib/use-form-action";
import { deleteAccount, saveProfile } from "@/actions/account";
import { updatePassword } from "@/actions/auth";
import type { FormResult } from "@/actions/contact";
import { Notice } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";

const Result = ({ state }: { state: FormResult | null }) => (state ? <Notice tone={state.ok ? "success" : "danger"} title={state.message} /> : null);

export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const [state, action, pending] = useFormAction(saveProfile);
  const err = state && !state.ok ? state.errors : undefined;
  return <form method="post" onSubmit={action} className="grid gap-4" noValidate>
    <Field label="Name" error={err?.name}>{(p) => <Input {...p} name="name" defaultValue={name} autoComplete="name" />}</Field>
    <Field label="Telefon" optional error={err?.phone} hint="Nur für Rückfragen von uns, nicht im Inserat sichtbar.">{(p) => <Input {...p} name="phone" type="tel" defaultValue={phone} autoComplete="tel" />}</Field>
    <Result state={state} /><Button type="submit" disabled={pending} className="justify-self-start">Änderungen speichern</Button>
  </form>;
}
export function PasswordForm() {
  const [state, action, pending] = useFormAction(updatePassword);
  return <form method="post" onSubmit={action} className="grid gap-4" noValidate>
    <Field label="Neues Passwort" hint="Mindestens 10 Zeichen">{(p) => <Input {...p} name="password" type="password" autoComplete="new-password" />}</Field>
    <Result state={state} /><Button type="submit" variant="outline" disabled={pending} className="justify-self-start">Passwort ändern</Button>
  </form>;
}
export function DeleteForm() {
  const [state, action, pending] = useFormAction(deleteAccount);
  return <form method="post" onSubmit={action} className="grid gap-4" noValidate>
    <Field label="Tippe zur Bestätigung: löschen">{(p) => <Input {...p} name="confirm" autoComplete="off" />}</Field>
    <Result state={state} /><Button type="submit" variant="destructive" disabled={pending} className="justify-self-start">Konto endgültig löschen</Button>
  </form>;
}
