/**
 * FilterDrawer — a slide-in side panel for extra payment options.
 *
 * REACT 19 / PATTERN NOTES
 * ─────────────────────────────────────────────────────────────────────────────
 * Props instead of internal state:
 *   The drawer is "controlled" — it holds no payment state itself.
 *   All values (extraMonthly, extraYearly) and their setters come from the
 *   parent (SchedulePage). This is the "lift state up" pattern:
 *     - Drawer: renders inputs, calls onChange callbacks
 *     - SchedulePage: owns state, recalculates the table on every change
 *   This is cleaner than putting state inside and trying to "bubble up" results.
 *
 * useEffect for click-outside:
 *   We attach a mousedown listener to the document when the drawer is open and
 *   clean it up when it closes. The return value of useEffect is the cleanup
 *   function — React runs it before the next effect and on unmount.
 *
 * Transition trick (CSS class toggle):
 *   Instead of conditionally rendering the drawer (which loses the CSS
 *   transition), we always render it but toggle `translate-x-full` to slide
 *   it off-screen. When `isOpen=true` we remove that class so it slides in.
 *   This is a common pattern: keep the element in the DOM, animate with classes.
 */

import { useEffect, useRef } from "react";

export default function FilterDrawer({
  isOpen,
  onClose,
  onOpen,
  hasFilters,
  extraMonthly,
  setExtraMonthly,
  extraYearly,
  setExtraYearly,
  extraIntervalAmt,
  setExtraIntervalAmt,
  extraInterval,
  setExtraInterval,
  onSavePreset,
}) {
  const drawerRef = useRef(null);

  // Close drawer when clicking outside of it
  useEffect(() => {
    if (!isOpen) return;

    function handleClick(e) {
      if (drawerRef.current && !drawerRef.current.contains(e.target)) {
        onClose();
      }
    }

    document.addEventListener("mousedown", handleClick);
    // Cleanup: remove listener when drawer closes or component unmounts
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen, onClose]);

  const hasAnyExtra =
    Number(extraMonthly) > 0 ||
    Number(extraYearly) > 0 ||
    (Number(extraIntervalAmt) > 0 && Number(extraInterval) > 0);

  function handleReset() {
    setExtraMonthly("");
    setExtraYearly("");
    setExtraIntervalAmt("");
    setExtraInterval("");
  }

  return (
    <>
      {/* Backdrop — only visible when drawer is open */}
      <div
        className={`fixed inset-0 bg-black/30 dark:bg-black/50 z-30 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        ref={drawerRef}
        className={`fixed top-0 right-0 h-screen w-80 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-2xl z-40 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Tab button — sticks out to the left of the drawer and slides with it */}
        <button
          onClick={isOpen ? onClose : onOpen}
          title={isOpen ? "Close" : "Extra Payments"}
          className={`absolute right-full top-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 px-2 py-4 rounded-l-xl border-y border-l shadow-md transition-colors ${
            hasFilters && !isOpen
              ? "bg-emerald-500 border-emerald-600 text-white"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400"
          }`}
        >
          {isOpen ? (
            /* Chevron-right: indicates clicking closes/pushes drawer back */
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          ) : (
            /* Sliders icon */
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
              />
            </svg>
          )}
          <span
            className="text-[11px] font-semibold tracking-wide"
            style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
          >
            {isOpen ? "Close" : "Extra Payments"}
          </span>
          {hasFilters && !isOpen && (
            <span className="w-1.5 h-1.5 rounded-full bg-white opacity-80" />
          )}
        </button>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
              Extra Payments
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              See how paying more reduces your loan
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition"
            aria-label="Close filters"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-6 space-y-6">
          {/* Extra monthly */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Extra Monthly Payment
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Added on top of your regular payment every month.
            </p>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-sm font-semibold select-none pointer-events-none">
                Rs
              </span>
              <input
                type="number"
                min="0"
                step="100"
                value={extraMonthly}
                onChange={(e) => setExtraMonthly(e.target.value)}
                placeholder="0"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition"
              />
            </div>
          </div>

          {/* Extra yearly lump sum */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Yearly Lump Sum
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              A one-off extra payment applied at the end of every 12th month
              (year anniversary).
            </p>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-sm font-semibold select-none pointer-events-none">
                Rs
              </span>
              <input
                type="number"
                min="0"
                step="1000"
                value={extraYearly}
                onChange={(e) => setExtraYearly(e.target.value)}
                placeholder="0"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition"
              />
            </div>
          </div>

          {/* Interval payment */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Interval Payment
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              A lump sum applied every N months (e.g. Rs 5,000 every 3 months).
            </p>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-sm font-semibold select-none pointer-events-none">
                  Rs
                </span>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={extraIntervalAmt}
                  onChange={(e) => setExtraIntervalAmt(e.target.value)}
                  placeholder="Amount"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition"
                />
              </div>
              <div className="relative w-24">
                <input
                  type="number"
                  min="1"
                  max="60"
                  step="1"
                  value={extraInterval}
                  onChange={(e) => setExtraInterval(e.target.value)}
                  placeholder="Months"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-xs pointer-events-none">
                  mo
                </span>
              </div>
            </div>
          </div>

          {/* Active summary */}
          {hasAnyExtra && (
            <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
                Active extra payments
              </p>
              {Number(extraMonthly) > 0 && (
                <p className="text-sm text-emerald-800 dark:text-emerald-300">
                  + Rs {Number(extraMonthly).toLocaleString()} / month
                </p>
              )}
              {Number(extraYearly) > 0 && (
                <p className="text-sm text-emerald-800 dark:text-emerald-300">
                  + Rs {Number(extraYearly).toLocaleString()} / year
                </p>
              )}
              {Number(extraIntervalAmt) > 0 && Number(extraInterval) > 0 && (
                <p className="text-sm text-emerald-800 dark:text-emerald-300">
                  + Rs {Number(extraIntervalAmt).toLocaleString()} every{" "}
                  {extraInterval} month{Number(extraInterval) !== 1 ? "s" : ""}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer — always visible; buttons disabled when no values entered */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-700 space-y-2 shrink-0">
          <button
            onClick={onSavePreset}
            disabled={!hasAnyExtra}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
              />
            </svg>
            Save Preset
          </button>
          <button
            onClick={handleReset}
            disabled={!hasAnyExtra}
            className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Reset extra payments
          </button>
        </div>
      </aside>
    </>
  );
}
