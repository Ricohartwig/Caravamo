export function estimateMonthlyRate(input: {
  priceCents: number;
  downPaymentCents: number;
  months: number;
  balloonCents: number;
  annualRate?: number;
}): number | null {
  const principal = input.priceCents - input.downPaymentCents;
  if (principal <= 0 || input.months <= 0) return null;
  const monthlyRate = (input.annualRate ?? 0.059) / 12;
  const balloon = Math.min(input.balloonCents, principal);
  const financed = principal - balloon / (1 + monthlyRate) ** input.months;
  if (monthlyRate === 0) return Math.round(financed / input.months);
  const payment =
    (financed * monthlyRate) / (1 - (1 + monthlyRate) ** -input.months);
  return Math.round(payment);
}
