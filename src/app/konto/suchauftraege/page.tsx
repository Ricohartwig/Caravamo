export const instant = false;

import Link from "next/link";
import { deleteSearchAlert, saveSearchAlert, updateSearchAlert } from "@/app/actions/konto";
import { Button } from "@/components/ui/button";
import { requireKontoSession } from "@/lib/konto/session";
import { SEARCH_FREQUENCIES } from "@/lib/konto/labels";
import { filtersToJson, parseSearchParams, serializeSearchFilters, searchFilterSchema, sanitizeSearchFilters } from "@/lib/search/schema";
import type { Json } from "@/types/database";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

function filtersFromJson(value: Json) {
  const parsed = searchFilterSchema.safeParse(value ?? {});
  return sanitizeSearchFilters(parsed.success ? parsed.data : parseSearchParams({}));
}

export default async function KontoSearchesPage() {
  const { supabase, userId } = await requireKontoSession();
  const { data: searches } = await supabase.from("saved_searches").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  const publicClient = createPublicSupabaseClient();
  const counts = new Map<string, number>();
  if (publicClient) {
    for (const search of searches ?? []) {
      const filters = filtersFromJson(search.filters);
      const { data } = await publicClient.rpc("search_vehicles", {
        filters: filtersToJson(filters) as Json,
        sort_key: "relevance",
        page: 1,
        page_size: 1,
      });
      const total = data && typeof data === "object" && "total" in data ? Number((data as { total?: number }).total ?? 0) : 0;
      counts.set(search.id, total);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Suchaufträge und Alerts</h1>
      <form action={saveSearchAlert} className="border-border grid gap-3 rounded-xl border p-4">
        <label className="text-sm">Name<input name="name" required className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
        <label className="text-sm">Filter aus der Suche, inklusive Umkreis oder Route
          <input name="query" placeholder="category=caravan&radius=50" className="border-input mt-1 h-11 w-full rounded-lg border px-3" />
        </label>
        <label className="text-sm">Frequenz
          <select name="frequency" className="border-input mt-1 h-11 w-full rounded-lg border px-3" defaultValue="taeglich">
            {SEARCH_FREQUENCIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="email" defaultChecked /> E-Mail</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="push" /> Web-Push</label>
        <Button type="submit" variant="cta" className="h-11">Suchauftrag speichern</Button>
        <p className="text-sm">Neue Alerts bleiben bis zur Double-Opt-In-Bestätigung ohne Versand.</p>
      </form>
      <ul className="space-y-4">
        {(searches ?? []).map((search) => {
          const filters = filtersFromJson(search.filters);
          const href = `/suche?${serializeSearchFilters(filters).toString()}`;
          return (
            <li key={search.id} className="border-border space-y-3 rounded-xl border p-4">
              <p className="font-medium">{search.name ?? "Suchauftrag"} · {counts.get(search.id) ?? 0} Treffer</p>
              <p className="text-sm">{search.confirmed_at ? "Bestätigt" : "Double-Opt-In offen"}</p>
              {!search.confirmed_at && search.confirm_token && !process.env.RESEND_API_KEY ? (
                <p className="text-sm"><Link className="underline" href={`/suchauftrag/bestaetigen?token=${search.confirm_token}`}>Bestätigungslink öffnen</Link></p>
              ) : null}
              <Link className="underline" href={href}>Zur Suche</Link>
              <form action={updateSearchAlert} className="grid gap-2 sm:grid-cols-2">
                <input type="hidden" name="id" value={search.id} />
                <label className="text-sm">Name<input name="name" defaultValue={search.name ?? ""} className="border-input mt-1 h-11 w-full rounded-lg border px-3" /></label>
                <label className="text-sm">Frequenz
                  <select name="frequency" defaultValue={search.frequency ?? "pausiert"} className="border-input mt-1 h-11 w-full rounded-lg border px-3">
                    {SEARCH_FREQUENCIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="email" defaultChecked={search.channels.includes("email")} /> E-Mail</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="push" defaultChecked={search.channels.includes("web_push")} /> Web-Push</label>
                <Button type="submit" variant="outline" className="h-11">Aktualisieren</Button>
              </form>
              <form action={deleteSearchAlert}>
                <input type="hidden" name="id" value={search.id} />
                <Button type="submit" variant="ghost" className="h-11">Löschen</Button>
              </form>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
