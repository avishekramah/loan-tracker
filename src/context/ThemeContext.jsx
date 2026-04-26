/**
 * REACT 19 LEARNING NOTES
 * ─────────────────────────────────────────────────────────────────────────────
 * This file demonstrates several React 19 patterns:
 *
 * 1. createContext(defaultValue)
 *    Creates a "broadcast channel". Any child component wrapped in the Provider
 *    can read the value without passing props manually (solves "prop drilling").
 *    The defaultValue (null here) is only used if a component calls use/useContext
 *    outside of any Provider — treat it as an error guard.
 *
 * 2. useState(initializer)
 *    Holds reactive data inside a component. When state changes, React re-renders
 *    only the components that care about it. The function form `() => expr` is a
 *    "lazy initializer" — it runs once on mount instead of on every render.
 *
 * 3. useEffect(fn, deps)
 *    Runs a side effect AFTER the render is committed to the DOM. The deps array
 *    controls when it re-runs: [] = only on mount, [isDark] = whenever isDark changes.
 *    Here we sync the <html> class and localStorage every time the theme toggles.
 *
 * 4. use(Context)  ← NEW in React 19
 *    The modern replacement for useContext(). Key upgrade: unlike useContext(),
 *    use() can be called CONDITIONALLY (inside if/while/for). It can also unwrap
 *    Promises — the same hook handles both async data and context.
 *    Example: `const data = use(fetchPromise)` suspends until the promise resolves.
 */

import { createContext, use, useState, useEffect } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // Lazy initializer: `() => ...` only runs once on first render.
  // We read localStorage here so the theme is correct before the first paint.
  const [isDark, setIsDark] = useState(
    () => localStorage.getItem("theme") === "dark",
  );

  // Sync the `dark` class on <html> and persist to localStorage.
  // Tailwind v4's class-based dark mode reads this class from any ancestor,
  // so toggling it on <html> makes dark: variants work everywhere on the page.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  // Functional updater form: `prev => !prev` always bases the new value on the
  // LATEST state — safe even if React batches multiple state updates together.
  function toggleTheme() {
    setIsDark((prev) => !prev);
  }

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// React 19: use() instead of useContext().
// Still throws if called outside the Provider — the error message makes it obvious.
export function useTheme() {
  const ctx = use(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
