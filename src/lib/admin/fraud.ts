export type FraudInput = {
  priceCents: number | null;
  seriesAverageCents: number | null;
  duplicatePhashOtherAccount: boolean;
  foreignIp: boolean;
  contactInPhoto: boolean;
};

export type FraudResult = {
  score: number;
  reasons: string[];
};

export function scoreListingFraud(input: FraudInput): FraudResult {
  const reasons: string[] = [];
  let score = 0;

  if (
    input.priceCents != null &&
    input.seriesAverageCents != null &&
    input.seriesAverageCents > 0 &&
    input.priceCents < input.seriesAverageCents * 0.65
  ) {
    score += 40;
    reasons.push("Preis liegt mehr als 35 % unter dem Baureihen-Durchschnitt.");
  }
  if (input.duplicatePhashOtherAccount) {
    score += 35;
    reasons.push("Gleicher Bild-phash auf einem anderen Konto.");
  }
  if (input.foreignIp) {
    score += 15;
    reasons.push("Auslands-IP oder verdächtiges Zugriffsmuster.");
  }
  if (input.contactInPhoto) {
    score += 25;
    reasons.push("IBAN oder Kontaktdaten im Foto.");
  }

  return { score: Math.min(100, score), reasons };
}
