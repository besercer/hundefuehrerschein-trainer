// Domain types — Fragenkatalog. Siehe docs/concept/data-model.md.
// Strip-types-safe (keine TS-enums): const-Arrays + Union-Types.

export const THEMENGEBIET_KEYS = [
  "HUNDEHALTUNG_TIERSCHUTZ",
  "SOZIALVERHALTEN_RASSE",
  "GEFAHRENSITUATIONEN",
  "ERZIEHUNG_AUSBILDUNG",
  "RECHTSVORSCHRIFTEN",
] as const;

export type Themengebiet = (typeof THEMENGEBIET_KEYS)[number];

export const THEMENGEBIET_LABEL: Record<Themengebiet, string> = {
  HUNDEHALTUNG_TIERSCHUTZ: "Anforderungen an die Hundehaltung (Tierschutzrecht)",
  SOZIALVERHALTEN_RASSE: "Sozialverhalten & rassespezifische Eigenschaften",
  GEFAHRENSITUATIONEN: "Erkennen & Beurteilen von Gefahrensituationen",
  ERZIEHUNG_AUSBILDUNG: "Erziehen & Ausbilden von Hunden",
  RECHTSVORSCHRIFTEN: "Rechtsvorschriften für den Umgang mit Hunden",
};

export type Bundeslandbezug = "niedersachsen" | "hannover" | "allgemein";
export type Herkunft = "lokal" | "offiziell" | "web" | "generiert";
export type Status = "geprueft" | "unklar" | "widerspruechlich" | "veraltet" | "geaendert";
export type Schwierigkeit = "leicht" | "mittel" | "schwer";

export interface Option {
  id: string;
  text: string;
  istRichtig: boolean;
}

export interface Frage {
  id: string;
  frage: string;
  optionen: Option[];
  erklaerung: string | null;
  themengebiet: Themengebiet;
  themengebietKonfidenz?: number;
  govconnectKategorie?: string | null;
  unterthema?: string | null;
  schwierigkeit: Schwierigkeit;
  quelle: string;
  herkunft: Herkunft;
  bundeslandbezug: Bundeslandbezug;
  status: Status;
  funddatum: string;
  aenderungsdatum?: string | null;
  /** false = Lernkarte ohne Distraktoren (z.B. reine NDS-Antwort) → nicht prüfungstauglich */
  hatDistraktoren?: boolean;
  /** abrufdatum: Pflicht für Web-/generierte Quellen (Quellennachweis, siehe sources.md). */
  herkunftDetail: { datei: string; quellfiles: string[]; abrufdatum?: string };
}

export interface Katalog {
  themengebiete: Record<string, string>;
  fragen: Frage[];
}
