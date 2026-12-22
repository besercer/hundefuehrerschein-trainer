#!/usr/bin/env python3
"""Build the question catalog (src/data/questions.json) from extracted raw JSON.

Reproducible transform step of the import pipeline (docs/concept/import-pipeline.md):
  raw extraction (vision, committed under tools/import/raw/)  ->  merge / dedup /
  precedence (changed > NDS > exam) / NDS tagging / Themengebiet classification /
  validation  ->  src/data/questions.json + tools/import/report.json

Dedup key = normalized(frage) + normalized(options): identical questions merge,
but a generic stem reused with different options stays as distinct questions.

Stdlib only. Run:  python tools/import/build_questions.py
"""
from __future__ import annotations
import json, re, hashlib, glob, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = Path(__file__).resolve().parent / "raw"
OUT = ROOT / "src" / "data" / "questions.json"
REPORT = Path(__file__).resolve().parent / "report.json"
TODAY = "2026-06-30"

TG = {
    "HUNDEHALTUNG_TIERSCHUTZ": "Anforderungen an die Hundehaltung (Tierschutzrecht)",
    "SOZIALVERHALTEN_RASSE": "Sozialverhalten & rassespezifische Eigenschaften",
    "GEFAHRENSITUATIONEN": "Erkennen & Beurteilen von Gefahrensituationen",
    "ERZIEHUNG_AUSBILDUNG": "Erziehen & Ausbilden von Hunden",
    "RECHTSVORSCHRIFTEN": "Rechtsvorschriften für den Umgang mit Hunden",
}

# Weighted keyword heuristic (Review-Gate / Story #17 verfeinert später).
KEYWORDS = {
    "RECHTSVORSCHRIFTEN": [
        "leine", "anlein", "leinenzwang", "brut- und setzzeit", "setzzeit",
        "versicherung", "haftpflicht", "kennzeichn", "mikrochip", "hunderegister",
        "register", "sachkunde", "gesetz", "behörde", "gefährlich", "wesenstest",
        "steuer", "verboten", "haftung", "verantwortlich für den schaden", "mitgeführt",
        "mitführen", "nhundg", "kampfhund", "erlaubnis des vermieters", "anbindehaltung",
        "handel mit hunden", "verkauft", "anschaffen", "mietvertrag", "kommunal",
        "spielplatz", "16 jahren",
    ],
    "ERZIEHUNG_AUSBILDUNG": [
        "lernen ihr leben", "kommando", "„sitz", "einüben", "üben", "übung",
        "training", "hundeschule", "belohn", "strafe", "bestraf", "beißhemmung",
        "erzieh", "abrufen", "marotten", "konsequent", "leckerchen", "spielerisch",
        "lernfähig", "trainer", "lernverhalten", "gehorch",
    ],
    "GEFAHRENSITUATIONEN": [
        "fremder hund", "gebissen", "beißen sich", "knurr", "greift", "stürmt",
        "passant", "verkehr", "rauferei", "schlägerei", "wie verhalten sie sich",
        "wie verhält", "eingreifen", "schützend", "kommen auf sie zu",
        "zwei hunde sich beißen", "angesprungen", "bedroht", "notfall",
    ],
    "SOZIALVERHALTEN_RASSE": [
        "rasse", "zucht", "fortpflanzung", "deckakt", "läufig", "hündin", "rüde",
        "wolf", "urahn", "aggress", "dominan", "rudel", "sozialisier", "sozialkontakt",
        "körpersprache", "beschwichtig", "unterwürf", "angst", "schlechtes gewissen",
        "problemhund", "wedeln", "ducken", "lefzen", "schwanz", "ohren", "mimik",
        "welpen aus dieser quelle", "züchter",
    ],
    "HUNDEHALTUNG_TIERSCHUTZ": [
        "futter", "fütter", "knochen", "fleisch", "gesundheit", "fieber",
        "körpertemperatur", "floh", "parasit", "wurm", "zecke", "impf", "fell",
        "pflege", "krankheit", "schmerz", "ernährung", "kosten", "ruhebed",
        "bewegung", "auslauf", "zwinger", "wasser", "vergiftung", "giftig",
        "kastrat", "tierheim",
    ],
}

def norm(s: str) -> str:
    s = s.strip().lower()
    s = s.replace("„", '"').replace("“", '"').replace("”", '"').replace("’", "'")
    s = re.sub(r"\s+", " ", s)
    s = re.sub(r"^[\.…\s]+", "", s)  # führende Punkte/Ellipsen (z.B. "...er über")
    s = re.sub(r"[\.!?:;,\-\"'()…]+$", "", s)  # abschließende Satzzeichen/Ellipsen
    return s

def cid(frage: str, optionen: list[str]) -> str:
    key = norm(frage) + "||" + "|".join(sorted(norm(o) for o in optionen))
    return "q_" + hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]

