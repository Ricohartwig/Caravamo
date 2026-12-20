import { featureFlags } from "@/lib/feature-flags";
import { answerPilot } from "@/lib/ai/pilot";
import { clientKey, rateLimit } from "@/lib/ai/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";

export async function POST(request: Request) {
  if (!featureFlags.aiPilot) {
    return Response.json({ error: "KI-Pilot ist ausgeschaltet." }, { status: 404 });
  }
  const limited = rateLimit(`pilot:${clientKey(request)}`, 12);
  if (!limited.ok) {
    return Response.json({ error: "Zu viele Anfragen." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as {
    question?: string;
    turnstileToken?: string;
  } | null;
  const question = body?.question?.trim() ?? "";
  if (question.length < 3 || question.length > 500) {
    return Response.json({ error: "Bitte eine Frage eingeben." }, { status: 400 });
  }

  const turnstile = await verifyTurnstileToken(body?.turnstileToken);
  if (!turnstile.ok) {
    return Response.json({ error: turnstile.message ?? "Sicherheitsprüfung fehlgeschlagen." }, { status: 400 });
  }

  return Response.json(await answerPilot(question));
}
