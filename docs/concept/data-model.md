# Datenmodell — Fragenkatalog & Lernfortschritt

> Technologie-agnostisch. Zwei strikt getrennte Bereiche: **Fragenkatalog** (statisch, ausgeliefert, gleich für alle) und **Lernfortschritt** (local-first, pro Gerät/Nutzer). Siehe [CONCEPT.md](./CONCEPT.md).

## Frage (Fragenkatalog)

| Feld | Typ | Beschreibung |
|---|---|---|
| `id` | string | Stabil = Hash des **normalisierten** Fragetexts. Basis für Dedup + Lernhistorie. |
| `fragetext` | string | Wortlaut der Frage. |
| `optionen` | Option[] | Antwortoptionen; **genau eine** mit `istRichtig = true`. |
| `richtigeAntwortId` | string | Convenience-Verweis auf die richtige Option. |
| `erklaerung` | string? | Optional. Warum ist die Antwort richtig. |
| `themengebiet` | Themengebiet | Enum der 5 offiziellen Gebiete (siehe unten). `null`/`unklar` bis klassifiziert. |
| `govconnectKategorie` | string? | Original-Label der Quelle (Nachvollziehbarkeit). |
| `unterthema` | string? | Feinere Einordnung (z.B. „Parasiten", „Leinenpflicht Hannover"). |
| `schwierigkeit` | `leicht\|mittel\|schwer` | **Annahme**: Start `mittel`; Verfeinerung über Trefferquote. |
| `quelle` | string | z.B. „GovConnect Prüfungsbeispiel 1", „NHundG § 3", URL. |
| `herkunft` | `lokal\|offiziell\|web\|generiert` | Provenienz-Klasse. |
| `bundeslandbezug` | `niedersachsen\|hannover\|allgemein` | Rechtsraum-Tag. |
| `status` | `geprueft\|unklar\|widerspruechlich\|veraltet\|geaendert` | QS-Status. |
| `funddatum` | date | Wann erstmals erfasst. |
| `aenderungsdatum` | date? | Bei Korrektur/Override. |
| `herkunftDetail` | object | `{ datei, seite, abschnitt, abrufdatum? }`. |

### Option
| Feld | Typ | Beschreibung |
|---|---|---|
| `id` | string | Stabil innerhalb der Frage. |
| `text` | string | Antworttext. |
| `istRichtig` | boolean | **Single-Choice**: genau eine `true` pro Frage (Import-Invariante, Verstoß = Blocker). |

## Lernfortschritt (local-first, separat)

| Feld | Typ | Beschreibung |
|---|---|---|
| `frageId` | string | Verweis auf `Frage.id`. |
| `richtigCount` | int | Anzahl korrekt beantwortet. |
| `falschCount` | int | Anzahl falsch beantwortet. |
| `zuletztGesehen` | datetime | Für Spaced-Repetition. |
| `wiederholungsbedarf` | int | Steigt bei Fehler, sinkt bei wiederholt richtig. |
| `markiertUnsicher` | boolean | Nutzer-Flag. |
| `notiz` | string? | Freitext-Notiz pro Frage. |

### Simulation (Prüfungsverlauf, local-first)
`{ datum, proGebiet: { themengebiet, richtig, gesamt, bestanden }[], gesamtRichtig, gesamtScore, bestanden }`

## Themengebiet (Enum, einmal definiert)

```
THEMENGEBIET = {
  HUNDEHALTUNG_TIERSCHUTZ,   // 1 — GovConnect: "Haltung Pflege Gesundheit"
  SOZIALVERHALTEN_RASSE,     // 2 — GovConnect: "Zucht Fortpflanzung Rasse Aggression"
  GEFAHRENSITUATIONEN,       // 3 — GovConnect: "Gefahrensituation Kommunikation"
  ERZIEHUNG_AUSBILDUNG,      // 4 — GovConnect: "Erziehung Lernverhalten"
  RECHTSVORSCHRIFTEN,        // 5 — GovConnect: "Hund Recht Leinenzwang"
}
```

> Enum **einmal** definieren, überall importieren — nie als String-Literal duplizieren.

## Invarianten (Import-Validierung)

1. Genau **eine** Option mit `istRichtig = true` pro Frage.
2. `id` eindeutig (Dedup-Garantie).
3. `themengebiet` gesetzt ODER `status = unklar` (Prüfungsmodus schließt `unklar` aus).
4. `herkunft` + `quelle` + `funddatum` immer gesetzt (keine Frage ohne Provenienz).
