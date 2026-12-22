# Quellenstrategie & Quellenregister

> Wie Inhalte verifiziert und Quellen geführt werden. Siehe [import-pipeline.md](./import-pipeline.md).

## Quellen-Priorität (HARD RULE)

1. **Niedersächsisches Ministerium für Ernährung, Landwirtschaft und Verbraucherschutz (ML)** — oberste offizielle Quelle.
2. **NHundG** (Niedersächsisches Hundegesetz), insb. **§ 3 (Sachkunde)**.
3. **hundehalter-nds.de** — offizielle Prüfungsseite.
4. **LAVES Niedersachsen** — anerkannte Prüfer, FAQ, Literaturlisten, Infos zum Hundegesetz.
5. **hannover.de / Landeshauptstadt Hannover / Region Hannover** — lokale Anleinpflicht, Hundeverordnung, Hundeauslaufflächen, Brut-/Setzzeit.
6. **Nds. Wald- und Landschaftsordnungsrecht (NWaldLG)** — Anleinpflicht in der freien Landschaft.
7. Seriöse Hundeschulen / Tierarztpraxen / Ausbildungsstellen — **nur ergänzend**, nie alleinige Wahrheit bei Rechtsfragen.
8. Foren / Blogs / private Sammlungen — **nur Hinweisgeber**, nie ungeprüft übernehmen.

## Verifikationsregeln

- Keine Frage ohne Quelle/Kennzeichnung gespeichert.
- **Rechtsfragen nur mit offizieller Referenz** (Quelle 1–6) übernehmen.
- Quellendatum prüfen; **jede Webquelle mit Abrufdatum** (`herkunftDetail.abrufdatum`).
- NDS-spezifisch / Hannover-spezifisch / allgemein **trennen** (`bundeslandbezug`); Hannover gesondert markieren.
- Veraltet/widersprüchlich **sichtbar kennzeichnen** (`status = veraltet|widerspruechlich`).
- Bei widersprüchlichen Angaben **nicht raten** → als Konflikt markieren.
- **Keine erfundenen „Originalfragen".** Künstlich erstellte Übungsfragen klar als `herkunft = generiert` markieren, quellenbasiert.
- **Single-Choice only**: genau eine richtige Antwort pro Frage.
- **Urheberrecht**: Die Fragen stammen aus öffentlich zugänglichen Prüfungsbeispielen; Rechte bei den Urhebern, nicht von der MIT-Lizenz des Codes erfasst (siehe README).

## Herkunft der aktuellen Antworten (Stand 2026-06-30)

Die 223 Fragen + Antworten stammen aus **offiziellen Primärquellen**:
- **GovConnect-Prüfungsbeispiele** (offizieller Prüfungsanbieter der Hundehalterprüfung Nds.) — richtige Antwort jeweils aus der amtlichen Fett-Markierung.
- **`Nds.Rechtsfragen.pdf`** (offizieller NDS-Rechtsfragen-Schlüssel) — autoritativ; löst Exam-Konflikte.
- **`geänderte Fragen.pdf`** (offizielle Korrektur) — höchste Präzedenz.

## Offizielle Referenzquellen (Register)

