export function calcMonthlyPayment(principal, annualRate, years) {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  if (r === 0) return principal / n;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

/**
 * calcAmortization — builds a row-by-row repayment schedule.
 *
 * Extra payment options (both optional, default 0):
 *   extraMonthly       — added to EVERY monthly payment (on top of the base payment)
 *   extraYearly        — lump-sum applied once per year at the END of month 12, 24, 36…
 *   extraIntervalAmt   — lump-sum applied once every `extraInterval` months
 *   extraInterval      — interval in months for extraIntervalAmt (default 0 = disabled)
 *
 * When extra payments are applied the loan pays off BEFORE n months, so the
 * loop exits early. The final row clamps balance to 0 and adjusts the last
 * payment to avoid overpaying.
 */
export function calcAmortization(
  principal,
  annualRate,
  years,
  {
    extraMonthly = 0,
    extraYearly = 0,
    extraIntervalAmt = 0,
    extraInterval = 0,
    startDate = null,
  } = {},
) {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  const basePayment = calcMonthlyPayment(principal, annualRate, years);

  const rows = [];
  let balance = principal;
  // Use provided startDate or fall back to today
  const start = startDate ? new Date(startDate) : new Date();

  for (let i = 1; i <= n; i++) {
    if (balance <= 0) break;

    const interest = balance * r;
    const principalFromBase = basePayment - interest;

    // Total extra principal this month: regular extra + yearly lump sum on anniversary months
    const lumpSum = extraYearly > 0 && i % 12 === 0 ? extraYearly : 0;
    const intervalLump =
      extraIntervalAmt > 0 && extraInterval > 0 && i % extraInterval === 0
        ? extraIntervalAmt
        : 0;
    const totalExtra = extraMonthly + lumpSum + intervalLump;

    // Cap total payment so we never overpay on the last month
    const extraCapped = Math.min(totalExtra, balance - principalFromBase);
    const principalPaid = principalFromBase + Math.max(0, extraCapped);
    const totalPayment = basePayment + Math.max(0, extraCapped);

    balance = Math.max(0, balance - principalPaid);

    const date = new Date(start.getFullYear(), start.getMonth() + i - 1, 1);
    const monthLabel = date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
    // YYYY-MM string for easy past/present/future comparison
    const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

    rows.push({
      month: i,
      monthLabel,
      yearMonth,
      payment: totalPayment,
      principal: principalPaid,
      interest,
      balance,
      hasExtra: totalExtra > 0,
    });

    if (balance === 0) break;
  }

  return rows;
}

export function formatRs(amount) {
  return (
    "Rs " +
    amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
