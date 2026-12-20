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

export type AmortizationRow = {
  month: number;
  paymentCents: number;
  interestCents: number;
  principalCents: number;
  balanceCents: number;
};

export function buildAmortizationSchedule(input: {
  priceCents: number;
  downPaymentCents: number;
  months: number;
  balloonCents: number;
  annualRate?: number;
}): { monthlyCents: number | null; totalCents: number | null; rows: AmortizationRow[] } {
  const monthly = estimateMonthlyRate(input);
  if (monthly == null) return { monthlyCents: null, totalCents: null, rows: [] };

  const monthlyRate = (input.annualRate ?? 0.059) / 12;
  const principal = input.priceCents - input.downPaymentCents;
  const balloon = Math.min(input.balloonCents, principal);
  let balance = principal;
  const rows: AmortizationRow[] = [];

  for (let month = 1; month <= input.months; month += 1) {
    const interest = Math.round(balance * monthlyRate);
    const isLast = month === input.months;
    const payment = isLast ? balance + interest : monthly;
    const principalPaid = Math.min(balance, Math.max(0, payment - interest));
    balance = Math.max(0, balance - principalPaid);
    rows.push({
      month,
      paymentCents: payment,
      interestCents: interest,
      principalCents: principalPaid,
      balanceCents: balance,
    });
  }

  if (balloon > 0 && rows.length > 0) {
    const last = rows[rows.length - 1];
    last.paymentCents += balloon;
    last.principalCents += Math.min(balloon, last.balanceCents + balloon);
    last.balanceCents = 0;
  }

  const totalCents =
    input.downPaymentCents + rows.reduce((sum, row) => sum + row.paymentCents, 0);
  return { monthlyCents: monthly, totalCents, rows };
}
