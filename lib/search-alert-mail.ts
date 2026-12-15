import { formatPrice } from "@/lib/format";
import { escapeHtml, sendMail } from "@/lib/mail";
import { absoluteUrl } from "@/lib/site";
import type { FavoritePriceDrop, SearchAlertDiff, SearchMatchSnap } from "@/lib/search-alerts";

export async function mailSearchAlert(input: {
  email: string;
  searchName: string;
  searchHref: string;
  diff: SearchAlertDiff;
}): Promise<boolean> {
  const message = renderSearchAlertMail(input);
  return sendMail({ to: input.email, ...message });
}

export async function mailFavoritePriceDrops(input: {
  email: string;
  drops: FavoritePriceDrop[];
}): Promise<boolean> {
  if (input.drops.length === 0) {
    return false;
  }

  const message = renderFavoritePriceMail(input);
  return sendMail({ to: input.email, ...message });
}

export function renderSearchAlertMail(input: {
  searchName: string;
  searchHref: string;
  diff: SearchAlertDiff;
}): { subject: string; html: string; text: string } {
  const searchUrl = absoluteUrl(input.searchHref);
  const newItems = input.diff.newer.slice(0, 5);
  const dropItems = input.diff.drops.slice(0, 5);
  const parts: string[] = [];
  if (newItems.length > 0) {
    parts.push(newItems.length === 1 ? "1 neues Angebot" : `${newItems.length} neue Angebote`);
  }
  if (dropItems.length > 0) {
    parts.push(dropItems.length === 1 ? "1 Preisrückgang" : `${dropItems.length} Preisrückgänge`);
  }
  const summary = parts.join(" und ") || "Änderungen";
  const subject = `${summary} bei „${singleLine(input.searchName)}“`;

  const textBlocks: string[] = [
    `Zu deiner gespeicherten Suche „${singleLine(input.searchName)}“ gibt es ${summary}.`,
    "",
  ];
  if (newItems.length > 0) {
    textBlocks.push("Neue Angebote:");
    for (const item of newItems) {
      textBlocks.push(`- ${item.title}: ${formatPrice(item.price)} → ${absoluteUrl(`/fahrzeug/${item.id}`)}`);
    }
    textBlocks.push("");
  }
  if (dropItems.length > 0) {
    textBlocks.push("Günstiger geworden:");
    for (const item of dropItems) {
      textBlocks.push(
        `- ${item.title}: ${formatPrice(item.previousPrice)} → ${formatPrice(item.price)} → ${absoluteUrl(`/fahrzeug/${item.id}`)}`,
      );
    }
    textBlocks.push("");
  }
  textBlocks.push(`Suche öffnen: ${searchUrl}`);
  textBlocks.push("Alarm verwalten: " + absoluteUrl("/dashboard/suchen"));

  return {
    subject,
    text: `${textBlocks.join("\n")}\n`,
    html: layout({
      kicker: "Suchalarm",
      heading: `Zu „${singleLine(input.searchName)}“ gibt es ${summary}.`,
      sections: [
        newItems.length > 0
          ? offerSection(
              "Neue Angebote",
              newItems.map((item) => ({
                title: item.title,
                detail: formatPrice(item.price),
                href: absoluteUrl(`/fahrzeug/${item.id}`),
              })),
            )
          : "",
        dropItems.length > 0
          ? offerSection(
              "Günstiger geworden",
              dropItems.map((item) => ({
                title: item.title,
                detail: `${formatPrice(item.previousPrice)} → ${formatPrice(item.price)}`,
                href: absoluteUrl(`/fahrzeug/${item.id}`),
              })),
            )
          : "",
      ].filter(Boolean),
      link: searchUrl,
      action: "Treffer ansehen",
      footer: "Alarm an- oder ausschalten kannst du unter Gespeicherte Suchen.",
    }),
  };
}

