import { describe, it, expect } from "vitest";
import type { Frage, Themengebiet, Status } from "../types/question";
import { THEMENGEBIET_KEYS } from "../types/question";
import {
  PRUEFUNG,
  istPruefungstauglich,
  selectExam,
  evaluateExam,
} from "./exam";

function frage(
  id: string,
  tg: Themengebiet,
  correctIdx = 0,
  status: Status = "geprueft",
): Frage {
  return {
    id,
    frage: `Frage ${id}?`,
    optionen: [0, 1, 2, 3].map((k) => ({
      id: `${id}_${k}`,
      text: `Option ${k}`,
      istRichtig: k === correctIdx,
    })),
    erklaerung: null,
    themengebiet: tg,
    schwierigkeit: "mittel",
    quelle: "test",
    herkunft: "lokal",
    bundeslandbezug: "allgemein",
    status,
    funddatum: "2026-06-30",
    herkunftDetail: { datei: "test", quellfiles: ["test"] },
  };
}

/** Katalog mit n Fragen je Gebiet. */
function katalog(n: number): Frage[] {
  const out: Frage[] = [];
  for (const tg of THEMENGEBIET_KEYS) {
    for (let i = 0; i < n; i++) out.push(frage(`${tg}_${i}`, tg, i % 4));
  }
  return out;
}

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

describe("istPruefungstauglich", () => {
  it("akzeptiert valide Frage", () => {
    expect(istPruefungstauglich(frage("a", "RECHTSVORSCHRIFTEN"))).toBe(true);
  });
  it("lehnt unklar/widerspruechlich ab", () => {
    expect(istPruefungstauglich(frage("a", "RECHTSVORSCHRIFTEN", 0, "unklar"))).toBe(false);
    expect(
      istPruefungstauglich(frage("a", "RECHTSVORSCHRIFTEN", 0, "widerspruechlich")),
    ).toBe(false);
  });
  it("lehnt Frage ohne Distraktoren ab", () => {
    const f = frage("a", "RECHTSVORSCHRIFTEN");
    f.optionen = [{ id: "a_0", text: "x", istRichtig: true }];
    f.hatDistraktoren = false;
    expect(istPruefungstauglich(f)).toBe(false);
  });
  it("lehnt Frage mit !=1 richtigen Optionen ab", () => {
    const f = frage("a", "RECHTSVORSCHRIFTEN");
    f.optionen[1]!.istRichtig = true;
    expect(istPruefungstauglich(f)).toBe(false);
  });
  it("lehnt generierte Übungsfragen ab (kein Prüfungsmaterial)", () => {
    const f = frage("a", "RECHTSVORSCHRIFTEN");
    f.herkunft = "generiert";
    expect(istPruefungstauglich(f)).toBe(false);
  });
});

describe("selectExam schließt generierte Fragen aus", () => {
  it("ignoriert generierte Fragen bei der Zusammenstellung", () => {
    const basis = katalog(7);
    const generiert = basis.map((f) => ({ ...f, id: `gen_${f.id}`, herkunft: "generiert" as const }));
    // Mit 7 offiziellen je Gebiet + generierten Extras bleibt die Prüfung rein offiziell.
    const exam = selectExam([...basis, ...generiert], seeded(3));
    expect(exam).toHaveLength(PRUEFUNG.FRAGEN_GESAMT);
    expect(exam.every((f) => f.herkunft !== "generiert")).toBe(true);
  });
});

describe("selectExam", () => {
  it("liefert genau 35 Fragen, 7 je Gebiet", () => {
    const exam = selectExam(katalog(10), seeded(1));
    expect(exam).toHaveLength(PRUEFUNG.FRAGEN_GESAMT);
    for (const tg of THEMENGEBIET_KEYS) {
      expect(exam.filter((f) => f.themengebiet === tg)).toHaveLength(
        PRUEFUNG.FRAGEN_PRO_GEBIET,
      );
    }
  });
  it("wirft, wenn ein Gebiet < 7 taugliche Fragen hat", () => {
    expect(() => selectExam(katalog(6), seeded(1))).toThrow();
  });
  it("ist deterministisch bei gleichem RNG-Seed", () => {
    const a = selectExam(katalog(10), seeded(42)).map((f) => f.id);
    const b = selectExam(katalog(10), seeded(42)).map((f) => f.id);
    expect(a).toEqual(b);
  });
});

