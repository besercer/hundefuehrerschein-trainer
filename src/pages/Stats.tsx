import { useRef } from "react";
import { THEMENGEBIET_KEYS, THEMENGEBIET_LABEL } from "../types/question";
import { alleFragen, frageById, ndsFragen } from "../lib/catalog";
import { exportJson, importJson, resetAll, useStore } from "../lib/store";

function quote(r: number, f: number): number {
  return r + f > 0 ? Math.round((r / (r + f)) * 100) : 0;
}

function Balken({ wert }: { wert: number }) {
  const farbe = wert >= 70 ? "bg-green-600" : wert >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
      <div className={`h-full ${farbe}`} style={{ width: `${wert}%` }} />
    </div>
  );
}

export function Stats() {
  const fortschritt = useStore((s) => s.fortschritt);
  const simulationen = useStore((s) => s.simulationen);
  const fileRef = useRef<HTMLInputElement>(null);

  const proGebiet = THEMENGEBIET_KEYS.map((tg) => {
    const qs = alleFragen.filter((f) => f.themengebiet === tg);
    let r = 0,
      f = 0,
      bearbeitet = 0;
    for (const q of qs) {
      const st = fortschritt[q.id];
      if (st && st.richtig + st.falsch > 0) {
        r += st.richtig;
        f += st.falsch;
        bearbeitet++;
      }
    }
    return { tg, quote: quote(r, f), bearbeitet, total: qs.length };
  });

  // Rechtsfragen-Score (Niedersachsen/Hannover)
  let ndsR = 0,
    ndsF = 0;
  for (const q of ndsFragen()) {
    const st = fortschritt[q.id];
    if (st) {
      ndsR += st.richtig;
      ndsF += st.falsch;
    }
  }

  const kritisch = Object.entries(fortschritt)
    .filter(([, st]) => st.falsch > 0)
    .sort((a, b) => b[1].falsch - a[1].falsch || a[1].richtig - b[1].richtig)
    .slice(0, 5)
    .map(([id, st]) => ({ id, falsch: st.falsch, frage: frageById(id)?.frage ?? id }));

  const letzte = simulationen.slice(0, 5);
  const bestehenChance =
    letzte.length > 0
      ? Math.round((letzte.filter((s) => s.bestanden).length / letzte.length) * 100)
      : null;

  function exportieren() {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hundefuehrerschein-lernstand.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importieren(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importJson(String(reader.result));
      if (!ok) alert("Import fehlgeschlagen: ungültige Datei.");
    };
    reader.readAsText(file);
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-bold">Statistik</h1>

      <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
        <h2 className="mb-3 font-semibold">Trefferquote je Themengebiet</h2>
        <div className="flex flex-col gap-3">
          {proGebiet.map((g) => (
            <div key={g.tg}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{THEMENGEBIET_LABEL[g.tg]}</span>
                <span className="text-gray-500">
                  {g.quote}% · {g.bearbeitet}/{g.total} bearbeitet
                </span>
              </div>
              <Balken wert={g.quote} />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
        <h2 className="font-semibold">Niedersachsen-Rechtsfragen-Score</h2>
        <p className="mt-1 text-2xl font-bold">{quote(ndsR, ndsF)}%</p>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {ndsR + ndsF} Antworten auf {ndsFragen().length} NDS/Hannover-Fragen
        </p>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
        <h2 className="mb-2 font-semibold">Prüfungssimulationen</h2>
        {simulationen.length === 0 ? (
          <p className="text-sm text-gray-500">Noch keine Simulation absolviert.</p>
        ) : (
          <>
            {bestehenChance !== null && (
              <p className="mb-2 rounded-lg bg-sky-50 p-2 text-sm text-sky-900 dark:bg-sky-950 dark:text-sky-100">
                Bestehenswahrscheinlichkeit (Schätzung aus den letzten {letzte.length}{" "}
                Simulationen): <strong>{bestehenChance}%</strong> — nur ein grober Anhaltspunkt.
              </p>
            )}
            <ul className="flex flex-col gap-1 text-sm">
              {simulationen.slice(0, 10).map((s, i) => (
                <li key={i} className="flex justify-between border-b border-gray-100 py-1 dark:border-gray-800">
                  <span>{s.prozent}% ({s.gesamtRichtig}/35)</span>
                  <span className={s.bestanden ? "text-green-600" : "text-red-600"}>
                    {s.bestanden ? "bestanden ✓" : "nicht bestanden ✗"}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {kritisch.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="mb-2 font-semibold">Kritischste Fragen (häufig falsch)</h2>
          <ul className="flex flex-col gap-1 text-sm">
            {kritisch.map((k) => (
              <li key={k.id} className="flex gap-2">
                <span className="font-medium text-red-600">{k.falsch}×</span>
                <span className="text-gray-700 dark:text-gray-300">{k.frage}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={exportieren}
          className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white"
        >
          Lernstand exportieren
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-600"
        >
          Lernstand importieren
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) importieren(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => {
            if (confirm("Wirklich allen Lernfortschritt löschen?")) resetAll();
          }}
          className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-700 dark:border-red-700 dark:text-red-300"
        >
          Zurücksetzen
        </button>
      </section>
    </div>
  );
}