def classify(frage: str, optionen: list[str]) -> tuple[str, int]:
    text = norm(frage + " " + " ".join(optionen))
    scores = {tg: 0 for tg in TG}
    for tg, kws in KEYWORDS.items():
        for kw in kws:
            if kw in text:
                scores[tg] += 1
    best = max(scores, key=lambda k: scores[k])
    return (best, scores[best]) if scores[best] > 0 else ("HUNDEHALTUNG_TIERSCHUTZ", 0)

def load(name_glob: str) -> list[dict]:
    out = []
    for p in sorted(glob.glob(str(RAW / name_glob))):
        with open(p, encoding="utf-8") as f:
            out.extend(json.load(f))
    return out

def make_q(i, q, *, herkunft, quelle, status, land="allgemein", aend=None, nds_card=False):
    tg, conf = classify(q["frage"], q.get("optionen", []))
    base = {
        "id": i, "frage": q["frage"].strip(),
        "optionen": [{"id": f"{i}_{k}", "text": o.strip(),
                      "istRichtig": (k == q["richtigeIndex"])}
                     for k, o in enumerate(q["optionen"])],
        "erklaerung": None, "themengebiet": tg, "themengebietKonfidenz": conf,
        "govconnectKategorie": None, "unterthema": None, "schwierigkeit": "mittel",
        "quelle": quelle, "herkunft": herkunft, "bundeslandbezug": land, "status": status,
        "funddatum": TODAY, "aenderungsdatum": aend,
        "herkunftDetail": {"datei": q["datei"], "quellfiles": [q["datei"]]},
    }
    return base

