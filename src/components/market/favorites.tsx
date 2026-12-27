"use client";
import { Heart } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { isDemo } from "@/lib/env";
import { browserClient } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

/**
 * Merkliste ohne Kontozwang: lokal im Browser, nach der Anmeldung in der Datenbank.
 * Lokal gemerkte Fahrzeuge werden beim Anmelden übernommen.
 */
const KEY = "caravamo:merkliste";
type Ctx = { ids: string[]; ready: boolean; toggle: (id: string) => void };
const FavoritesContext = createContext<Ctx>({ ids: [], ready: false, toggle: () => {} });
export const useFavorites = () => useContext(FavoritesContext);

const readLocal = (): string[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; }
};
const writeLocal = (ids: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* privater Modus */ } };

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const local = readLocal();
      if (isDemo) { if (alive) { setIds(local); setReady(true); } return; }
      const supabase = browserClient();
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user.id;
      if (!uid) { if (alive) { setIds(local); setReady(true); } return; }
      if (local.length) {
        // Einzeln, damit ein inzwischen gelöschtes Inserat die übrigen nicht blockiert.
        await Promise.all(local.map((listing_id) => supabase.from("favorites").upsert({ user_id: uid, listing_id }, { ignoreDuplicates: true })));
        writeLocal([]);
      }
      const { data: rows } = await supabase.from("favorites").select("listing_id").order("created_at", { ascending: false });
      if (alive) { setUserId(uid); setIds((rows ?? []).map((r) => r.listing_id as string)); setReady(true); }
    })();
    return () => { alive = false; };
  }, []);

  const toggle = useCallback((id: string) => {
    const has = ids.includes(id);
    const next = has ? ids.filter((x) => x !== id) : [id, ...ids];
    setIds(next);
    if (!userId) { writeLocal(next); return; }
    const table = browserClient().from("favorites");
    const request = has ? table.delete().eq("user_id", userId).eq("listing_id", id) : table.insert({ user_id: userId, listing_id: id });
    request.then(({ error }) => { if (error) { setIds(ids); toast.error("Merkliste konnte nicht gespeichert werden. Bitte versuch es noch einmal."); } });
  }, [ids, userId]);

  const value = useMemo(() => ({ ids, ready, toggle }), [ids, ready, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function FavoriteButton({ id, name, withLabel, className }: { id: string; name: string; withLabel?: boolean; className?: string }) {
  const { ids, toggle } = useFavorites();
  const active = ids.includes(id);
  return (
    <button
      type="button" aria-pressed={active} aria-label={withLabel ? undefined : `${name} ${active ? "von der Merkliste entfernen" : "merken"}`} onClick={() => toggle(id)}
      className={cn(withLabel ? "inline-flex h-11 items-center gap-2 rounded-md border border-input px-4 font-semibold hover:bg-muted" : "grid size-11 place-items-center rounded-full bg-background/95 text-primary hover:bg-background", className)}
    >
      <Heart aria-hidden className={cn("size-5", active && "fill-destructive text-destructive")} />
      {withLabel && (active ? "Gemerkt" : "Merken")}
    </button>
  );
}

export function FavoritesCount() {
  const { ids, ready } = useFavorites();
  if (!ready || !ids.length) return null;
  return <span className="nums absolute -top-0.5 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-accent-foreground">{ids.length}</span>;
}
