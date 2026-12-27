/**
 * Angaben zum Betreiber. Werte kommen aus Umgebungsvariablen, damit keine persönlichen Daten im Repo stehen.
 * Solange Pflichtangaben fehlen, zeigt das Impressum einen deutlichen Hinweis.
 */
export const site = {
  name: "Caravamo",
  claim: "Der Marktplatz für Wohnmobile und Wohnwagen in Deutschland, Österreich und der Schweiz",
  operator: {
    name: process.env.OPERATOR_NAME ?? "",
    representative: process.env.OPERATOR_REPRESENTATIVE ?? "",
    street: process.env.OPERATOR_STREET ?? "",
    city: process.env.OPERATOR_CITY ?? "",
    country: process.env.OPERATOR_COUNTRY ?? "",
    email: process.env.OPERATOR_EMAIL ?? "",
    phone: process.env.OPERATOR_PHONE ?? "",
    vatId: process.env.OPERATOR_VAT_ID ?? "",
    register: process.env.OPERATOR_REGISTER ?? "",
  },
} as const;

export const operatorComplete = Boolean(site.operator.name && site.operator.street && site.operator.city && site.operator.email && site.operator.phone);
