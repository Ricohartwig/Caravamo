export const locales = ["de", "en", "nl", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "de";
export const activeLocales: Locale[] = ["de"];

export const currencies = ["EUR", "CHF"] as const;
export type Currency = (typeof currencies)[number];
