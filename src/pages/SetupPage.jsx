import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLoan } from "../context/LoanContext";
import { calcMonthlyPayment, formatRs } from "../utils/loanCalc";
import Navbar from "../components/Navbar";

export default function SetupPage() {
  const { loan, setLoan } = useLoan();
  const navigate = useNavigate();

  const [amount, setAmount] = useState(loan?.amount ?? "");
  const [rate, setRate] = useState(loan?.rate ?? "");
  const [years, setYears] = useState(loan?.years ?? "");
  const [startDate, setStartDate] = useState(loan?.startDate ?? "");
  const [errors, setErrors] = useState({});

  const preview =
    amount &&
    rate &&
    years &&
    Number(amount) > 0 &&
    Number(rate) > 0 &&
    Number(years) > 0
      ? calcMonthlyPayment(Number(amount), Number(rate), Number(years))
      : null;

  function validate() {
    const errs = {};
    if (!amount || Number(amount) <= 0)
      errs.amount = "Enter a valid loan amount";
    if (!rate || Number(rate) <= 0 || Number(rate) > 15)
      errs.rate = "Enter a rate between 0.1% and 15%";
    if (!years || Number(years) < 1 || Number(years) > 30)
      errs.years = "Enter a term between 1 and 30 years";
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setLoan({
      amount: Number(amount),
      rate: Number(rate),
      years: Number(years),
      startDate: startDate || null,
    });
    navigate("/schedule");
  }

  const inputBase =
    "w-full py-3 rounded-xl border text-slate-900 dark:text-slate-100 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500";
  const inputNormal =
    "border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-500";
  const inputError =
    "border-red-400 bg-red-50 dark:border-red-500 dark:bg-red-900/20";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navbar />
      <div className="flex items-center justify-center p-4 py-10">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Loan Setup
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
              Enter your loan details to generate the repayment schedule
            </p>
          </div>

          {/* Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Loan Amount */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Loan Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-semibold text-sm select-none pointer-events-none">
                    Rs
                  </span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setErrors((p) => ({ ...p, amount: "" }));
                    }}
                    placeholder="200,000"
                    min="1"
                    className={`${inputBase} pl-10 pr-4 ${errors.amount ? inputError : inputNormal}`}
                  />
                </div>
                {errors.amount && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.amount}</p>
                )}
              </div>

              {/* Interest Rate */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Annual Interest Rate
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={rate}
                      onChange={(e) => {
                        setRate(e.target.value);
                        setErrors((p) => ({ ...p, rate: "" }));
                      }}
                      min="0"
                      max="15"
                      step="0.1"
                      className="w-16 text-center py-1 px-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm font-semibold text-indigo-700 dark:text-indigo-300 outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">
                      %
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="0.1"
                  value={rate || 0}
                  onChange={(e) => {
                    setRate(e.target.value);
                    setErrors((p) => ({ ...p, rate: "" }));
                  }}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer bg-slate-200 dark:bg-slate-600 accent-indigo-600"
                />
                <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 mt-1">
                  <span>0%</span>
                  <span>7.5%</span>
                  <span>15%</span>
                </div>
                {errors.rate && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.rate}</p>
                )}
              </div>

              {/* Loan Term */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Loan Term{" "}
                  <span className="font-normal text-slate-400 dark:text-slate-500">
                    (years)
                  </span>
                </label>
                <input
                  type="number"
                  value={years}
                  onChange={(e) => {
                    setYears(e.target.value);
                    setErrors((p) => ({ ...p, years: "" }));
                  }}
                  placeholder="e.g. 20"
                  min="1"
                  max="30"
                  className={`${inputBase} px-4 ${errors.years ? inputError : inputNormal}`}
                />
                {errors.years && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.years}</p>
                )}
              </div>

              {/* Loan Start Date — optional */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Loan Start Date{" "}
                  <span className="font-normal text-slate-400 dark:text-slate-500">
                    (optional)
                  </span>
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={`${inputBase} px-4 ${inputNormal}`}
                />
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                  Used to mark payments as paid on the schedule.
                </p>
              </div>

              {/* Live Preview */}
              {preview !== null && (
                <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 rounded-xl px-4 py-3 flex items-center justify-between">
                  <span className="text-sm text-indigo-600 dark:text-indigo-300 font-medium">
                    Monthly payment
                  </span>
                  <span className="text-lg font-bold text-indigo-700 dark:text-indigo-200">
                    {formatRs(preview)}
                  </span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-semibold py-3 rounded-xl transition text-sm flex items-center justify-center gap-2 mt-2"
              >
                View Repayment Schedule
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
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
