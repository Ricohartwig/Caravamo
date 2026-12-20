import { cosineSimilarity, embedText, embeddingLiteral } from "@/lib/ai/embedding";
import { parseNaturalSearch, naturalSearchPath } from "@/lib/ai/parse-search";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export type PilotAnswer = {
  answer: string;
  listings: Array<{ slug: string; title: string; href: string }>;
  searchHref: string | null;
  disclaimer: string;
  aiNotice: string;
};

const DISCLAIMER = "Keine Rechts- oder Steuerberatung.";
const AI_NOTICE = "Diese Antwort wurde mit KI erzeugt und kann Fehler enthalten.";

export async function answerPilot(question: string): Promise<PilotAnswer> {
  const filters = parseNaturalSearch(question);
  const searchHref = naturalSearchPath(filters);
  const supabase = createPublicSupabaseClient();
  const query = embedText(question);

  let listings: PilotAnswer["listings"] = [];
  if (supabase) {
    const matched = await supabase.rpc("match_vehicles", {
      query_embedding: embeddingLiteral(query),
      match_count: 3,
    });
    listings = (matched.data ?? [])
      .filter((row) => row.slug && row.title)
      .map((row) => ({
        slug: row.slug,
        title: row.title,
        href: `/fahrzeug/${row.slug}`,
      }));

    if (listings.length === 0) {
      const { data: vehicles } = await supabase
        .from("vehicles_public")
        .select("id, slug, title, description, category, gvw_kg, sleeps, price_cents, make, model")
        .eq("status", "active")
        .limit(40);

      listings = (vehicles ?? [])
        .filter((row) => row.slug && row.title)
        .map((row) => {
          const text = [row.title, row.description, row.make, row.model, row.category].join(" ");
          return { row, score: cosineSimilarity(query, embedText(text)) };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(({ row }) => ({
          slug: row.slug as string,
          title: row.title as string,
          href: `/fahrzeug/${row.slug}`,
        }));
    }

    const { data: guides } = await supabase
      .from("cms_pages")
      .select("slug, title, body")
      .eq("status", "published")
      .limit(12);

    const guide = (guides ?? [])
      .map((page) => ({
        page,
        score: cosineSimilarity(query, embedText(`${page.title} ${page.body ?? ""}`)),
      }))
      .sort((a, b) => b.score - a.score)[0];

    const weightHint =
      /familie|3500|3\.500|klasse b|zuladung|gewicht/i.test(question)
        ? "Bei Klasse B und Familie ist die Zuladung oft knapp: 3.500 kg, Personen, Wasser und Gepäck zusammen prüfen."
        : "Ich habe passende Live-Inserate und einen Suchvorschlag zusammengestellt.";

    const guideHint = guide?.page
      ? ` Ratgeber: ${guide.page.title}.`
      : "";

    return {
      answer: `${weightHint}${guideHint}`.trim(),
      listings,
      searchHref,
      disclaimer: DISCLAIMER,
      aiNotice: AI_NOTICE,
    };
  }

  return {
    answer: "Der Bestand ist gerade nicht erreichbar. Die Filter kannst du trotzdem in der Suche setzen.",
    listings: [],
    searchHref,
    disclaimer: DISCLAIMER,
    aiNotice: AI_NOTICE,
  };
}
