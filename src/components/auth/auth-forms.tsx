"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  requestPasswordReset,
  sendMagicLink,
  signInWithPassword,
  signUpWithPassword,
  updatePassword,
  type AuthState,
} from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

const initial: AuthState = { ok: false, message: "" };

function Field({
  label,
  name,
  type,
  autoComplete,
}: {
  label: string;
  name: string;
  type: string;
  autoComplete: string;
}) {
  return (
    <label className="block text-sm">
      {label}
      <input
        className="border-input mt-1 h-11 w-full rounded-lg border px-3"
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
      />
    </label>
  );
}

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [passwordState, passwordAction, passwordPending] = useActionState(signInWithPassword, initial);
  const [magicState, magicAction, magicPending] = useActionState(sendMagicLink, initial);

  async function google() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}` },
    });
  }

  return (
    <div className="space-y-8">
      <form action={passwordAction} className="space-y-3">
        <input type="hidden" name="next" value={nextPath} />
        <Field label="E-Mail" name="email" type="email" autoComplete="email" />
        <Field label="Passwort" name="password" type="password" autoComplete="current-password" />
        <Button type="submit" variant="cta" className="h-11" disabled={passwordPending}>
          Anmelden
        </Button>
        {passwordState.message ? <p role="status">{passwordState.message}</p> : null}
      </form>
      <form action={magicAction} className="space-y-3">
        <h2 className="text-lg font-semibold">Magic Link</h2>
        <Field label="E-Mail" name="email" type="email" autoComplete="email" />
        <Button type="submit" variant="outline" className="h-11" disabled={magicPending}>
          Link senden
        </Button>
        {magicState.message ? <p role="status">{magicState.message}</p> : null}
      </form>
      <div className="space-y-2">
        <Button type="button" variant="outline" className="h-11" onClick={() => void google()}>
          Mit Google fortfahren
        </Button>
        <p className="text-muted-foreground text-sm">
          Google OAuth ist vorbereitet und startet, sobald der Anbieter im Supabase-Projekt aktiv ist.
        </p>
      </div>
      <p className="text-sm">
        <Link href="/passwort-vergessen" className="underline">Passwort vergessen</Link>
        {" · "}
        <Link href="/registrieren" className="underline">Konto anlegen</Link>
      </p>
    </div>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(signUpWithPassword, initial);
  return (
    <form action={action} className="space-y-3">
      <Field label="E-Mail" name="email" type="email" autoComplete="email" />
      <Field label="Passwort" name="password" type="password" autoComplete="new-password" />
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="consent" className="mt-1" />
        Ich habe die Datenschutzhinweise gelesen und lege ein Konto an.
      </label>
      <Button type="submit" variant="cta" className="h-11" disabled={pending}>Registrieren</Button>
      {state.message ? <p role="status">{state.message}</p> : null}
    </form>
  );
}

export function ResetRequestForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initial);
  return (
    <form action={action} className="space-y-3">
      <Field label="E-Mail" name="email" type="email" autoComplete="email" />
      <Button type="submit" variant="cta" className="h-11" disabled={pending}>Link senden</Button>
      {state.message ? <p role="status">{state.message}</p> : null}
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initial);
  return (
    <form action={action} className="space-y-3">
      <Field label="Neues Passwort" name="password" type="password" autoComplete="new-password" />
      <Button type="submit" variant="cta" className="h-11" disabled={pending}>Passwort speichern</Button>
      {state.message ? <p role="status">{state.message}</p> : null}
    </form>
  );
}
