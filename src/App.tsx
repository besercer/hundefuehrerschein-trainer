import type { ReactNode } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import { Home } from "./pages/Home";
import { Quiz } from "./pages/Quiz";
import { Exam } from "./pages/Exam";
import { Stats } from "./pages/Stats";

function NavItem({ to, children }: { to: string; children: ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
          isActive
            ? "bg-sky-600 text-white"
            : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
        }`
      }
    >
      {children}
    </NavLink>
  );
}

export default function App() {
  return (
    <div className="min-h-full bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-50">
      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2 p-3">
          <NavLink to="/" className="mr-2 font-bold">
            🐕 Hundeführerschein Nds.
          </NavLink>
          <nav className="flex flex-wrap gap-1">
            <NavItem to="/lernen">Lernen</NavItem>
            <NavItem to="/nds">NDS-Recht</NavItem>
            <NavItem to="/uebung">Übung</NavItem>
            <NavItem to="/falsch">Fehler</NavItem>
            <NavItem to="/pruefung">Prüfung</NavItem>
            <NavItem to="/statistik">Statistik</NavItem>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lernen" element={<Quiz modus="lernen" />} />
          <Route path="/nds" element={<Quiz modus="nds" />} />
          <Route path="/uebung" element={<Quiz modus="uebung" />} />
          <Route path="/falsch" element={<Quiz modus="falsch" />} />
          <Route path="/pruefung" element={<Exam />} />
          <Route path="/statistik" element={<Stats />} />
        </Routes>
      </main>
    </div>
  );
}
