import type { Frage } from "../types/question";
import { THEMENGEBIET_LABEL } from "../types/question";
import { setNotiz, toggleMarkiert, useStore } from "../lib/store";

interface Props {
  frage: Frage;
  gewaehlt: string | null;
  aufgedeckt: boolean;
  onWaehlen: (optionId: string) => void;
  /** Lernmodus: Erklärung/Quelle + Markieren/Notiz anzeigen. */
  interaktiv?: boolean;
  nummer?: number;
  gesamt?: number;
}

const statusWarnung: Partial<Record<Frage["status"], string>> = {
  widerspruechlich: "⚠️ Antwort unklar (widersprüchliche Quellen) — zur Prüfung markiert.",
  unklar: "⚠️ Themengebiet noch nicht geprüft.",
  veraltet: "⚠️ Möglicherweise veraltet.",
};

export function QuestionView({
  frage,
  gewaehlt,
  aufgedeckt,
  onWaehlen,
  interaktiv = false,
  nummer,
  gesamt,
}: Props) {
  const markiert = useStore((s) => s.fortschritt[frage.id]?.markiert ?? false);
  const notiz = useStore((s) => s.fortschritt[frage.id]?.notiz ?? "");
  const richtigeId = frage.optionen.find((o) => o.istRichtig)?.id ?? null;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
        {nummer && gesamt && (
          <span className="font-medium text-gray-500">
            Frage {nummer}/{gesamt}
          </span>
        )}
        <span className="rounded-full bg-sky-100 px-2 py-0.5 font-medium text-sky-800 dark:bg-sky-900 dark:text-sky-200">
          {THEMENGEBIET_LABEL[frage.themengebiet]}
        </span>
        {frage.bundeslandbezug !== "allgemein" && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-900 dark:bg-amber-900 dark:text-amber-100">
            {frage.bundeslandbezug === "niedersachsen" ? "Niedersachsen" : "Hannover"}
          </span>
        )}
        {frage.herkunft === "generiert" && (
          <span
            className="rounded-full bg-purple-100 px-2 py-0.5 font-medium text-purple-900 dark:bg-purple-900 dark:text-purple-100"
            title="Künstlich erstellte Übungsfrage (quellenbasiert) — kein offizielles Prüfungsmaterial."
          >
            Generiert
          </span>
        )}
      </div>

      <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-50">{frage.frage}</h2>

      <ul className="flex flex-col gap-2">
        {frage.optionen.map((o) => {
          const ausgewaehlt = gewaehlt === o.id;
          let cls =
            "border-gray-300 bg-white hover:border-sky-400 dark:border-gray-600 dark:bg-gray-800";
          if (aufgedeckt) {
            if (o.istRichtig)
              cls = "border-green-500 bg-green-50 dark:bg-green-950 dark:border-green-600";
            else if (ausgewaehlt)
              cls = "border-red-500 bg-red-50 dark:bg-red-950 dark:border-red-600";
            else cls = "border-gray-200 bg-white opacity-70 dark:border-gray-700 dark:bg-gray-800";
          } else if (ausgewaehlt) {
            cls = "border-sky-500 bg-sky-50 dark:bg-sky-950 dark:border-sky-500";
          }
          return (
            <li key={o.id}>
              <button
                type="button"
                disabled={aufgedeckt}
                aria-pressed={ausgewaehlt}
                onClick={() => onWaehlen(o.id)}
                className={`flex w-full items-start gap-3 rounded-lg border-2 px-4 py-3 text-left transition-colors disabled:cursor-default ${cls}`}
              >
                <span className="mt-0.5 text-sm text-gray-900 dark:text-gray-100">{o.text}</span>
                {aufgedeckt && o.istRichtig && <span className="ml-auto text-green-600">✓</span>}
                {aufgedeckt && ausgewaehlt && !o.istRichtig && (
                  <span className="ml-auto text-red-600">✗</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {statusWarnung[frage.status] && (
        <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">
          {statusWarnung[frage.status]}
        </p>
      )}

      {aufgedeckt && interaktiv && (
        <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 text-sm dark:border-gray-700">
          {gewaehlt === richtigeId ? (
            <p className="font-medium text-green-700 dark:text-green-400">Richtig 🎉</p>
          ) : (
            <p className="font-medium text-red-700 dark:text-red-400">Leider falsch.</p>
          )}
          {frage.erklaerung && (
            <p className="text-gray-700 dark:text-gray-300">{frage.erklaerung}</p>
          )}
          <p className="text-xs text-gray-500">Quelle: {frage.quelle}</p>
        </div>
      )}

      {interaktiv && (
        <div className="mt-4 flex flex-col gap-2 border-t border-gray-100 pt-3 dark:border-gray-700">
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              checked={markiert}
              onChange={() => toggleMarkiert(frage.id)}
              className="h-4 w-4"
            />
            Als unsicher markieren
          </label>
          <textarea
            aria-label="Notiz zu dieser Frage"
            placeholder="Notiz…"
            value={notiz}
            onChange={(e) => setNotiz(frage.id, e.target.value)}
            className="min-h-16 rounded-md border border-gray-300 p-2 text-sm dark:border-gray-600 dark:bg-gray-800"
          />
        </div>
      )}
    </section>
  );
}
