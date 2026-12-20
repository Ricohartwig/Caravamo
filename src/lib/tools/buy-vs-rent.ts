export type BuyVsRentInput = {
  purchaseCents: number;
  years: number;
  residualPercent: number;
  taxPerYearCents: number;
  insurancePerYearCents: number;
  parkingPerYearCents: number;
  maintenancePerYearCents: number;
  rentalDaysPerYear: number;
  rentalPricePerDayCents: number;
};

export function compareBuyVsRent(input: BuyVsRentInput) {
  const years = Math.max(1, input.years);
  const residual = Math.round(input.purchaseCents * (input.residualPercent / 100));
  const depreciation = Math.max(0, input.purchaseCents - residual);
  const holding =
    (input.taxPerYearCents +
      input.insurancePerYearCents +
      input.parkingPerYearCents +
      input.maintenancePerYearCents) *
    years;
  const buyTotal = depreciation + holding;
  const rentTotal = input.rentalDaysPerYear * input.rentalPricePerDayCents * years;
  return {
    buyTotalCents: buyTotal,
    rentTotalCents: rentTotal,
    depreciationCents: depreciation,
    holdingCents: holding,
    cheaper: buyTotal === rentTotal ? "gleich" : buyTotal < rentTotal ? "kauf" : "miete",
    differenceCents: Math.abs(buyTotal - rentTotal),
  };
}
