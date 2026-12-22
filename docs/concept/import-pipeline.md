# Import- & Recherche-Pipeline

> Wie aus den Quell-PDFs ein sauberer, deduplizierter, getaggter Fragenkatalog entsteht. Siehe [data-model.md](./data-model.md), [sources.md](./sources.md).

## Quellen (lokal)

17 PDFs in `material/` (nicht versioniert):
- `Prüfungsbeispiel 1–15.pdf` — Haupt-Fragenpool (je 35 Fragen, 4 Optionen).
- `geänderte Fragen.pdf` — Korrekturen (**Vorrang**).
- `Nds.Rechtsfragen.pdf` — NDS-Rechts-Q&A (Tag + Antwort-Schlüssel).

## Import-Schritte (mit manuellem Review-Gate)

1. **Text-Extraktion** — PDF→Text. **Unicode-Normalisierung** der Dateipfade (NFC/NFD), sonst „file not found" bei Umlaut-Namen. (Workaround verifiziert: Kopie mit ASCII-Namen funktioniert.)
2. **Parsing** — Fragen (`N.)`) + Optionen erkennen. **Richtige Antwort = Markierung „←Richtige Antwort" (fett) bzw. grün** in `geänderte Fragen`. **Niemals das angekreuzte `X`** (das ist nur die abgegebene Antwort des Prüflings — bei Fehlversuchen ≠ richtig).
3. **Override-Tabelle** — `geänderte Fragen` zuerst einlesen → Korrektur-Map (Fragetext → richtige Option). Markierte „Falsch:"-Optionen als nicht-richtig führen.
4. **NDS-Overlay** — `Nds.Rechtsfragen.pdf` per Text-Match auf Pool-Fragen abbilden → `bundeslandbezug = niedersachsen`, richtige Antwort verifizieren.
5. **Dedup** — über `id` (Hash des normalisierten Fragetexts: lowercase, Whitespace/Interpunktion vereinheitlicht). Varianten zusammenführen, beste Quelle behalten.
6. **Themengebiet-Klassifikation** — assistiert (Keyword-/LLM-gestützt) → Vorschlag; Status bleibt `unklar` bis **manuell freigegeben**. (Quelle taggt Fragen nicht pro Stück.)
7. **Konfliktbehandlung** — widersprüchliche Antworten zwischen Quellen → `status = widerspruechlich`, **nicht raten**, zur manuellen Prüfung markieren.
8. **Provenienz** — jede Frage erhält `herkunftDetail { datei, seite, abschnitt }` + `funddatum`.

## Konflikt-Präzedenz (HARD RULE)

```
geänderte Fragen   (status = geaendert)      ← höchste Priorität
   > Nds.Rechtsfragen (offiziell, NDS)
   > Prüfungsbeispiel-Bögen (Exam)
```

Bei gleicher Frage gewinnt die höher priorisierte Quelle für die richtige Antwort. Echter inhaltlicher Widerspruch ohne klare Präzedenz → `widerspruechlich`.

## Output

Versionierter, statischer Fragenkatalog (z.B. `questions.json`) — der App-seitig gebündelt ausgeliefert wird. Lernfortschritt bleibt davon getrennt (local-first).

## Webrecherche (Stufe 3) — durchgeführt 2026-06-30

Quellen-Priorität und Verifikationsregeln: siehe [sources.md](./sources.md). Jede übernommene Web-Frage: `herkunft = web` (oder `offiziell`/`generiert`), `quelle` = URL, `herkunftDetail.abrufdatum` gesetzt. Rechtsfragen nur mit offizieller Referenz.

**Status (#10):** Live-Cross-Verifikation aller rechtsbezogenen Antworten gegen offizielle Quellen (NI-VORIS, LAVES, ML Nds., gesetze-im-internet.de, hannover.de) abgeschlossen — **0 fehlerhafte Einträge**, Abrufdaten im Register. Details: [sources.md § Live-Cross-Verifikation](./sources.md).

## Generierte Übungsfragen (Stufe 5, #11)

`tools/import/generate_questions.py` erzeugt aus verifizierten Fakten (`generated_specs.py`) quellenbasierte Single-Choice-Übungsfragen nach `src/data/generated.json`. Invarianten: genau eine richtige Option, `herkunft = "generiert"`, `abrufdatum` + Referenz-URL Pflicht, eigener ID-Namespace (`gen_`). In der App: eigener Übungsmodus, „Generiert"-Badge, **von Prüfungssimulation und offizieller Statistik ausgeschlossen**.

## Verifikation (Stichproben)

- 10 Fragen aus 3 Bögen: richtige Antwort = „Richtige Antwort"-Markierung (nicht X).
- `geänderte Fragen` überschreibt Exam-Antwort.
- Brut-/Setzzeit-, Haftpflicht-, Sachkundenachweis-Frage (in NDS-Datei **und** Exam 1) erscheint genau **einmal**, `bundeslandbezug = niedersachsen`.
