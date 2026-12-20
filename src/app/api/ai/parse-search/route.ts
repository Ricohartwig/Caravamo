import { featureFlags } from "@/lib/feature-flags";
import { naturalSearchPath, parseNaturalSearch } from "@/lib/ai/parse-search";
import { clientKey, rateLimit } from "@/lib/ai/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { serializeSearchFilters } from "@/lib/search/schema";

export async function POST(request: Request) {
  if (!featureFlags.aiPilot) {
    return Response.json({ error: "KI-Pilot ist ausgeschaltet." }, { status: 404 });
  }
  const limited = rateLimit(`parse:${clientKey(request)}`);
  if (!limited.ok) {
    return Response.json({ error: "Zu viele Anfragen." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as {
    query?: string;
    turnstileToken?: string;
  } | null;
  const query = body?.query?.trim() ?? "";
  if (query.length < 3 || query.length > 400) {
    return Response.json({ error: "Bitte eine Suchbeschreibung eingeben." }, { status: 400 });
  }

  const turnstile = await verifyTurnstileToken(body?.turnstileToken);
  if (!turnstile.ok) {
    return Response.json({ error: turnstile.message ?? "Sicherheitsprüfung fehlgeschlagen." }, { status: 400 });
  }

  const filters = parseNaturalSearch(query);
  return Response.json({
    filters,
    query: serializeSearchFilters(filters).toString(),
    href: naturalSearchPath(filters),
    aiNotice: "Die Filter wurden mit KI aus deinem Text übersetzt und bleiben editierbar.",
    disclaimer: "Keine Rechts- oder Steuerberatung.",
  });
}
