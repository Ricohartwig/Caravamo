export type ReverseChargeInput = {
  sellerCountry: string;
  buyerCountry: string;
  vatId: string | null;
  viesValid: boolean;
};

export type ReverseChargeResult = {
  reverseCharge: boolean;
  vatRateBps: number;
  note: string;
};

const EU_REVERSE_COUNTRIES = new Set(["AT", "NL", "CH"]);

export function normalizeVatId(vatId: string | null): string | null {
  if (!vatId) return null;
  const cleaned = vatId.replace(/\s+/g, "").toUpperCase();
  return cleaned.length >= 4 ? cleaned : null;
}

export function decideReverseCharge(input: ReverseChargeInput): ReverseChargeResult {
  const buyer = input.buyerCountry.toUpperCase();
  const seller = input.sellerCountry.toUpperCase();
  const vatId = normalizeVatId(input.vatId);

  if (seller === "DE" && buyer === "DE") {
    return { reverseCharge: false, vatRateBps: 1900, note: "Inländischer Umsatz mit 19 % USt." };
  }

  if (seller === "DE" && EU_REVERSE_COUNTRIES.has(buyer) && vatId && input.viesValid) {
    return {
      reverseCharge: true,
      vatRateBps: 0,
      note: `Reverse-Charge für ${buyer} mit geprüfter USt-IdNr. ${vatId}.`,
    };
  }

  if (seller === "DE" && EU_REVERSE_COUNTRIES.has(buyer)) {
    return {
      reverseCharge: false,
      vatRateBps: 1900,
      note: "USt-IdNr. fehlt oder ist nicht VIES-gültig. Es gilt der deutsche Satz.",
    };
  }

  return { reverseCharge: false, vatRateBps: 1900, note: "Standardbesteuerung." };
}
