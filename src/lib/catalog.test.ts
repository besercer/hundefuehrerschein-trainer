import { describe, it, expect } from "vitest";
import { alleFragen, generierteFragen } from "./catalog";
import { istPruefungstauglich } from "./exam";

describe("generierte Übungsfragen (#11)", () => {
  it("ist nicht leer und alle als 'generiert' markiert", () => {
    expect(generierteFragen.length).toBeGreaterThan(0);
    expect(generierteFragen.every((f) => f.herkunft === "generiert")).toBe(true);
  });

  it("Single-Choice-Invariante: genau eine richtige Option je Frage", () => {
    for (const f of generierteFragen) {
      expect(f.optionen.filter((o) => o.istRichtig)).toHaveLength(1);
      expect(f.optionen.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("wird NIE als prüfungstauglich gewertet (kein Prüfungsmaterial)", () => {
    expect(generierteFragen.some((f) => istPruefungstauglich(f))).toBe(false);
  });

  it("hat eigenen ID-Namespace (gen_) und keine Duplikate", () => {
    const ids = generierteFragen.map((f) => f.id);
    expect(ids.every((id) => id.startsWith("gen_"))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("trägt Provenienz: Quelle + Abrufdatum + Referenz", () => {
    for (const f of generierteFragen) {
      expect(f.quelle).toBeTruthy();
      expect(f.herkunftDetail.abrufdatum).toBeTruthy();
      expect(f.herkunftDetail.quellfiles.length).toBeGreaterThan(0);
    }
  });

  it("verunreinigt den offiziellen Katalog nicht", () => {
    expect(alleFragen.some((f) => f.herkunft === "generiert")).toBe(false);
    const offIds = new Set(alleFragen.map((f) => f.id));
    expect(generierteFragen.some((f) => offIds.has(f.id))).toBe(false);
  });
});
