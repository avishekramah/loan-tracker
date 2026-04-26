import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LoanProvider } from "./context/LoanContext";
import { ThemeProvider } from "./context/ThemeContext";
import SetupPage from "./pages/SetupPage";
import SchedulePage from "./pages/SchedulePage";

function App() {
  return (
    // ThemeProvider must wrap everything so every component can call useTheme().
    // Order matters: ThemeProvider is outermost so it can set the <html> class
    // before any child renders, preventing a flash of wrong theme.
    <ThemeProvider>
      <LoanProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/schedule" replace />} />
            <Route path="/setup" element={<SetupPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="*" element={<Navigate to="/schedule" replace />} />
          </Routes>
        </BrowserRouter>
      </LoanProvider>
    </ThemeProvider>
  );
}

export default App;
