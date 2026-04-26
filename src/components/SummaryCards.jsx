import { formatRs } from "../utils/loanCalc";

/** Renders ~~old~~ new when they differ, or just value when they're the same */
function StrikeNew({ base, next, baseClass, nextClass, fmt = (v) => v }) {
  if (next == null || base === next) {
    return <span className={baseClass}>{fmt(base)}</span>;
  }
  return (
    <span className="flex items-baseline gap-1.5 flex-wrap">
      <span
        className={`line-through text-sm font-medium opacity-50 ${baseClass}`}
      >
        {fmt(base)}
      </span>
      <span className={`font-bold ${nextClass}`}>{fmt(next)}</span>
    </span>
  );
}

function Stat({
  label,
  value,
  icon,
  valueClass = "text-slate-800 dark:text-slate-200",
  cardClass = "border-slate-200 dark:border-slate-700",
  iconBg = "bg-slate-100 dark:bg-slate-700",
  sub,
}) {
  return (
    <div
      className={`bg-white dark:bg-slate-800 rounded-2xl border shadow-sm p-4 flex gap-3 items-start ${cardClass}`}
    >
      {/* Icon bubble */}
      <div
        className={`mt-0.5 w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">
          {label}
        </p>
        <p
          className={`text-base font-bold leading-tight truncate ${valueClass}`}
        >
          {value}
        </p>
        {sub && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

export default function SummaryCards({
  monthlyPayment,
  principalPaid,
  currentBalance,
  yearLoanEnds,
  filteredYearLoanEnds,
  interestPaid,
  totalBaseInterest,
  totalRemaining,
  hasFilters,
  amount,
  filteredMonthly,
  filteredTotalInterest,
  filteredTotalRemaining,
}) {
  const na = <span className="text-slate-300 dark:text-slate-600">—</span>;
  const yearChanged =
    filteredYearLoanEnds != null && filteredYearLoanEnds !== yearLoanEnds;

  return (
    <div className="space-y-3 mb-6">
      {/* Row 1 — principal / balance */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Stat
          label="Monthly Payment"
          value={
            <StrikeNew
              base={monthlyPayment}
              next={hasFilters ? filteredMonthly : null}
              baseClass="text-indigo-700 dark:text-indigo-300"
              nextClass="text-indigo-700 dark:text-indigo-300"
              fmt={formatRs}
            />
          }
          valueClass="text-indigo-700 dark:text-indigo-300"
          cardClass={
            hasFilters
              ? "border-indigo-300 dark:border-indigo-700"
              : "border-indigo-100 dark:border-indigo-900/50"
          }
          iconBg="bg-indigo-50 dark:bg-indigo-900/40"
          icon={
            <svg
              className="w-4 h-4 text-indigo-500 dark:text-indigo-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
        />
        <Stat
          label="Principal Paid"
          value={
            principalPaid != null ? (
              <StrikeNew
                base={principalPaid}
                next={hasFilters ? amount : null}
                baseClass="text-emerald-600 dark:text-emerald-400"
                nextClass="text-emerald-600 dark:text-emerald-400"
                fmt={formatRs}
              />
            ) : (
              na
            )
          }
          valueClass="text-emerald-600 dark:text-emerald-400"
          cardClass="border-emerald-100 dark:border-emerald-900/50"
          iconBg="bg-emerald-50 dark:bg-emerald-900/40"
          sub={principalPaid == null ? "Set a start date" : undefined}
          icon={
            <svg
              className="w-4 h-4 text-emerald-500 dark:text-emerald-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
        />
        <Stat
          label="Balance Remaining"
          value={
            <StrikeNew
              base={currentBalance}
              next={hasFilters ? 0 : null}
              baseClass="text-slate-800 dark:text-slate-200"
              nextClass="text-emerald-600 dark:text-emerald-400"
              fmt={formatRs}
            />
          }
          valueClass="text-slate-800 dark:text-slate-200"
          cardClass={
            hasFilters
              ? "border-emerald-100 dark:border-emerald-900/50"
              : "border-slate-200 dark:border-slate-700"
          }
          iconBg={
            hasFilters
              ? "bg-emerald-50 dark:bg-emerald-900/40"
              : "bg-slate-100 dark:bg-slate-700"
          }
          icon={
            <svg
              className="w-4 h-4 text-slate-500 dark:text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
              />
            </svg>
          }
        />
      </div>

      {/* Row 2 — interest / timeline */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Stat
          label="Year Loan Ends"
          value={
            yearChanged ? (
              <span className="flex items-baseline gap-2">
                <span className="line-through text-slate-400 dark:text-slate-500 text-sm font-medium">
                  {yearLoanEnds}
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 text-base font-bold">
                  {filteredYearLoanEnds}
                </span>
              </span>
            ) : (
              yearLoanEnds
            )
          }
          valueClass="text-slate-800 dark:text-slate-200"
          cardClass={
            yearChanged
              ? "border-emerald-200 dark:border-emerald-800"
              : "border-slate-200 dark:border-slate-700"
          }
          iconBg={
            yearChanged
              ? "bg-emerald-50 dark:bg-emerald-900/40"
              : "bg-slate-100 dark:bg-slate-700"
          }
          icon={
            <svg
              className={`w-4 h-4 ${yearChanged ? "text-emerald-500 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          }
        />
        <Stat
          label="Interest Paid"
          value={
            interestPaid != null ? (
              <StrikeNew
                base={interestPaid}
                next={hasFilters ? filteredTotalInterest : null}
                baseClass="text-rose-500 dark:text-rose-400"
                nextClass="text-rose-500 dark:text-rose-400"
                fmt={formatRs}
              />
            ) : (
              na
            )
          }
          valueClass="text-rose-500 dark:text-rose-400"
          cardClass="border-rose-100 dark:border-rose-900/50"
          iconBg="bg-rose-50 dark:bg-rose-900/40"
          sub={
            interestPaid == null
              ? "Set a start date"
              : totalBaseInterest > 0
                ? `${formatRs(interestPaid)} / ${formatRs(totalBaseInterest)} total`
                : undefined
          }
          icon={
            <svg
              className="w-4 h-4 text-rose-500 dark:text-rose-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z"
              />
            </svg>
          }
        />
        <Stat
          label="Total Remaining"
          value={
            <StrikeNew
              base={totalRemaining}
              next={hasFilters ? filteredTotalRemaining : null}
              baseClass="text-orange-600 dark:text-orange-400"
              nextClass="text-orange-600 dark:text-orange-400"
              fmt={formatRs}
            />
          }
          valueClass="text-orange-600 dark:text-orange-400"
          cardClass="border-orange-100 dark:border-orange-900/50"
          iconBg="bg-orange-50 dark:bg-orange-900/40"
          sub="Principal + interest"
          icon={
            <svg
              className="w-4 h-4 text-orange-500 dark:text-orange-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
        />
      </div>
    </div>
  );
}
