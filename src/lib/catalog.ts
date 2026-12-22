// Lädt den statischen Fragenkatalog und bietet Zugriffs-/Filterhelfer.
import katalogJson from "../data/questions.json";
import generiertJson from "../data/generated.json";
import type { Frage, Katalog, Themengebiet } from "../types/question";
import { istPruefungstauglich } from "./exam";

const katalog = katalogJson as unknown as Katalog;

/** Offizieller Katalog (Prüfungsmaterial) — Basis für Lernen, NDS-Recht, Prüfung, Statistik. */
export const alleFragen: Frage[] = katalog.fragen;
export const themengebietLabels: Record<string, string> = katalog.themengebiete;

/**
 * Quellenbasierte, künstlich erstellte Zusatz-Übungsfragen (Epic E7, #11).
 * Strikt getrennt vom offiziellen Katalog: `herkunft = "generiert"`, von der
 * Prüfungssimulation und der offiziellen Statistik ausgeschlossen.
 */
export const generierteFragen: Frage[] = (generiertJson as unknown as Katalog).fragen;

const byId = new Map<string, Frage>(
  [...alleFragen, ...generierteFragen].map((f) => [f.id, f]),
);
export function frageById(id: string): Frage | undefined {
  return byId.get(id);
}

export function fragenNachGebiet(tg: Themengebiet): Frage[] {
  return alleFragen.filter((f) => f.themengebiet === tg);
}

/** Niedersachsen- + Hannover-spezifische Rechtsfragen (Fokusmodus). */
export function ndsFragen(): Frage[] {
  return alleFragen.filter((f) => f.bundeslandbezug !== "allgemein");
}

export interface KatalogFilter {
  themengebiet?: Themengebiet | "alle";
  bundeslandbezug?: Frage["bundeslandbezug"] | "alle";
  status?: Frage["status"] | "alle";
  nurMarkiert?: boolean;
  suche?: string;
}

export function filterFragen(
  fragen: Frage[],
  filter: KatalogFilter,
  istMarkiert: (id: string) => boolean,
): Frage[] {
  return fragen.filter((f) => {
    if (filter.themengebiet && filter.themengebiet !== "alle" && f.themengebiet !== filter.themengebiet)
      return false;
    if (
      filter.bundeslandbezug &&
      filter.bundeslandbezug !== "alle" &&
      f.bundeslandbezug !== filter.bundeslandbezug
    )
      return false;
    if (filter.status && filter.status !== "alle" && f.status !== filter.status) return false;
    if (filter.nurMarkiert && !istMarkiert(f.id)) return false;
    if (filter.suche && !f.frage.toLowerCase().includes(filter.suche.toLowerCase())) return false;
    return true;
  });
}

/** Anzahl prüfungstauglicher Fragen je Gebiet (für Sanity-Anzeige). */
export function tauglicheAnzahl(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const f of alleFragen) {
    if (istPruefungstauglich(f)) out[f.themengebiet] = (out[f.themengebiet] ?? 0) + 1;
  }
  return out;
}