| ID | Quelle | URL | Bezug | Status |
|---|---|---|---|---|
| S-NHundG | Niedersächsisches Hundegesetz (NHundG), §§ 3,4,5,7,10,13,16 | https://voris.wolterskluwer-online.de | Sachkunde, Versicherung, Kennzeichnung, gefährliche Hunde, Register | **Live verifiziert 2026-06-30** |
| S-ML | Nds. Ministerium f. Ernährung, Landwirtschaft, Verbraucherschutz (FAQ/PM) | https://www.ml.niedersachsen.de | Leinenpflicht freie Landschaft, Brut-/Setzzeit | **Live verifiziert 2026-06-30** |
| S-HUNDNDS | Offizielle Prüfungsseite | https://www.hundehalter-nds.de | Prüfungsablauf, Fragen | Primärquelle (Fragenbasis) |
| S-LAVES | LAVES Niedersachsen | https://www.laves.niedersachsen.de | NHundG-Übersicht, Verzicht auf Rasselisten | **Live verifiziert 2026-06-30** |
| S-NWaldLG | Nds. Wald- u. Landschaftsordnungsrecht, § 33 | https://voris.wolterskluwer-online.de | Anleinpflicht freie Landschaft / Brut-/Setzzeit | **Live verifiziert 2026-06-30** |
| S-HANNOVER | Landeshauptstadt Hannover | https://www.hannover.de | Lokale Leinenpflicht, ÖPNV, Auslaufflächen | **Live verifiziert 2026-06-30** |
| S-TierSchG | Tierschutzgesetz (Bund), §§ 1,6,11c,17 | https://www.gesetze-im-internet.de/tierschg | Kupierverbot, Abgabe <16, Töten | **Live verifiziert 2026-06-30** |
| S-TierSchHuV | Tierschutz-Hundeverordnung (Bund), §§ 6,7 | https://www.gesetze-im-internet.de/tierschhuv | Zwinger-, Anbindehaltung | **Live verifiziert 2026-06-30** |
| S-StVO | Straßenverkehrsordnung (Bund), §§ 22,23,28 | https://www.gesetze-im-internet.de/stvo_2013 | Sicherung im Kfz, Führen vom Fahrrad | **Live verifiziert 2026-06-30** |
| S-EU | EU — Your Europe: Reisen mit Heimtieren | https://europa.eu/youreurope | Tollwut, Chip, EU-Heimtierausweis | **Live verifiziert 2026-06-30** |

## Live-Cross-Verifikation (#10) — Abrufdatum 2026-06-30

Die rechtsbezogenen Antworten des Katalogs (35 Fragen im Gebiet RECHTSVORSCHRIFTEN bzw. mit Nds.-Bezug) wurden gegen die obigen **offiziellen Primärquellen live abgerufen und geprüft**.

**Ergebnis: Alle geprüften NDS- und bundesrechtlichen Kernaussagen sind sachlich BESTÄTIGT.** Es wurde **kein fehlerhafter Katalog-Eintrag** gefunden; keine Statusänderung/Konfliktmarkierung war nötig.

Wörtlich belegte Schlüsselfakten:
- **NHundG § 4** — Kennzeichnung per Transponder für Hunde älter als 6 Monate.
- **NHundG § 5** — Haftpflichtpflicht (≥ 500.000 € Personen-, 250.000 € Sachschäden) für Hunde > 6 Monate.
- **NHundG § 7** — Gefährlichkeitsfeststellung durch die *Fachbehörde* bei über das natürliche Maß hinausgehender Aggressivität.
- **NHundG § 10** (i.V.m. §§ 3, 13) — Erlaubnis für gefährlichen Hund: praktische Sachkundeprüfung *mit dem Hund* + Wesenstest + Kennzeichnung + Versicherung.
- **NHundG § 16** — Zentrales Register u.a. zur Erkenntnisgewinnung über Gefährlichkeit.
- **LAVES** — Niedersachsen verzichtet ausdrücklich auf **Rasselisten**.
- **NWaldLG § 33 / ML Nds.** — Brut-, Setz- und Aufzuchtzeit **1. April – 15. Juli**, Anleinpflicht in der freien Landschaft.
- **Bund** — Anbindehaltung verboten (TierSchHuV § 7), Zwingerhaltung (§ 6), Führen vom Fahrrad/Kfz (StVO § 28), EU-Reise (Tollwut+Chip+Heimtierausweis), Abgabe an <16-Jährige nur mit Einwilligung (TierSchG § 11c).

**Zwei Präzisierungshinweise** (Katalog-Antworten bleiben korrekt, da es die amtlichen GovConnect-Prüfungsantworten sind und als Aussage zutreffen — juristisch aber nicht erschöpfend):
- *Kupieren (TierSchG § 6):* Ausnahme nicht nur „medizinisch", sondern auch bei **jagdlich zu führenden Hunden** (in einer generierten Übungsfrage präzisiert).
- *Töten (TierSchG § 1/§ 17):* Maßgeblich ist der „**vernünftige Grund**"; das nicht behandelbare erhebliche Leiden ist der typische, aber nicht einzige Fall.

> Bei jeder künftig übernommenen Web-Information: Zeile im Register ergänzen (Quelle, URL, Abrufdatum) und in der betroffenen Frage über `herkunftDetail.abrufdatum` referenzieren. Generierte Übungsfragen (#11) tragen `herkunft = "generiert"`, sind quellenbasiert und von der Prüfungssimulation ausgeschlossen.
