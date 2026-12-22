import { useEffect, useMemo, useRef, useState } from "react";
import { THEMENGEBIET_LABEL } from "../types/question";
import { alleFragen } from "../lib/catalog";
import {
  PRUEFUNG,
  evaluateExam,
  selectExam,
  type PruefungErgebnis,
} from "../lib/exam";
import { addSimulation, recordAntwort } from "../lib/store";
import { QuestionView } from "../components/QuestionView";

function mmss(sek: number): string {
  const m = Math.floor(sek / 60);
  const s = sek % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function Exam() {
  const [versuch, setVersuch] = useState(0);
  const fragen = useMemo(() => {
    try {
      return selectExam(alleFragen);
    } catch (err) {
      console.error("[exam] selectExam", err);
      return [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [versuch]);

  const [antworten, setAntworten] = useState<Record<string, string | null>>({});
  const [idx, setIdx] = useState(0);
  const [restSek, setRestSek] = useState(PRUEFUNG.DAUER_MINUTEN * 60);
  const [ergebnis, setErgebnis] = useState<PruefungErgebnis | null>(null);
  const abgegeben = ergebnis !== null;
  const abgebenRef = useRef<() => void>(() => {});

  function abgeben() {
    if (ergebnis) return;
    const r = evaluateExam(fragen, antworten);
    for (const f of fragen) {
      const sel = antworten[f.id];
      if (sel) recordAntwort(f.id, !!f.optionen.find((o) => o.istRichtig && o.id === sel));
    }
    addSimulation({
      datum: Date.now(),
      gesamtRichtig: r.gesamtRichtig,
      prozent: r.prozent,
      bestanden: r.bestanden,
      proGebiet: r.proGebiet,
    });
    setErgebnis(r);
  }
  abgebenRef.current = abgeben;

  useEffect(() => {
    if (abgegeben || fragen.length === 0) return;
    const t = setInterval(() => {
      setRestSek((s) => {
        if (s <= 1) {
          clearInterval(t);
          abgebenRef.current();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [abgegeben, fragen.length]);

  function neu() {
    setAntworten({});
    setIdx(0);
    setRestSek(PRUEFUNG.DAUER_MINUTEN * 60);
    setErgebnis(null);
    setVersuch((v) => v + 1);
  }

  if (fragen.length === 0) {
    return (
      <p className="rounded-lg bg-red-50 p-6 text-red-800">
        Prüfung kann nicht gestartet werden: zu wenige prüfungstaugliche Fragen je Themengebiet.
      </p>
    );
  }

  if (ergebnis) return <Ergebnis fragen={fragen} antworten={antworten} r={ergebnis} onNeu={neu} />;

  const frage = fragen[idx]!;
  const beantwortetAnzahl = Object.values(antworten).filter(Boolean).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="sticky top-0 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm dark:bg-gray-900">
        <span className="font-mono text-lg font-bold" aria-live="off">
          ⏱ {mmss(restSek)}
        </span>
        <span className="text-sm text-gray-500">
          {beantwortetAnzahl}/{PRUEFUNG.FRAGEN_GESAMT} beantwortet
        </span>
        <button
          type="button"
          onClick={abgeben}
          className="rounded-lg bg-green-600 px-4 py-1.5 text-sm font-medium text-white"
        >
          Abgeben
        </button>
      </div>

      <QuestionView
        frage={frage}
        gewaehlt={antworten[frage.id] ?? null}
        aufgedeckt={false}
        onWaehlen={(oid) => setAntworten((a) => ({ ...a, [frage.id]: oid }))}
        nummer={idx + 1}
        gesamt={fragen.length}
      />

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={idx === 0}
          onClick={() => setIdx((i) => i - 1)}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40 dark:border-gray-600"
        >
          ← Zurück
        </button>
        <button
          type="button"
          disabled={idx >= fragen.length - 1}
          onClick={() => setIdx((i) => i + 1)}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40 dark:border-gray-600"
        >
          Weiter →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {fragen.map((f, i) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Zu Frage ${i + 1}`}
            className={`aspect-square rounded text-xs font-medium ${
              i === idx
                ? "bg-sky-600 text-white"
                : antworten[f.id]
                  ? "bg-sky-200 text-sky-900 dark:bg-sky-800 dark:text-sky-100"
                  : "bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}

function Ergebnis({
  fragen,
  antworten,
  r,
  onNeu,
}: {
  fragen: import("../types/question").Frage[];
  antworten: Record<string, string | null>;
  r: PruefungErgebnis;
  onNeu: () => void;
}) {
  const falsche = fragen.filter((f) => {
    const sel = antworten[f.id] ?? null;
    const correct = f.optionen.find((o) => o.istRichtig);
    return !sel || !correct || sel !== correct.id;
  });

  return (
    <div className="flex flex-col gap-4">
      <div
        className={`rounded-xl p-5 text-center ${
          r.bestanden
            ? "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-100"
            : "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-100"
        }`}
      >
        <p className="text-2xl font-bold">{r.bestanden ? "Bestanden ✓" : "Nicht bestanden ✗"}</p>
        <p className="mt-1">
          {r.gesamtRichtig}/{r.gesamtFragen} richtig ({r.prozent}%)
        </p>
        {r.knappDurchgefallen && (
          <p className="mt-2 text-sm font-medium">
            ⚠️ Gesamtquote reicht, aber ein Themengebiet hat &lt; {PRUEFUNG.MIN_PRO_GEBIET}/7 — damit
            nicht bestanden.
          </p>
        )}
      </div>

      <table className="w-full overflow-hidden rounded-lg border border-gray-200 text-sm dark:border-gray-700">
        <thead className="bg-gray-100 dark:bg-gray-800">
          <tr>
            <th className="p-2 text-left">Themengebiet</th>
            <th className="p-2">Richtig</th>
            <th className="p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {r.proGebiet.map((g) => (
            <tr key={g.themengebiet} className="border-t border-gray-100 dark:border-gray-700">
              <td className="p-2">{THEMENGEBIET_LABEL[g.themengebiet]}</td>
              <td className="p-2 text-center">
                {g.richtig}/{g.gesamt}
              </td>
              <td
                className={`p-2 text-center font-medium ${
                  g.bestanden ? "text-green-600" : "text-red-600"
                }`}
              >
                {g.bestanden ? "✓" : "✗ < 4"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        type="button"
        onClick={onNeu}
        className="self-start rounded-lg bg-sky-600 px-5 py-2 font-medium text-white"
      >
        Neue Prüfung
      </button>

      {falsche.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Falsch beantwortet ({falsche.length})</h2>
          {falsche.map((f) => (
            <QuestionView
              key={f.id}
              frage={f}
              gewaehlt={antworten[f.id] ?? null}
              aufgedeckt
              onWaehlen={() => {}}
              interaktiv
            />
          ))}
        </div>
      )}
    </div>
  );
}
