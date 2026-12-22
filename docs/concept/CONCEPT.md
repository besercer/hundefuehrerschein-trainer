# Konzept — Lern-Webanwendung Hundeführerschein Niedersachsen

> Kanonisches Produktkonzept. Technologie-agnostisch (Tech-Empfehlung getrennt in `docs/adr/ADR-002-tech-stack.md`).
> Detaildokumente: [data-model.md](./data-model.md) · [import-pipeline.md](./import-pipeline.md) · [sources.md](./sources.md)

## 1. Zielbild

Eine kleine, fokussierte, **private**, deutschsprachige, **local-first** Web-App zur Vorbereitung auf die **theoretische Sachkundeprüfung (Hundeführerschein) in Niedersachsen** (Bezug Hannover). Sie priorisiert **schnelles, sicheres Bestehen** über akademische Vollständigkeit. Kein Login, kein Server, kein Tracking. Jede Frage zeigt Quelle, Herkunft, Status und Themengebiet transparent an.

**Prüfungsrahmen** (Anbieter GovConnect / hundehalter-nds.de): 35 Fragen, 5 Themengebiete × 7 Fragen, Single-Choice (genau eine richtige Antwort), 45 Minuten. **Bestehen** bei ≥ 26/35 gesamt (≥ 70 %) **und** ≥ 4/7 je Themengebiet.

## 2. Materialbefund (verifiziert)

Quelle: 17 PDFs in `material/` (lokal, nicht versioniert — Urheberrecht).

| Datei | Inhalt | Format | Rolle |
|---|---|---|---|
| `Prüfungsbeispiel 1–15.pdf` | je 35 Fragen, 4 Optionen, 1 richtig | Fett + „←Richtige Antwort"; `X` = abgegebene Antwort (≠ richtig bei Fehlversuch) | Haupt-Fragenpool |
| `geänderte Fragen.pdf` | korrigierte Fragen | Optionen 1–4, **grün = richtig**, „Falsch:" markiert | **Vorrang** |
| `Nds.Rechtsfragen.pdf` | 12 NDS-Rechts-Q&A, nur richtige Antwort | Frage + Antwortsatz, keine Distraktoren | NDS-Tag + Antwort-Schlüssel |

**Harte Realitäten:** (1) richtige Antwort = „Richtige Antwort"/grün, **nie das `X`**; (2) Themengebiet ist **nicht pro Frage** getaggt → Klassifikation + Review nötig; (3) 5 GovConnect-Kategorien mappen 1:1 auf die 5 offiziellen Themengebiete; (4) hohe Redundanz → Dedup zwingend; (5) Konflikt-Präzedenz `geändert > NDS-offiziell > Exam`; (6) Umlaut-Dateinamen brauchen Unicode-Normalisierung; (7) Fragen sind urheberrechtlich geschützt → Repo privat.

## 3. Funktionsumfang

