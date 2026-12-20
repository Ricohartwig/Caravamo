import { describe, expect, it } from "vitest";
import { scoreListingFraud } from "@/lib/admin/fraud";

describe("scoreListingFraud", () => {
  it("wertet Preisabstand und doppelten phash", () => {
    const result = scoreListingFraud({
      priceCents: 6000,
      seriesAverageCents: 10000,
      duplicatePhashOtherAccount: true,
      foreignIp: false,
      contactInPhoto: false,
    });
    expect(result.score).toBeGreaterThanOrEqual(75);
    expect(result.reasons.some((reason) => reason.includes("35 %"))).toBe(true);
    expect(result.reasons.some((reason) => reason.includes("phash"))).toBe(true);
  });
});
