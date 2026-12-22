# 🐕 Hundeführerschein-Trainer Niedersachsen

> **Local-first** Lern-Web-App für die theoretische Sachkundeprüfung (Hundeführerschein) in Niedersachsen — Schwerpunkt Hannover. Ziel: schnell und sicher bestehen.

Keine Anmeldung, kein Server, kein Tracking: Alle Lerndaten bleiben im Browser.

## Was kann die App?

- **Schnell lernen** — alle Fragen mit sofortigem Feedback, Erklärung, Quelle, Notiz & „unsicher"-Markierung
- **Prüfung simulieren** — exakt wie echt: **35 Fragen, 7 je Themengebiet, 45-Minuten-Timer**, Bestehenslogik **≥ 26/35 gesamt UND ≥ 4/7 je Themengebiet** (inkl. Hinweis beim Sonderfall „Gesamtquote reicht, aber ein Gebiet nicht")
- **Falsche Fragen wiederholen** — gezielter Fokus auf deine Schwächen
- **Niedersachsen-Recht** — eigener Fokusmodus für die NDS-/Hannover-Rechtsfragen
- **Übung** — 14 selbst formulierte, klar gekennzeichnete Zusatzfragen auf Basis der Gesetzestexte
- **Fortschritt, Statistik & Empfehlung**, inkl. Export/Import des Lernstands
- **Installierbar & offline nutzbar** (PWA)

Fragenbasis: **223 Fragen** aus 15 offiziellen GovConnect-Prüfungsbeispielen + offizielle NDS-Rechtsfragen + Korrekturen („geänderte Fragen", mit Vorrang). Quelle, Herkunft und Status sind pro Frage sichtbar.

## Quick Start

Voraussetzung: Node.js 22 oder neuer.

```bash
git clone https://github.com/besercer/hundefuehrerschein-trainer.git
cd hundefuehrerschein-trainer
npm ci           # Abhängigkeiten installieren
npm run dev      # Dev-Server starten -> http://localhost:5173
npm test         # Logik-Tests (Vitest): Bestehensregel, Auswahl, Dedup
npm run build    # Produktions-Build (statisch)
```

> Hinweis: Die echte Prüfung läuft auf hundehalter-nds.de unter Aufsicht. Diese App ist reine **Vorbereitung**, kein Prüfungsersatz.

## Mit Docker (statisch via nginx)

```bash
docker compose up -d --build   # Build + Start -> http://localhost:8080
docker compose down            # Stoppen
```

Multi-Stage-Build (Node-Build → nginx-Serve), Healthcheck inklusive. Eigener Server: [Deployment-Runbook](docs/runbooks/deploy.md).

## Fragenkatalog neu bauen (Import-Pipeline)

Der fertige Katalog liegt in `src/data/questions.json`. Die Original-PDFs sind nicht im Repo; die daraus extrahierten Rohdaten liegen in `tools/import/raw/`. Daraus lässt sich der Katalog neu erzeugen (Python 3, nur Standardbibliothek):

```bash
npm run import   # python tools/import/build_questions.py -> src/data/questions.json
```

Details: [`docs/concept/import-pipeline.md`](docs/concept/import-pipeline.md).

## Tech Stack

| Bereich | Wahl |
|---|---|
| Frontend | Vite + React + TypeScript (strict) |
| Styling | Tailwind v4 |
| Persistenz | localStorage (local-first), Katalog als gebündeltes JSON |
| Tests | Vitest (Logik), Playwright (E2E) |
| Import | Python (stdlib) |

Entscheidungen: [`docs/adr/`](docs/adr/) · Konzept: [`docs/concept/CONCEPT.md`](docs/concept/CONCEPT.md)

## Datenschutz

Alle Lerndaten (Fortschritt, Notizen, Markierungen, Simulationen) werden ausschließlich **lokal im Browser** (localStorage) gespeichert. Es gibt keinen Server und keine Übertragung an Dritte.

## Lizenz & Fragenkatalog

Der **Code** steht unter der [MIT-Lizenz](LICENSE).

Die **Prüfungsfragen** (`src/data/questions.json`, `tools/import/raw/`) stammen aus den öffentlich zugänglichen Prüfungsbeispielen von GovConnect / hundehalter-nds.de. Sie sind **nicht** von der MIT-Lizenz erfasst; die Rechte liegen bei den jeweiligen Urhebern. Wer den Katalog weiterverwendet, klärt das bitte selbst.

Dies ist kein offizielles Angebot von GovConnect oder des Landes Niedersachsen. Alle Angaben ohne Gewähr; maßgeblich sind die aktuellen Gesetzestexte.
