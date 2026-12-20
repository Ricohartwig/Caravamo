import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth";

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export function handleRouteError(error: unknown) {
  if (error instanceof AuthError) {
    return jsonError(error.message, error.status);
  }
  if (error instanceof Error && error.message.includes("R2 ist nicht")) {
    return jsonError(error.message, 503);
  }
  if (error instanceof Error && error.message.includes("Supabase ist nicht")) {
    return jsonError(error.message, 503);
  }
  console.error(error);
  return jsonError("Unerwarteter Serverfehler.", 500);
}

export async function readUploadFile(
  formData: FormData,
  field = "file",
): Promise<{ file: File; bytes: Uint8Array; buffer: Buffer }> {
  const value = formData.get(field);
  if (!(value instanceof File)) {
    throw new AuthError("Datei fehlt.", 400);
  }
  const buffer = Buffer.from(await value.arrayBuffer());
  return { file: value, bytes: new Uint8Array(buffer), buffer };
}
