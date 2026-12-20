"use server";

import { z } from "zod";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

const schema = z.object({
  message: z.string().trim().min(8).max(2000),
  path: z.string().trim().min(1).max(300),
});

export async function submitFeedback(formData: FormData) {
  const parsed = schema.safeParse({
    message: formData.get("message"),
    path: formData.get("path") || "/",
  });
  if (!parsed.success) {
    return { ok: false, message: "Bitte mindestens acht Zeichen schreiben." };
  }
  const supabase = createServiceSupabaseClient();
  if (!supabase) return { ok: false, message: "Feedback ist gerade nicht möglich." };
  const { error } = await supabase.from("feedback_messages").insert({
    path: parsed.data.path,
    message: parsed.data.message,
  });
  if (error) return { ok: false, message: "Feedback konnte nicht gespeichert werden." };
  return { ok: true, message: "Danke für das Feedback." };
}
