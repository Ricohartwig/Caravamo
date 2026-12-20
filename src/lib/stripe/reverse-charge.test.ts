import { describe, expect, it } from "vitest";
import { decideReverseCharge } from "@/lib/stripe/reverse-charge";

describe("decideReverseCharge", () => {
  it("wendet Reverse-Charge für AT mit gültiger USt-IdNr. an", () => {
    const result = decideReverseCharge({
      sellerCountry: "DE",
      buyerCountry: "AT",
      vatId: "ATU12345678",
      viesValid: true,
    });
    expect(result.reverseCharge).toBe(true);
    expect(result.vatRateBps).toBe(0);
  });

  it("berechnet 19 % ohne gültige VIES-Prüfung", () => {
    const result = decideReverseCharge({
      sellerCountry: "DE",
      buyerCountry: "NL",
      vatId: "NL123",
      viesValid: false,
    });
    expect(result.reverseCharge).toBe(false);
    expect(result.vatRateBps).toBe(1900);
  });
});
