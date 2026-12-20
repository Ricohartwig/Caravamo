import { publicEnv } from "@/lib/env";

export function getSupabasePublicConfig(): {
  url: string;
  anonKey: string;
} | null {
  const url = publicEnv.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return null;
  }
  return { url, anonKey };
}

export function requireSupabasePublicConfig(): {
  url: string;
  anonKey: string;
} {
  const config = getSupabasePublicConfig();
  if (!config) {
    throw new Error(
      "Supabase ist nicht konfiguriert. NEXT_PUBLIC_SUPABASE_URL und NEXT_PUBLIC_SUPABASE_ANON_KEY setzen.",
    );
  }
  return config;
}
