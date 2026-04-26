import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLoan } from "../context/LoanContext";
import {
  calcMonthlyPayment,
  calcAmortization,
  formatRs,
} from "../utils/loanCalc";
import SummaryCards from "../components/SummaryCards";
import AmortizationTable from "../components/AmortizationTable";
import Navbar from "../components/Navbar";
import FilterDrawer from "../components/FilterDrawer";

export default function SchedulePage() {
  const { loan } = useLoan();
  const navigate = useNavigate();

  // Extra payment filter state — owned here, passed down to the drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [extraMonthly, setExtraMonthly] = useState("");
  const [extraYearly, setExtraYearly] = useState("");
  const [extraIntervalAmt, setExtraIntervalAmt] = useState("");
  const [extraInterval, setExtraInterval] = useState("");
  const hasFilters =
    Number(extraMonthly) > 0 ||
    Number(extraYearly) > 0 ||
    (Number(extraIntervalAmt) > 0 && Number(extraInterval) > 0);

  // Presets — array of { id, monthly, yearly }
  const [presets, setPresets] = useState([]);

  // Derive the active preset: normalise both sides to numbers to avoid "" vs 0 mismatch
  const activePreset =
    presets.find(
      (p) =>
        p.monthly === (Number(extraMonthly) || 0) &&
        p.yearly === (Number(extraYearly) || 0) &&
        p.intervalAmt === (Number(extraIntervalAmt) || 0) &&
        p.interval === (Number(extraInterval) || 0),
    ) ?? null;

  // Build human-readable preset label from its values
  function presetLabel(p) {
    const parts = [];
    if (p.monthly > 0) parts.push(`Rs ${p.monthly.toLocaleString()}/mo`);
    if (p.yearly > 0) parts.push(`Rs ${p.yearly.toLocaleString()}/yr`);
    if (p.intervalAmt > 0 && p.interval > 0)
      parts.push(`Rs ${p.intervalAmt.toLocaleString()} every ${p.interval}mo`);
    return parts.join(" + ");
  }

  function handleSavePreset() {
    const monthly = Number(extraMonthly) || 0;
    const yearly = Number(extraYearly) || 0;
    const intervalAmt = Number(extraIntervalAmt) || 0;
    const interval = Number(extraInterval) || 0;
    if (!monthly && !yearly && !(intervalAmt && interval)) return;
    // Prevent duplicate presets
    const isDuplicate = presets.some(
      (p) =>
        p.monthly === monthly &&
        p.yearly === yearly &&
        p.intervalAmt === intervalAmt &&
        p.interval === interval,
    );
    if (isDuplicate) {
      setDrawerOpen(false);
      return;
    }
    setPresets((prev) => [
      ...prev,
      { id: Date.now(), monthly, yearly, intervalAmt, interval },
    ]);
    setDrawerOpen(false);
  }

  function handleApplyPreset(preset) {
    // Toggle: if this preset is already active, clear the filters
    if (activePreset?.id === preset.id) {
      setExtraMonthly("");
      setExtraYearly("");
      setExtraIntervalAmt("");
      setExtraInterval("");
    } else {
      setExtraMonthly(preset.monthly ? String(preset.monthly) : "");
      setExtraYearly(preset.yearly ? String(preset.yearly) : "");
      setExtraIntervalAmt(preset.intervalAmt ? String(preset.intervalAmt) : "");
      setExtraInterval(preset.interval ? String(preset.interval) : "");
    }
  }

  if (!loan) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
        <Navbar />
        <div className="flex flex-col items-center justify-center h-[calc(100vh-57px)] gap-4 text-center px-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center mb-2">
            <svg
              className="w-8 h-8 text-indigo-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            No loan configured yet
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs">
            Head over to Setup to enter your loan details and generate a
            repayment schedule.
          </p>
          <button
            onClick={() => navigate("/setup")}
            className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
          >
            Go to Setup
          </button>
        </div>
      </div>
    );
  }

  const { amount, rate, years, startDate } = loan;
  const monthly = calcMonthlyPayment(amount, rate, years);

  // Today as YYYY-MM for paid/current comparisons
  const now = new Date();
  const todayYearMonth = startDate
    ? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
    : null;

  // Base schedule (no extras) — used for savings comparison
  const baseRows = calcAmortization(amount, rate, years, { startDate });
  const baseTotalCost = monthly * baseRows.length;
  const totalBaseInterest = baseTotalCost - amount;

  // Filtered schedule with extra payments applied
  const rows = calcAmortization(amount, rate, years, {
    extraMonthly: Number(extraMonthly) || 0,
    extraYearly: Number(extraYearly) || 0,
    extraIntervalAmt: Number(extraIntervalAmt) || 0,
    extraInterval: Number(extraInterval) || 0,
    startDate,
  });

  // Split BASE rows into paid vs remaining — stats always reflect the original loan
  const basePaidRows = todayYearMonth
    ? baseRows.filter((r) => r.yearMonth < todayYearMonth)
    : [];
  const baseRemainingRows = todayYearMonth
    ? baseRows.filter((r) => r.yearMonth >= todayYearMonth)
    : baseRows;

  // Row 1 stats (static — always base loan)
  const principalPaid = startDate
    ? basePaidRows.reduce((s, r) => s + r.principal, 0)
    : null;
  const currentBalance =
    basePaidRows.length > 0
      ? basePaidRows[basePaidRows.length - 1].balance
      : amount;

  // Row 2 stats (static — always base loan)
  const baseLastRow = baseRows[baseRows.length - 1];
  const yearLoanEnds = baseLastRow
    ? new Date(baseLastRow.yearMonth + "-01").getFullYear()
    : new Date().getFullYear() + years;
  // Filtered end year — only differs when extra payments shorten the loan
  const filteredLastRow = rows[rows.length - 1];
  const filteredYearLoanEnds = filteredLastRow
    ? new Date(filteredLastRow.yearMonth + "-01").getFullYear()
    : yearLoanEnds;
  const interestPaid = startDate
    ? basePaidRows.reduce((s, r) => s + r.interest, 0)
    : null;
  const totalRemaining = baseRemainingRows.reduce((s, r) => s + r.payment, 0);

  // Filtered card values — used only when hasFilters
  const filteredMonthly = monthly + (Number(extraMonthly) || 0);
  const filteredRemainingRows = todayYearMonth
    ? rows.filter((r) => r.yearMonth >= todayYearMonth)
    : rows;
  const filteredTotalRemaining = filteredRemainingRows.reduce(
    (s, r) => s + r.payment,
    0,
  );

  // Totals for savings banner (filtered)
  const totalCost = rows.reduce((s, r) => s + r.payment, 0);
  const totalInterest = totalCost - amount;

  // Savings vs baseline
  const interestSaved = hasFilters ? baseTotalCost - amount - totalInterest : 0;
  const monthsSaved = hasFilters ? baseRows.length - rows.length : 0;
  // Filtered loan duration broken into years + remaining months
  const filteredTotalMonths = rows.length;
  const filteredYears = Math.floor(filteredTotalMonths / 12);
  const filteredRemMonths = filteredTotalMonths % 12;
  const filteredDurationLabel = [
    filteredYears > 0
      ? `${filteredYears} yr${filteredYears !== 1 ? "s" : ""}`
      : "",
    filteredRemMonths > 0 ? `${filteredRemMonths} mo` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-slate-50 dark:bg-slate-900">
      <Navbar />

      <FilterDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onOpen={() => setDrawerOpen(true)}
        hasFilters={hasFilters}
        extraMonthly={extraMonthly}
        setExtraMonthly={setExtraMonthly}
        extraYearly={extraYearly}
        setExtraYearly={setExtraYearly}
        extraIntervalAmt={extraIntervalAmt}
        setExtraIntervalAmt={setExtraIntervalAmt}
        extraInterval={extraInterval}
        setExtraInterval={setExtraInterval}
        onSavePreset={handleSavePreset}
      />

      {/* Main — fills remaining viewport height, no page scroll */}
      <main className="flex-1 min-h-0 flex flex-col max-w-5xl w-full mx-auto px-4 sm:px-6 py-6">
        {/* Page header */}
        <div className="flex items-start justify-between mb-4 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Repayment Schedule
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {formatRs(amount)} &middot; {rate}% annual interest &middot;{" "}
              {years} {years === 1 ? "year" : "years"} &middot;{" "}
              {hasFilters && rows.length !== baseRows.length ? (
                <>
                  <span className="line-through opacity-50">
                    {baseRows.length}
                  </span>{" "}
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    {rows.length}
                  </span>
                </>
              ) : (
                rows.length
              )}{" "}
              payments
            </p>
          </div>

          {/* Right side: preset pills */}
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {/* Saved preset pills — active preset floats to the top */}
            {[...presets]
              .sort((a, b) =>
                activePreset?.id === a.id
                  ? -1
                  : activePreset?.id === b.id
                    ? 1
                    : 0,
              )
              .map((preset) => {
                const isActive = activePreset?.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleApplyPreset(preset)}
                    title={
                      isActive ? "Click to clear this filter" : "Click to apply"
                    }
                    className={`group inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                      isActive
                        ? "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700 hover:border-indigo-700"
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-400 dark:hover:border-indigo-500"
                    }`}
                  >
                    {presetLabel(preset)}
                    {isActive && (
                      <svg
                        className="w-3 h-3 opacity-70 group-hover:opacity-100"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    )}
                  </button>
                );
              })}
          </div>
        </div>

        {/* Savings banner — shrink-0 so it never pushes the table */}
        {hasFilters && monthsSaved > 0 && (
          <div className="mb-4 shrink-0 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl px-5 py-3 flex items-center gap-4">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center shrink-0">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            </div>
            {/* Stat: interest saved */}
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-500">
                Interest Saved
              </span>
              <span className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                {formatRs(interestSaved)}
              </span>
            </div>
            <div className="w-px h-8 bg-emerald-200 dark:bg-emerald-700 shrink-0" />
            {/* Stat: new payoff duration */}
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-500">
                Paid Off In
              </span>
              <span className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                {filteredDurationLabel}
              </span>
            </div>
            <div className="w-px h-8 bg-emerald-200 dark:bg-emerald-700 shrink-0" />
            {/* Stat: months cut */}
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-500">
                Time Saved
              </span>
              <span className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                {monthsSaved} month{monthsSaved !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        )}

        <div className="shrink-0">
          <SummaryCards
            monthlyPayment={monthly}
            principalPaid={principalPaid}
            currentBalance={currentBalance}
            yearLoanEnds={yearLoanEnds}
            filteredYearLoanEnds={filteredYearLoanEnds}
            interestPaid={interestPaid}
            totalBaseInterest={totalBaseInterest}
            totalRemaining={totalRemaining}
            hasFilters={hasFilters}
            amount={amount}
            filteredMonthly={filteredMonthly}
            filteredTotalInterest={totalInterest}
            filteredTotalRemaining={filteredTotalRemaining}
          />
        </div>

        {/* Table — fills all remaining space */}
        <div className="flex-1 min-h-0">
          <AmortizationTable rows={rows} todayYearMonth={todayYearMonth} />
        </div>
      </main>
    </div>
  );
}
