import type { Currency, Locale } from "@/i18n/config";

const localeTag: Record<Locale, string> = {
  de: "de-DE",
  en: "en-GB",
  nl: "nl-NL",
  fr: "fr-FR",
};

export function formatMoney(
  cents: number,
  currency: Currency = "EUR",
  locale: Locale = "de",
) {
  return new Intl.NumberFormat(localeTag[locale], {
    style: "currency",
    currency,
  }).format(cents / 100);
}
