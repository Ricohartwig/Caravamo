"use client";
import { startTransition, useActionState } from "react";
import type { FormResult } from "@/actions/contact";

/**
 * Wie useActionState, aber die Eingaben bleiben nach einem Fehler stehen.
 * React leert Formulare mit action={…} sonst nach jedem Absenden.
 * Formulare brauchen method="post", damit vor dem Laden des Skripts nichts in der Adresszeile landet.
 */
export function useFormAction(action: (state: FormResult | null, data: FormData) => Promise<FormResult>) {
  const [state, dispatch, pending] = useActionState(action, null);
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  };
  return [state, onSubmit, pending] as const;
}
