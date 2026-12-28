"use client";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useFormAction } from "@/lib/use-form-action";
import { requestReset, signIn, signUp, updatePassword } from "@/actions/auth";
import type { FormResult } from "@/actions/contact";
import { Notice } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Segmented } from "@/components/ui/form";

const link = "font-medium underline underline-offset-4";
const Fail = ({ state }: { state: FormResult | null }) => (state && !state.ok ? <Notice tone="danger" title={state.message} /> : null);
const Done = ({ message }: { message: string }) => <div role="status" className="grid gap-3"><CircleCheck className="size-11 text-success" /><p className="text-lg">{message}</p></div>;

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useFormAction(signIn);
  return (
    <form method="post" onSubmit={action} className="grid gap-4" noValidate>
      <Fail state={state} /><input type="hidden" name="weiter" value={next} />
      <Field label="E-Mail">{(p) => <Input {...p} name="email" type="email" autoComplete="email" required />}</Field>
      <Field label="Passwort">{(p) => <Input {...p} name="password" type="password" autoComplete="current-password" required />}</Field>
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Einen Moment" : "Anmelden"}</Button>
      <p className="flex flex-wrap justify-between gap-2"><Link href="/passwort-vergessen" className={link}>Passwort vergessen</Link><Link href="/registrieren" className={link}>Konto anlegen</Link></p>
    </form>
  );
}
export function SignUpForm({ dealer }: { dealer: boolean }) {
  const [role, setRole] = useState<"private" | "dealer">(dealer ? "dealer" : "private");
  const [state, action, pending] = useFormAction(signUp);
  const err = state && !state.ok ? state.errors : undefined;
  if (state?.ok) return <Done message={state.message} />;
  return (
    <form method="post" onSubmit={action} className="grid gap-4" noValidate>
      <Fail state={state} />
      <Segmented name="role" legend="Ich verkaufe" value={role} onChange={setRole} options={[{ value: "private", label: "privat" }, { value: "dealer", label: "als Händler" }]} />
      <p className="-mt-1 text-[0.95rem] text-muted-foreground">{role === "dealer" ? "Für alle, die gewerblich mit Fahrzeugen handeln. Impressum und Anschrift trägst du im nächsten Schritt ein." : "Für den Verkauf deines eigenen Fahrzeugs. Wer regelmäßig verkauft, braucht ein Händlerkonto."}</p>
      {role === "dealer" && <Field label="Name des Betriebs" error={err?.company}>{(p) => <Input {...p} name="company" autoComplete="organization" />}</Field>}
      <Field label={role === "dealer" ? "Ansprechperson" : "Name"} error={err?.name}>{(p) => <Input {...p} name="name" autoComplete="name" />}</Field>
      <Field label="E-Mail" error={err?.email}>{(p) => <Input {...p} name="email" type="email" autoComplete="email" />}</Field>
      <Field label="Passwort" error={err?.password} hint="Mindestens 10 Zeichen">{(p) => <Input {...p} name="password" type="password" autoComplete="new-password" />}</Field>
      <div><Checkbox name="terms" label={<>Ich stimme den <Link href="/agb" target="_blank" className={link}>AGB</Link> zu und habe die <Link href="/datenschutz" target="_blank" className={link}>Datenschutzerklärung</Link> gelesen.</>} />{err?.terms && <p role="alert" className="font-medium text-destructive">{err.terms}</p>}</div>
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Einen Moment" : "Konto anlegen"}</Button>
      <p>Schon registriert? <Link href="/anmelden" className={link}>Anmelden</Link></p>
    </form>
  );
}
export function ResetForm() {
  const [state, action, pending] = useFormAction(requestReset);
  if (state?.ok) return <Done message={state.message} />;
  return <form method="post" onSubmit={action} className="grid gap-4" noValidate><Fail state={state} /><Field label="E-Mail">{(p) => <Input {...p} name="email" type="email" autoComplete="email" />}</Field><Button type="submit" size="lg" disabled={pending}>Link anfordern</Button></form>;
}
export function NewPasswordForm() {
  const [state, action, pending] = useFormAction(updatePassword);
  if (state?.ok) return <div className="grid gap-4"><Done message={state.message} /><Button asChild className="justify-self-start"><Link href="/konto">Zum Konto</Link></Button></div>;
  return <form method="post" onSubmit={action} className="grid gap-4" noValidate><Fail state={state} /><Field label="Neues Passwort" hint="Mindestens 10 Zeichen">{(p) => <Input {...p} name="password" type="password" autoComplete="new-password" />}</Field><Button type="submit" size="lg" disabled={pending}>Passwort speichern</Button></form>;
}
