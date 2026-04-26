import { createContext, useContext, useState } from "react";

const LoanContext = createContext(null);

export function LoanProvider({ children }) {
  const [loan, setLoan] = useState(null);

  return (
    <LoanContext.Provider value={{ loan, setLoan }}>
      {children}
    </LoanContext.Provider>
  );
}

export function useLoan() {
  return useContext(LoanContext);
}
