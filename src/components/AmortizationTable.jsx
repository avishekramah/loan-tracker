import { useEffect, useRef } from "react";
import { formatRs } from "../utils/loanCalc";

const HEADERS = [
  "#",
  "Month",
  "Payment",
  "Principal",
  "Interest",
  "Remaining Balance",
];

export default function AmortizationTable({ rows, todayYearMonth }) {
  const totalRows = rows.length;
  const scrollRef = useRef(null);
  const headerRef = useRef(null);
  const currentRowRef = useRef(null);

  // Scroll so the current month row appears just below the sticky header
  useEffect(() => {
    if (currentRowRef.current && scrollRef.current && headerRef.current) {
      const headerHeight = headerRef.current.offsetHeight;
      scrollRef.current.scrollTop =
        currentRowRef.current.offsetTop - headerHeight;
    }
  }, [rows, todayYearMonth]);

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead
            ref={headerRef}
            className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700"
          >
            <tr>
              {HEADERS.map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => {
              const isLast = idx === totalRows - 1;
              const isPaid = todayYearMonth && row.yearMonth < todayYearMonth;
              const isCurrent =
                todayYearMonth && row.yearMonth === todayYearMonth;
              return (
                <tr
                  key={row.month}
                  ref={isCurrent ? currentRowRef : null}
                  className={`border-b border-slate-100 dark:border-slate-700/50 transition-colors ${
                    isLast
                      ? "bg-emerald-50 dark:bg-emerald-900/20"
                      : isCurrent
                        ? "bg-indigo-50 dark:bg-indigo-900/20"
                        : isPaid
                          ? "opacity-50"
                          : idx % 2 === 0
                            ? "bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                            : "bg-slate-50/60 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-700/50"
                  }`}
                >
                  <td className="px-4 py-2.5 text-slate-400 dark:text-slate-500 text-xs tabular-nums">
                    {row.month}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      {/* Paid checkmark */}
                      {isPaid && (
                        <svg
                          className="w-3.5 h-3.5 text-emerald-500 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                      {/* Current month dot */}
                      {isCurrent && (
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                      )}
                      {row.monthLabel}
                      {row.hasExtra && (
                        <span className="text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded-full">
                          +extra
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-slate-800 dark:text-slate-200 font-medium tabular-nums">
                    {formatRs(row.payment)}
                  </td>
                  <td className="px-4 py-2.5 text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {formatRs(row.principal)}
                  </td>
                  <td className="px-4 py-2.5 text-rose-500 dark:text-rose-400 tabular-nums">
                    {formatRs(row.interest)}
                  </td>
                  <td
                    className={`px-4 py-2.5 font-semibold tabular-nums ${
                      isLast
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-800 dark:text-slate-200"
                    }`}
                  >
                    {formatRs(row.balance)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