describe("evaluateExam", () => {
  const exam = selectExam(katalog(10), seeded(7));
  const allCorrect = (): Record<string, string | null> =>
    Object.fromEntries(
      exam.map((f) => [f.id, f.optionen.find((o) => o.istRichtig)!.id]),
    );

  it("alle richtig => bestanden, 100 %", () => {
    const r = evaluateExam(exam, allCorrect());
    expect(r.gesamtRichtig).toBe(35);
    expect(r.prozent).toBe(100);
    expect(r.bestanden).toBe(true);
    expect(r.knappDurchgefallen).toBe(false);
  });

  it("26 gesamt, aber ein Gebiet 3/7 => NICHT bestanden, knapp markiert", () => {
    const ans = allCorrect();
    // Ein Gebiet auf 3/7 drücken (4 Fragen falsch beantworten),
    // sonst überall richtig. Gesamt = 35 - 4 = 31 (>=26).
    const tg = THEMENGEBIET_KEYS[2];
    const ids = exam.filter((f) => f.themengebiet === tg).map((f) => f.id);
    for (const id of ids.slice(0, 4)) ans[id] = null;
    const r = evaluateExam(exam, ans);
    expect(r.gesamtRichtig).toBe(31);
    expect(r.gesamtquoteErreicht).toBe(true);
    const g = r.proGebiet.find((x) => x.themengebiet === tg)!;
    expect(g.richtig).toBe(3);
    expect(g.bestanden).toBe(false);
    expect(r.bestanden).toBe(false);
    expect(r.knappDurchgefallen).toBe(true);
  });

  it("Gesamtquote knapp verfehlt (25) => nicht bestanden", () => {
    const ans = allCorrect();
    // 10 Fragen falsch, aber so verteilt dass jedes Gebiet >=4 bleibt:
    // 2 pro Gebiet falsch => je 5/7 (>=4 ok), gesamt 35-10=25 (<26).
    for (const tg of THEMENGEBIET_KEYS) {
      const ids = exam.filter((f) => f.themengebiet === tg).map((f) => f.id);
      for (const id of ids.slice(0, 2)) ans[id] = null;
    }
    const r = evaluateExam(exam, ans);
    expect(r.gesamtRichtig).toBe(25);
    expect(r.gesamtquoteErreicht).toBe(false);
    expect(r.alleGebieteBestanden).toBe(true);
    expect(r.bestanden).toBe(false);
  });

  it("Grenzfall genau 26 gesamt und jedes Gebiet >=4 => bestanden", () => {
    const ans = allCorrect();
    // 9 falsch, verteilt so dass kein Gebiet unter 4 fällt:
    // Gebiet0: 3 falsch (4/7), Gebiete1-3: je 2 falsch (5/7), Gebiet4: 0 falsch.
    // 3+2+2+2 = 9 falsch => 26 richtig.
    const falschProGebiet = [3, 2, 2, 2, 0];
    THEMENGEBIET_KEYS.forEach((tg, idx) => {
      const ids = exam.filter((f) => f.themengebiet === tg).map((f) => f.id);
      for (const id of ids.slice(0, falschProGebiet[idx])) ans[id] = null;
    });
    const r = evaluateExam(exam, ans);
    expect(r.gesamtRichtig).toBe(26);
    expect(r.gesamtquoteErreicht).toBe(true);
    expect(r.alleGebieteBestanden).toBe(true);
    expect(r.bestanden).toBe(true);
  });
});
