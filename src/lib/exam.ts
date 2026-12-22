// Prüfungslogik (rein, deterministisch testbar). Siehe docs/concept/CONCEPT.md §5/§6.
import type { Frage, Themengebiet } from "../types/question";
import { THEMENGEBIET_KEYS } from "../types/question";

/** Regeln der echten Prüfung (Niedersachsen, GovConnect). */
export const PRUEFUNG = {
  FRAGEN_GESAMT: 35,
  FRAGEN_PRO_GEBIET: 7,
  GEBIETE: 5,
  MIN_PRO_GEBIET: 4, // je Themengebiet ≥ 4/7
  MIN_GESAMT: 26, // ≥ 26/35 (lt. Vorgabe „mindestens 70 %, also 26 von 35")
  DAUER_MINUTEN: 45,
} as const;

export type RNG = () => number;

/** Prüfungstauglich: genau 4(+) Optionen, genau eine richtig, Status verlässlich. */
export function istPruefungstauglich(f: Frage): boolean {
  if (f.hatDistraktoren === false) return false;
  // Generierte Übungsfragen sind kein offizielles Prüfungsmaterial → nie in der Simulation.
  if (f.herkunft === "generiert") return false;
  if (f.optionen.length < 2) return false;
  if (f.status === "unklar" || f.status === "widerspruechlich" || f.status === "veraltet") {
    return false;
  }
  return f.optionen.filter((o) => o.istRichtig).length === 1;
}

/** Fisher-Yates, deterministisch über RNG. */
export function shuffle<T>(arr: readonly T[], rng: RNG): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = a[i]!;
    a[i] = a[j]!;
    a[j] = tmp;
  }
  return a;
}

/**
 * Stellt eine Prüfung zusammen: 7 prüfungstaugliche Fragen je Themengebiet (35 gesamt).
 * Wirft, wenn ein Gebiet < 7 taugliche Fragen hat.
 */
export function selectExam(fragen: Frage[], rng: RNG = Math.random): Frage[] {
  const out: Frage[] = [];
  for (const tg of THEMENGEBIET_KEYS) {
    const pool = fragen.filter((f) => f.themengebiet === tg && istPruefungstauglich(f));
    if (pool.length < PRUEFUNG.FRAGEN_PRO_GEBIET) {
      throw new Error(
        `Zu wenige prüfungstaugliche Fragen im Gebiet ${tg}: ${pool.length}/${PRUEFUNG.FRAGEN_PRO_GEBIET}`,
      );
    }
    out.push(...shuffle(pool, rng).slice(0, PRUEFUNG.FRAGEN_PRO_GEBIET));
  }
  return out;
}

export interface GebietErgebnis {
  themengebiet: Themengebiet;
  richtig: number;
  gesamt: number;
  bestanden: boolean;
}

export interface PruefungErgebnis {
  proGebiet: GebietErgebnis[];
  gesamtRichtig: number;
  gesamtFragen: number;
  prozent: number;
  /** Gesamtquote (≥ MIN_GESAMT) erreicht? */
  gesamtquoteErreicht: boolean;
  /** Jedes Themengebiet ≥ MIN_PRO_GEBIET? */
  alleGebieteBestanden: boolean;
  /** Endgültig bestanden = Gesamtquote UND jedes Gebiet. */
  bestanden: boolean;
  /** Edge Case: Gesamtquote erreicht, aber ein Gebiet durchgefallen. */
  knappDurchgefallen: boolean;
}

/**
 * Wertet eine Prüfung aus. `antworten` bildet frageId -> gewählte optionId (oder null) ab.
 * Bewertet exakt nach echten Regeln: Gesamtquote UND je-Gebiet-Quote.
 */
export function evaluateExam(
  fragen: Frage[],
  antworten: Record<string, string | null>,
): PruefungErgebnis {
  const proGebiet: GebietErgebnis[] = THEMENGEBIET_KEYS.map((tg) => {
    const qs = fragen.filter((f) => f.themengebiet === tg);
    let richtig = 0;
    for (const f of qs) {
      const sel = antworten[f.id] ?? null;
      const correct = f.optionen.find((o) => o.istRichtig);
      if (sel !== null && correct && sel === correct.id) richtig++;
    }
    return {
      themengebiet: tg,
      richtig,
      gesamt: qs.length,
      bestanden: richtig >= PRUEFUNG.MIN_PRO_GEBIET,
    };
  });

  const gesamtRichtig = proGebiet.reduce((s, g) => s + g.richtig, 0);
  const gesamtFragen = fragen.length;
  const prozent = gesamtFragen ? Math.round((gesamtRichtig / gesamtFragen) * 100) : 0;
  const gesamtquoteErreicht = gesamtRichtig >= PRUEFUNG.MIN_GESAMT;
  const alleGebieteBestanden = proGebiet.every((g) => g.bestanden);
  const bestanden = gesamtquoteErreicht && alleGebieteBestanden;

  return {
    proGebiet,
    gesamtRichtig,
    gesamtFragen,
    prozent,
    gesamtquoteErreicht,
    alleGebieteBestanden,
    bestanden,
    knappDurchgefallen: gesamtquoteErreicht && !alleGebieteBestanden,
  };
}

/** True, wenn die gewählte Option die richtige Antwort ist. */
export function frageBeantwortet(frage: Frage, optionId: string | null): boolean {
  const r = frage.optionen.find((o) => o.istRichtig);
  return !!optionId && !!r && optionId === r.id;
}