def main() -> int:
    exams = load("exam_part*.json")
    changed = load("changed.json")
    nds = load("nds.json")
    report = {"raw_exam": len(exams), "raw_changed": len(changed), "raw_nds": len(nds),
              "answer_conflicts": [], "nds_matched": 0, "nds_unmatched": [],
              "changed_matched": 0, "changed_new": 0, "nds_text_tagged": 0,
              "richtigeIndex_minus1": 0}

    catalog: dict[str, dict] = {}
    by_frage: dict[str, list[str]] = {}

    # --- 1) Exam questions: dedup by (frage+options) -------------------------
    for q in exams:
        if q.get("richtigeIndex", -1) == -1:
            report["richtigeIndex_minus1"] += 1; continue
        i = cid(q["frage"], q["optionen"])
        if i not in catalog:
            catalog[i] = make_q(i, q, herkunft="lokal",
                                quelle=f"GovConnect Prüfungsbeispiel ({q['datei']})",
                                status="geprueft")
            by_frage.setdefault(norm(q["frage"]), []).append(i)
        else:
            ex = catalog[i]
            if q["datei"] not in ex["herkunftDetail"]["quellfiles"]:
                ex["herkunftDetail"]["quellfiles"].append(q["datei"])
            # identical options -> correct index must agree
            new_correct = q["optionen"][q["richtigeIndex"]]
            cur = next((o["text"] for o in ex["optionen"] if o["istRichtig"]), None)
            if cur and norm(new_correct) != norm(cur):
                ex["status"] = "widerspruechlich"
                report["answer_conflicts"].append({"id": i, "frage": ex["frage"][:80],
                                                    "a": cur, "b": new_correct})

    # --- 2) changed.json overrides (highest precedence), match by frage ------
    for q in changed:
        targets = by_frage.get(norm(q["frage"]), [])
        if targets:
            report["changed_matched"] += 1
            for i in targets:
                ex = catalog[i]
                ex["optionen"] = [{"id": f"{i}_{k}", "text": o.strip(),
                                   "istRichtig": (k == q["richtigeIndex"])}
                                  for k, o in enumerate(q["optionen"])]
                ex["status"] = "geaendert"; ex["herkunft"] = "offiziell"
                ex["quelle"] = "geänderte Fragen (offizielle Korrektur)"
                ex["aenderungsdatum"] = TODAY
        else:
            report["changed_new"] += 1
            i = cid(q["frage"], q["optionen"])
            catalog[i] = make_q(i, q, herkunft="offiziell",
                                quelle="geänderte Fragen (offizielle Korrektur)",
                                status="geaendert", aend=TODAY)
            by_frage.setdefault(norm(q["frage"]), []).append(i)

    # --- 3) NDS overlay: tag + verify answer, match by frage -----------------
    for n in nds:
        targets = by_frage.get(norm(n["frage"]), [])
        if targets:
            report["nds_matched"] += 1
            for i in targets:
                ex = catalog[i]
                ex["bundeslandbezug"] = "niedersachsen"
                ex["themengebiet"] = "RECHTSVORSCHRIFTEN"
                # Nds.Rechtsfragen ist offizielle Quelle -> Antwort autoritativ und
                # löst einen evtl. Exam-Dedup-Konflikt (widerspruechlich) auf.
                if ex["status"] != "geaendert":
                    match = [o for o in ex["optionen"]
                             if norm(o["text"]) == norm(n["richtigeAntwortText"])]
                    if match:
                        for o in ex["optionen"]:
                            o["istRichtig"] = (o is match[0])
                        ex["status"] = "geprueft"
                    else:  # NDS-Antwort nicht unter den Optionen -> echter Konflikt
                        ex["status"] = "widerspruechlich"
                        report["answer_conflicts"].append(
                            {"id": i, "frage": ex["frage"][:80],
                             "a": next((o["text"] for o in ex["optionen"] if o["istRichtig"]), ""),
                             "b": "[NDS] " + n["richtigeAntwortText"]})
        else:
            report["nds_unmatched"].append(n["frage"][:80])
            i = "q_nds_" + hashlib.sha1(norm(n["frage"]).encode()).hexdigest()[:10]
            catalog[i] = {
                "id": i, "frage": n["frage"].strip(),
                "optionen": [{"id": f"{i}_0", "text": n["richtigeAntwortText"].strip(),
                              "istRichtig": True}],
                "erklaerung": None, "themengebiet": "RECHTSVORSCHRIFTEN",
                "themengebietKonfidenz": 99, "govconnectKategorie": None,
                "unterthema": "Niedersachsen-Recht", "schwierigkeit": "mittel",
                "quelle": "Nds.Rechtsfragen (NHundG)", "herkunft": "offiziell",
                "bundeslandbezug": "niedersachsen", "status": "geprueft",
                "funddatum": TODAY, "aenderungsdatum": None, "hatDistraktoren": False,
                "herkunftDetail": {"datei": "nds", "quellfiles": ["nds"]},
            }

    # --- 3b) Text-based NDS tagging (Niedersachsen explizit erwähnt) ---------
    for q in catalog.values():
        if q["bundeslandbezug"] == "allgemein" and "niedersachsen" in norm(q["frage"]):
            q["bundeslandbezug"] = "niedersachsen"
            report["nds_text_tagged"] += 1

    # --- 3c) LLM-Klassifikation anwenden (Review-Gate, Story #17) ------------
    # classify_out*.json: { id: {tg, land} } — semantische Klassifikation,
    # überschreibt die Keyword-Heuristik (genauer). Land nur upgraden.
    clsmap: dict[str, dict] = {}
    for p in sorted(glob.glob(str(RAW / "classify_out*.json"))):
        with open(p, encoding="utf-8") as f:
            clsmap.update(json.load(f))
    applied = 0
    for q in catalog.values():
        c = clsmap.get(q["id"])
        if not c:
            continue
        applied += 1
        if c.get("tg") in TG:
            q["themengebiet"] = c["tg"]
            q["themengebietQuelle"] = "llm"
            q["themengebietKonfidenz"] = 90
        land = c.get("land", "allgemein")
        if land in ("niedersachsen", "hannover") and q["bundeslandbezug"] == "allgemein":
            q["bundeslandbezug"] = land
    report["classification_applied"] = applied

    # --- 4) Validation: exactly one correct option per MC question -----------
    questions = list(catalog.values())
    bad = []
    for q in questions:
        if len(q["optionen"]) >= 2:
            n_correct = sum(1 for o in q["optionen"] if o["istRichtig"])
            if n_correct != 1:
                bad.append({"id": q["id"], "n_correct": n_correct, "frage": q["frage"][:80]})
                q["status"] = "widerspruechlich"
    report["invalid_correct_count"] = bad

    # --- 5) Stats ------------------------------------------------------------
    by_tg, by_land, by_status = {}, {}, {}
    for q in questions:
        by_tg[q["themengebiet"]] = by_tg.get(q["themengebiet"], 0) + 1
        by_land[q["bundeslandbezug"]] = by_land.get(q["bundeslandbezug"], 0) + 1
        by_status[q["status"]] = by_status.get(q["status"], 0) + 1
    report.update(unique_questions=len(questions), by_themengebiet=by_tg,
                  by_bundeslandbezug=by_land, by_status=by_status,
                  low_confidence_classification=sum(
                      1 for q in questions if q.get("themengebietKonfidenz", 0) <= 1
                      and q.get("hatDistraktoren", True)))

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"themengebiete": TG, "fragen": questions},
                              ensure_ascii=False, indent=2), encoding="utf-8")
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK  unique={len(questions)}  exam_raw={len(exams)}  "
          f"changed_matched={report['changed_matched']} changed_new={report['changed_new']}  "
          f"nds_matched={report['nds_matched']} nds_unmatched={len(report['nds_unmatched'])} "
          f"nds_text_tagged={report['nds_text_tagged']}  "
          f"answer_conflicts={len(report['answer_conflicts'])} invalid={len(bad)}")
    print("by_themengebiet:", by_tg)
    print("by_bundeslandbezug:", by_land, " by_status:", by_status)
    print("low_confidence_classification:", report["low_confidence_classification"])
    return 0

if __name__ == "__main__":
    sys.exit(main())
