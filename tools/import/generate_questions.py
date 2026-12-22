#!/usr/bin/env python3
"""Generator für quellenbasierte Übungsfragen (Epic E7, Issue #11).

Erzeugt künstliche Single-Choice-Übungsfragen, die NICHT aus den offiziellen
Prüfungsbögen stammen, sondern aus in #10 live-verifizierten Fakten abgeleitet
und klar als ``herkunft = "generiert"`` markiert sind.

HARD RULES (siehe docs/concept/sources.md):
- Jede Frage genau EINE richtige Antwort (Single-Choice-Invariante).
- ``herkunft = "generiert"``  → in der App von der Prüfungssimulation ausgeschlossen.
- ``status = "geprueft"`` NUR wenn die zugrunde liegende Aussage in #10
  gegen eine offizielle Quelle BESTÄTIGT wurde; sonst ``unklar``.
- ``quelle`` + ``herkunftDetail.abrufdatum`` + offizielle Referenz-URL Pflicht.
- Stabile ``id`` = ``gen_`` + SHA1-Prefix des normalisierten Fragetexts
  (kein Kollidieren mit dem offiziellen Katalog, eigener Namespace).

Output: ``src/data/generated.json`` (Katalog-Form: {themengebiete, fragen}).
Idempotent: gleiche Eingabe → gleiche Datei.
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "src" / "data" / "generated.json"
ABRUFDATUM = "2026-06-30"

THEMENGEBIET_LABEL = {
    "HUNDEHALTUNG_TIERSCHUTZ": "Anforderungen an die Hundehaltung (Tierschutzrecht)",
    "SOZIALVERHALTEN_RASSE": "Sozialverhalten & rassespezifische Eigenschaften",
    "GEFAHRENSITUATIONEN": "Erkennen & Beurteilen von Gefahrensituationen",
    "ERZIEHUNG_AUSBILDUNG": "Erziehen & Ausbilden von Hunden",
    "RECHTSVORSCHRIFTEN": "Rechtsvorschriften für den Umgang mit Hunden",
}


def _norm(text: str) -> str:
    return re.sub(r"[\s\W_]+", " ", text.lower()).strip()


def _qid(frage: str) -> str:
    return "gen_" + hashlib.sha1(_norm(frage).encode("utf-8")).hexdigest()[:8]


def make_frage(spec: dict[str, Any]) -> dict[str, Any]:
    """Baut ein vollständiges Frage-Objekt aus einer kompakten Spec.

    spec: {frage, optionen:[texte], richtig:int, erklaerung, themengebiet,
           bundeslandbezug, quelle, ref_url, status?}
    """
    optionen = [
        {"id": f"o{i}", "text": t, "istRichtig": i == spec["richtig"]}
        for i, t in enumerate(spec["optionen"])
    ]
    richtige = [o for o in optionen if o["istRichtig"]]
    if len(richtige) != 1:
        raise ValueError(f"Single-Choice verletzt ({len(richtige)} richtig): {spec['frage']!r}")
    if len(optionen) < 3:
        raise ValueError(f"Zu wenige Optionen (<3): {spec['frage']!r}")
    return {
        "id": _qid(spec["frage"]),
        "frage": spec["frage"],
        "optionen": optionen,
        "erklaerung": spec.get("erklaerung"),
        "themengebiet": spec["themengebiet"],
        "unterthema": spec.get("unterthema"),
        "schwierigkeit": spec.get("schwierigkeit", "mittel"),
        "quelle": spec["quelle"],
        "herkunft": "generiert",
        "bundeslandbezug": spec.get("bundeslandbezug", "allgemein"),
        "status": spec.get("status", "geprueft"),
        "funddatum": ABRUFDATUM,
        "hatDistraktoren": True,
        "herkunftDetail": {
            "datei": "tools/import/generate_questions.py",
            "quellfiles": [spec["ref_url"]],
            "abrufdatum": ABRUFDATUM,
        },
    }


def build(specs: list[dict[str, Any]]) -> dict[str, Any]:
    fragen = [make_frage(s) for s in specs]
    ids = [f["id"] for f in fragen]
    dups = {i for i in ids if ids.count(i) > 1}
    if dups:
        raise ValueError(f"Doppelte IDs: {dups}")
    fragen.sort(key=lambda f: (f["themengebiet"], f["id"]))
    return {"themengebiete": THEMENGEBIET_LABEL, "fragen": fragen}


# --- Verifizierte Fakten (#10) → Übungsfragen -------------------------------
# Quelle der Fakten: docs/concept/sources.md (Live-Cross-Check 2026-06-30).
# Jede Aussage wurde gegen die genannte offizielle Quelle bestätigt.
sys.path.insert(0, str(Path(__file__).parent))
try:
    from generated_specs import SPECS  # type: ignore[import-not-found]
except ImportError:
    SPECS = []


def main() -> int:
    if not SPECS:
        print("Keine SPECS gefunden (tools/import/generated_specs.py fehlt).", file=sys.stderr)
        return 1
    katalog = build(SPECS)
    OUT.write_text(json.dumps(katalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"OK: {len(katalog['fragen'])} generierte Fragen -> {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