- **Fragenkatalog** + Filter (Themengebiet, Quelle, Herkunft, Bundeslandbezug, Status, Schwierigkeit, „unsicher").
- **Lernmodi**: Schnelllernen · Karteikarten · Quiz je Themengebiet.
- **Prüfungsmodus** (§5): 35 Fragen / 7 je Gebiet / 45-Min-Timer / echte Bestehenslogik.
- **Fokusmodi**: falsch beantwortete Fragen · NDS-/Hannover-Rechtsfragen.
- **Wiederholung nach Lernstand** (leichte Spaced-Repetition).
- **Statistik**: Quote je Gebiet · Rechtsfragen-Score · Simulationsverlauf · Bestehenswahrscheinlichkeit (klar als Schätzung markiert).
- **Pro Frage**: Erklärung ein-/ausblendbar · Quellenansicht · „unsicher" markieren · Notizfeld.
- **Export** einer Schwächen-Lernliste (Datei-Download, kein Server).

## 4. Nutzerführung

**Startseite**: Lernfortschritt · heutige Empfehlung · Buttons „Schnell lernen", „Prüfung simulieren", „Falsche Fragen wiederholen", „Niedersachsen-Recht lernen".
**Frageansicht**: Frage · Optionen · Auswahl · direkte Rückmeldung (optional) · Erklärung · Quelle · Themengebiet · „unsicher" · Notizfeld.
**Statistik**: Gesamtfortschritt · Trefferquote je Gebiet · kritischste Fragen · Rechtsfragen-Score · Simulationsverlauf · Bestehensschätzung (markiert).

## 5. Prüfungslogik (exakt)

- **35 Fragen**, **7 je Themengebiet**; bevorzugt nicht zuletzt gesehene.
- **Single-Choice**, genau eine Option wählbar.
- **45-Minuten-Timer**, sichtbar, Auto-Abgabe bei 0.
- **Bestehen** ⟺ `gesamt ≥ 26/35` **UND** `je Themengebiet ≥ 4/7`.
- **Edge Case (explizit anzeigen)**: ≥ 70 % gesamt, aber ein Gebiet < 4/7 → **nicht bestanden** + Hinweis welches Gebiet.
- **Auswertung**: Punkte, %, bestanden gesamt?, bestanden je Gebiet?, Liste falscher Fragen mit richtiger Antwort + Erklärung, schwächste Gebiete, personalisierter Wiederholungsplan.

## 6. Lernlogik (Priorisierung auf schnelles Bestehen)

(1) lokale Bögen → (2) geänderte Fragen → (3) NDS-Rechtsfragen → (4) Fehler wiederholen → (5) Simulationen → (6) nach jeder Sim schwächstes Gebiet → (7) kurz vor Prüfung nur Fehler + Rechtsfragen + markierte Unsicherheiten. `wiederholungsbedarf` steigt bei Fehlern, sinkt bei wiederholt richtig.

## 7. Themengebiete (kanonisch + Mapping)

| # | Offizielles Themengebiet | GovConnect-Label |
|---|---|---|
| 1 | Anforderungen an die Hundehaltung unter Berücksichtigung des Tierschutzrechts | Haltung Pflege Gesundheit |
| 2 | Sozialverhalten von Hunden und rassespezifische Eigenschaften | Zucht Fortpflanzung Rasse Aggression |
| 3 | Erkennen und Beurteilen von Gefahrensituationen mit Hunden | Gefahrensituation Kommunikation |
| 4 | Erziehen und Ausbilden von Hunden | Erziehung Lernverhalten |
| 5 | Rechtsvorschriften für den Umgang mit Hunden | Hund Recht Leinenzwang |

## 8. Inhaltliche Schwerpunkte (Prüfungsrelevanz)

Sachkunde nach NHundG (§ 3), Theorie vor Haltung / Praxis im 1. Jahr, anerkannte Prüfer, Zentrales Hunderegister Niedersachsen, Kennzeichnung/Mikrochip (ab 6 Monaten), Haftpflicht-Pflicht in NDS, tierschutzrechtliche Grundanforderungen, Brut-/Setzzeit (1. April–15. Juli) + Anleinpflicht freie Landschaft, **Hannover-spezifische** Leinenpflicht/Ausnahmen (öffentliche Anlagen, Stadtbezirk Mitte, Fußgängerzonen, Einkaufszentren, Kitas/Schulen), gefährliche Hunde / behördliche Anordnungen / Wesenstest (keine Rasselisten in NDS), Sozialverhalten/Körpersprache/Stress/Angst/Aggression, Lernverhalten/positive Verstärkung/Strafe/Überforderung, Gesundheit/Pflege/Impfungen/Parasiten/Schmerzerkennung, Haltung/Bewegung/Ruhebedürfnis, Mensch-Hund-Kommunikation, Gefahrensituationen (Kinder, Fremde, andere Hunde, Verkehr, Wild).

## 9. Datenschutz / Privatheit

Local-first: alle Lerndaten im Browser-Speicher (IndexedDB/localStorage). Kein Server, kein Login, kein Tracking/Analytics → keine personenbezogene Verarbeitung durch Dritte. Export = nutzerausgelöster Download. Repo privat (Urheberrecht). Siehe [ADR-001](../adr/ADR-001-local-first-storage.md).

## 10. Qualitätssicherung & Quellenstrategie

Siehe [sources.md](./sources.md). Kurz: keine Frage ohne Quelle/Kennzeichnung; offizielle Quellen > private; Rechtsfragen nur mit offizieller Referenz; NDS/Hannover/allgemein getrennt; veraltet/widersprüchlich sichtbar; bei Widerspruch markieren statt raten; generierte Fragen klar getrennt; nur Single-Choice mit genau einer richtigen Antwort; keine erfundenen „Originalfragen".

## 11. Fehler- & Konfliktbehandlung

Präzedenz `geaendert > offiziell(NDS) > Exam`. Genau eine richtige Option erzwungen (Import-Validierung; Verstoß = Blocker). Fehlende Themengebiet-Zuordnung → im Prüfungsmodus ausgeschlossen, im Katalog als `unklar` sichtbar. Widersprüche → Status `widerspruechlich` + UI-Warnhinweis.

## 12. Abnahmekriterien

- [ ] Alle lokalen Übungsfragen importiert & dedupliziert
- [ ] Geänderte Fragen vorrangig berücksichtigt
- [ ] Jede Frage einem der 5 Themengebiete zugeordnet (oder `unklar` sichtbar)
- [ ] Prüfungsmodus: exakt 35 Fragen, 7 je Themengebiet
- [ ] Timer 45 Minuten
- [ ] Bestehenslogik: Gesamtquote **und** Themengebietsquote korrekt
- [ ] NDS-/Hannover-Rechtsfragen gesondert trainierbar
- [ ] Quellen & Unsicherheiten sichtbar
- [ ] Falsche Fragen gezielt wiederholbar
- [ ] Keine Technologieentscheidung im Kernkonzept vorweggenommen

## 13. Ausbaustufen → Epics

| Stufe | Epic | Inhalt |
|---|---|---|
| Fundament | **E0** Projekt-Fundament & Datenmodell | Spec, local-first Storage, App-Shell, Themengebiet-Enum |
| 1 | **E1** Import- & Bereinigungs-Pipeline | PDF→Fragen, Dedup, Präzedenz, Klassifikation, Status/Herkunft |
| 1 | **E2** Lernmodi | Katalog+Filter, Schnelllernen, Karteikarten, Quiz/Gebiet, Erklärung/Quelle/Notiz/Unsicher |
| 2 | **E3** Prüfungsmodus | 35Q/7-je-Gebiet, 45-Min-Timer, Bestehenslogik, Auswertung, Wiederholungsplan |
| 4 | **E4** Fokus-/Schwächen-Modi | Falsche Fragen, NDS/Hannover-Recht-Fokus, Wiederholung nach Lernstand |
| 4 | **E5** Statistik & Fortschritt | Quote/Gebiet, Rechtsfragen-Score, Sim-Verlauf, Bestehens-Schätzung |
| 3 | **E6** Webrecherche & Quellenprüfung | Quellenstrategie, Verifikation, Konfliktmarkierung |
| 5 | **E7** Generierte Zusatzfragen | markiert, quellenbasiert, Single-Choice |
| quer | **E8** Datenschutz, QS & Abnahme | Validierungen, Abnahme-Checkliste, Repo-Privacy |

## 14. Annahmen (gekennzeichnet)

- **Schwierigkeitsgrad** ist nicht in der Quelle → Start `mittel`, Verfeinerung über Trefferquote.
- **Themengebiet-Zuordnung** pro Frage wird assistiert klassifiziert + manuell freigegeben (Status `unklar` bis bestätigt).
- Unique-Fragenzahl nach Dedup unbekannt bis Import — Schätzung ~150–250 (15×35 mit hoher Überschneidung); wird nach Import faktisch ersetzt.
