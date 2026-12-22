import { Link } from "react-router-dom";
import { alleFragen, generierteFragen, ndsFragen } from "../lib/catalog";
import { useStore } from "../lib/store";

function Kachel({ to, titel, sub }: { to: string; titel: string; sub: string }) {
  return (
    <Link
      to={to}
      className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-sky-400 dark:border-gray-700 dark:bg-gray-900"
    >
      <span className="text-base font-semibold">{titel}</span>
      <span className="text-sm text-gray-500">{sub}</span>
    </Link>
  );
}

export function Home() {
  const fortschritt = useStore((s) => s.fortschritt);
  const simulationen = useStore((s) => s.simulationen);

  const eintraege = Object.values(fortschritt);
  // Offizieller Lernfortschritt zählt nur den Prüfungskatalog (generierte Übungsfragen separat).
  const offizielleIds = new Set(alleFragen.map((f) => f.id));
  const offiziell = Object.entries(fortschritt)
    .filter(([id]) => offizielleIds.has(id))
    .map(([, s]) => s);
  const beantwortet = offiziell.filter((s) => s.richtig + s.falsch > 0).length;
  const falsche = eintraege.filter((s) => s.falsch > 0).length;
  const markiert = eintraege.filter((s) => s.markiert).length;
  const total = alleFragen.length;
  const quote =
    beantwortet > 0
      ? Math.round((offiziell.reduce((a, s) => a + s.richtig, 0) /
          Math.max(1, offiziell.reduce((a, s) => a + s.richtig + s.falsch, 0))) * 100)
      : 0;

  const empfehlung =
    simulationen.length === 0 && beantwortet < total
      ? "Arbeite zuerst die Lernfragen durch, dann simuliere eine Prüfung."
      : falsche > 0
        ? `Wiederhole deine ${falsche} falsch beantworteten Fragen.`
        : "Simuliere eine Prüfung, um deinen Stand zu testen.";

  const letzte = simulationen[0];

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
        <h1 className="mb-1 text-xl font-bold">Lernfortschritt</h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {beantwortet}/{total} Fragen bearbeitet · Trefferquote {quote}% · {markiert} markiert
        </p>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
          <div
            className="h-full bg-sky-600"
            style={{ width: `${Math.round((beantwortet / total) * 100)}%` }}
          />
        </div>
        <p className="mt-3 rounded-lg bg-sky-50 p-3 text-sm text-sky-900 dark:bg-sky-950 dark:text-sky-100">
          💡 {empfehlung}
        </p>
        {letzte && (
          <p className="mt-2 text-xs text-gray-500">
            Letzte Simulation: {letzte.prozent}% —{" "}
            {letzte.bestanden ? "bestanden ✓" : "nicht bestanden ✗"}
          </p>
        )}
        <Link to="/statistik" className="mt-2 inline-block text-sm font-medium text-sky-700 hover:underline dark:text-sky-400">
          Detaillierte Statistik →
        </Link>
      </section>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Kachel to="/lernen" titel="Schnell lernen" sub={`${total} Fragen mit Erklärung & Quelle`} />
        <Kachel to="/pruefung" titel="Prüfung simulieren" sub="35 Fragen · 45 Min · echte Regeln" />
        <Kachel to="/falsch" titel="Falsche Fragen" sub={`${falsche} zum Wiederholen`} />
        <Kachel to="/nds" titel="Niedersachsen-Recht" sub={`${ndsFragen().length} Rechtsfragen`} />
        <Kachel
          to="/uebung"
          titel="Übungsfragen"
          sub={`${generierteFragen.length} generierte Zusatzfragen (quellenbasiert)`}
        />
      </div>

      <p className="text-center text-xs text-gray-400">
        Private Lernhilfe · alle Daten bleiben lokal im Browser · kein Prüfungsersatz
      </p>
    </div>
  );
}
