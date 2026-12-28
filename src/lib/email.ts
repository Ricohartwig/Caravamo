import "server-only";
import { site } from "@/config/site";
import { SITE_URL } from "@/lib/env";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Mail = { to: string; subject: string; heading: string; paragraphs: string[]; facts?: [string, string][]; quote?: string; button?: { label: string; path: string }; replyTo?: string; key: string };

/**
 * Transaktionsmail über Resend. `key` verhindert doppelten Versand bei Wiederholungen (24 Stunden gültig).
 * Fehler werden protokolliert, brechen aber nie den auslösenden Vorgang ab.
 */
export async function sendMail(m: Mail): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) { console.warn("E-Mail nicht versendet: RESEND_API_KEY oder EMAIL_FROM fehlt."); return false; }
  const url = m.button && `${SITE_URL}${m.button.path}`;
  const text = [m.heading, ...m.paragraphs, ...(m.facts ?? []).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), m.quote, m.button && `${m.button.label}: ${url}`, `${site.name}, ${SITE_URL}`].filter(Boolean).join("\n\n");
  const p = (html: string) => `<p style="margin:0 0 16px">${html}</p>`;
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(m.subject)}</title></head>
<body style="margin:0;background:#eef2f4;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#16242f;font-size:16px;line-height:1.5">
<table role="presentation" width="100%" style="max-width:600px;margin:0 auto;background:#fff;border-radius:8px"><tr><td style="padding:28px">
<p style="margin:0 0 20px;font-size:20px;font-weight:bold;color:#1f3a50">${site.name}</p>
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.25">${esc(m.heading)}</h1>
${m.paragraphs.map((x) => p(esc(x))).join("")}
${m.quote ? `<blockquote style="margin:0 0 16px;padding:12px 16px;background:#eef2f4;white-space:pre-wrap">${esc(m.quote)}</blockquote>` : ""}
${m.facts?.some(([, v]) => v) ? p(m.facts.filter(([, v]) => v).map(([k, v]) => `<strong>${esc(k)}:</strong> ${esc(v)}`).join("<br>")) : ""}
${m.button ? `<p style="margin:24px 0 0"><a href="${esc(url!)}" style="display:inline-block;background:#f0a51f;color:#16242f;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:6px">${esc(m.button.label)}</a></p>` : ""}
</td></tr></table><p style="max-width:600px;margin:16px auto 0;font-size:13px;color:#536673;text-align:center">${site.name}, <a href="${SITE_URL}/impressum" style="color:#536673">Impressum</a></p></body></html>`;
  try {
    const res = await fetch(`${process.env.RESEND_API_URL || "https://api.resend.com"}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": m.key.slice(0, 256) },
      body: JSON.stringify({ from, to: [m.to], subject: m.subject, html, text, ...(m.replyTo ? { reply_to: m.replyTo } : {}) }),
    });
    if (!res.ok) console.error("Resend-Fehler", res.status, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (error) {
    console.error("Resend nicht erreichbar", error);
    return false;
  }
}
