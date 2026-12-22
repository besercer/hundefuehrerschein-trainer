import { useEffect, useMemo, useState } from "react";
import type { Frage, Themengebiet } from "../types/question";
import { THEMENGEBIET_KEYS, THEMENGEBIET_LABEL } from "../types/question";
import { alleFragen, generierteFragen, ndsFragen } from "../lib/catalog";
import { getStand, recordAntwort, useStore } from "../lib/store";
import { QuestionView } from "../components/QuestionView";
import { frageBeantwortet } from "../lib/exam";

type Modus = "lernen" | "nds" | "falsch" | "uebung";

const TITEL: Record<Modus, string> = {
  lernen: "Schnell lernen",
  nds: "Niedersachsen-Recht",
  falsch: "Falsche Fragen wiederholen",
  uebung: "Generierte Übungsfragen",
};

export function Quiz({ modus }: { modus: Modus }) {
  // Re-render bei Store-Änderungen (für falsch-Filter & Markierungen).
  const fortschritt = useStore((s) => s.fortschritt);
  const [tg, setTg] = useState<"alle" | Themengebiet>("alle");
  const [nurMarkiert, setNurMarkiert] = useState(false);

  const basis: Frage[] = useMemo(() => {
    if (modus === "nds") return ndsFragen();
    if (modus === "uebung") return generierteFragen;
    if (modus === "falsch")
      return [...alleFragen, ...generierteFragen].filter((f) => getStand(f.id).falsch > 0);
    return alleFragen;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modus, fortschritt]);

  const liste = useMemo(
    () =>
      basis.filter(
        (f) =>
          (tg === "alle" || f.themengebiet === tg) &&
          (!nurMarkiert || getStand(f.id).markiert),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [basis, tg, nurMarkiert, fortschritt],
  );

  const [idx, setIdx] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);
  const [aufgedeckt, setAufgedeckt] = useState(false);

  useEffect(() => {
    setIdx(0);
    setGewaehlt(null);
    setAufgedeckt(false);
  }, [modus, tg, nurMarkiert]);

  const frage = liste[Math.min(idx, Math.max(0, liste.length - 1))];

  function waehlen(optionId: string) {
    if (aufgedeckt || !frage) return;
    setGewaehlt(optionId);
    setAufgedeckt(true);
    recordAntwort(frage.id, frageBeantwortet(frage, optionId));
  }

  function weiter() {
    setGewaehlt(null);
    setAufgedeckt(false);
    setIdx((i) => (i + 1) % liste.length);
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{TITEL[modus]}</h1>

      {modus === "uebung" && (
        <p className="rounded-lg bg-purple-50 p-3 text-sm text-purple-900 dark:bg-purple-950 dark:text-purple-100">
          Künstlich erstellte Zusatzfragen auf Basis offiziell verifizierter Quellen
          (Stand 2026-06-30). <strong>Kein offizielles Prüfungsmaterial</strong> — sie
          zählen nicht zur Prüfungssimulation.
        </p>
      )}

      {modus !== "falsch" && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label className="flex min-w-0 max-w-full items-center gap-1">
            Gebiet:
            <select
              value={tg}
              onChange={(e) => setTg(e.target.value as "alle" | Themengebiet)}
              className="min-w-0 max-w-[60vw] truncate rounded-md border border-gray-300 p-1 sm:max-w-xs dark:border-gray-600 dark:bg-gray-800"
            >
              <option value="alle">Alle</option>
              {THEMENGEBIET_KEYS.map((k) => (
                <option key={k} value={k}>
                  {THEMENGEBIET_LABEL[k]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-1">
            <input
              type="checkbox"
              checked={nurMarkiert}
              onChange={(e) => setNurMarkiert(e.target.checked)}
            />
            nur markierte
          </label>
        </div>
      )}

      {!frage ? (
        <p className="rounded-lg bg-gray-100 p-6 text-center text-gray-600 dark:bg-gray-800 dark:text-gray-300">
          {modus === "falsch"
            ? "Noch keine falsch beantworteten Fragen – sehr gut! 🎉"
            : "Keine Fragen für diesen Filter."}
        </p>
      ) : (
        <>
          <QuestionView
            frage={frage}
            gewaehlt={gewaehlt}
            aufgedeckt={aufgedeckt}
            onWaehlen={waehlen}
            interaktiv
            nummer={idx + 1}
            gesamt={liste.length}
          />
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!aufgedeckt}
              onClick={weiter}
              className="rounded-lg bg-sky-600 px-5 py-2 font-medium text-white disabled:opacity-50"
            >
              Weiter →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