export function renderFavoritePriceMail(input: {
  drops: FavoritePriceDrop[];
}): { subject: string; html: string; text: string } {
  const items = input.drops.slice(0, 8);
  const subject =
    items.length === 1
      ? `Preis gesunken: ${singleLine(items[0].title)}`
      : `${items.length} gemerkte Fahrzeuge sind günstiger`;
  const merkliste = absoluteUrl("/dashboard/merkliste");
  const textLines = [
    items.length === 1
      ? "Ein gemerktes Fahrzeug ist günstiger geworden."
      : "Mehrere gemerkte Fahrzeuge sind günstiger geworden.",
    "",
    ...items.map(
      (item) =>
        `- ${item.title}: ${formatPrice(item.previousPrice)} → ${formatPrice(item.price)} → ${absoluteUrl(`/fahrzeug/${item.vehicleId}`)}`,
    ),
    "",
    `Merkliste öffnen: ${merkliste}`,
  ];

  return {
    subject,
    text: `${textLines.join("\n")}\n`,
    html: layout({
      kicker: "Merkliste",
      heading:
        items.length === 1
          ? "Ein gemerktes Fahrzeug ist günstiger geworden."
          : "Gemerkte Fahrzeuge sind günstiger geworden.",
      sections: [
        offerSection(
          "Preisrückgänge",
          items.map((item) => ({
            title: item.title,
            detail: `${formatPrice(item.previousPrice)} → ${formatPrice(item.price)}`,
            href: absoluteUrl(`/fahrzeug/${item.vehicleId}`),
          })),
        ),
      ],
      link: merkliste,
      action: "Merkliste öffnen",
      footer: "Du bekommst diese Mail, weil das Fahrzeug auf deiner Merkliste liegt.",
    }),
  };
}

function offerSection(
  title: string,
  items: Array<{ title: string; detail: string; href: string }>,
): string {
  const rows = items
    .map(
      (item) => `<tr>
        <td style="padding:12px 0;border-top:1px solid #e4d8c4;">
          <a href="${escapeHtml(item.href)}" style="font-family:Arial, Helvetica, sans-serif;font-size:16px;line-height:22px;font-weight:700;color:#14211c;text-decoration:none;">${escapeHtml(item.title)}</a>
          <div style="margin-top:4px;font-family:Arial, Helvetica, sans-serif;font-size:14px;line-height:20px;color:#5c564c;">${escapeHtml(item.detail)}</div>
        </td>
      </tr>`,
    )
    .join("");

  return `<p style="margin:24px 0 0;font-family:Georgia, 'Times New Roman', serif;font-size:13px;letter-spacing:0.06em;text-transform:uppercase;color:#9a431c;">${escapeHtml(title)}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>`;
}

function layout(input: {
  kicker: string;
  heading: string;
  sections: string[];
  link: string;
  action: string;
  footer: string;
}): string {
  const link = escapeHtml(input.link);
  return `<!DOCTYPE html>
<html lang="de">
  <body style="margin:0;padding:0;background:#f3eee4;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(input.heading)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3eee4;margin:0;padding:0;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
            <tr>
              <td style="padding:0 8px 20px;font-family:Georgia, 'Times New Roman', serif;font-size:20px;line-height:24px;color:#14211c;font-weight:700;">
                Caravamo
              </td>
            </tr>
            <tr>
              <td style="background:#fffdf8;border:1px solid #e4d8c4;border-radius:20px;padding:36px 32px;">
                <p style="margin:0;font-family:Georgia, 'Times New Roman', serif;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#9a431c;">${escapeHtml(input.kicker)}</p>
                <h1 style="margin:12px 0 0;font-family:Georgia, 'Times New Roman', serif;font-size:26px;line-height:34px;font-weight:700;color:#14211c;">${escapeHtml(input.heading)}</h1>
                ${input.sections.join("")}
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 0;">
                  <tr>
                    <td align="center" bgcolor="#9a431c" style="background:#9a431c;border-radius:12px;">
                      <a href="${link}" style="display:inline-block;padding:14px 22px;font-family:Arial, Helvetica, sans-serif;font-size:16px;line-height:20px;font-weight:700;color:#fbf7ef;text-decoration:none;">${escapeHtml(input.action)}</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 8px 0;font-family:Arial, Helvetica, sans-serif;font-size:13px;line-height:20px;color:#5c564c;">
                ${escapeHtml(input.footer)}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export type { SearchMatchSnap };
