# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added — 2026-06-30 Projekt-Kickoff (Hundeführerschein-Trainer)
- **Produktkonzept** (`docs/concept/`): Zielbild, Datenmodell, Import-Pipeline, Quellenstrategie, Abnahmekriterien.
- **Fragenkatalog: 223 Fragen** aus 15 GovConnect-Prüfungsbeispielen + NDS-Rechtsfragen + Korrekturen, dedupliziert, in die 5 Themengebiete klassifiziert, 14 Niedersachsen-Fragen getaggt. Reproduzierbare Import-Pipeline (`tools/import/build_questions.py`).
- **Schnell lernen**: alle Fragen mit Feedback, Erklärung, Quelle, Notiz und „unsicher"-Markierung.
- **Prüfung simulieren**: 35 Fragen, 7 je Themengebiet, 45-Minuten-Timer, echte Bestehenslogik (≥ 26/35 gesamt UND ≥ 4/7 je Gebiet) inkl. Sonderfall-Hinweis; Auswertung je Themengebiet + Falschliste.
- **Falsche Fragen wiederholen** und **Niedersachsen-Recht**-Fokusmodus.
- Local-first (localStorage), kein Server/Login/Tracking. Tech: Vite + React + TS + Tailwind v4.
- **Docker** (Multi-Stage-Build → nginx, `docker compose up`) + Playwright-E2E. Visuell verifiziert (1440/768/320px), Container-Lauf auf :8080 geprüft.
- **Statistik-Seite** (#9): Trefferquote je Themengebiet, Niedersachsen-Rechtsfragen-Score, Prüfungssimulations-Verlauf + Bestehenswahrscheinlichkeit (als Schätzung), kritischste Fragen, Export/Import/Reset des Lernstands. Visuell verifiziert.
- **Datenbereinigung**: Fragenkatalog jetzt **0 Konflikte / 0 ungültige** (NDS-Antwort autoritativ, Ellipsen-Normalisierung).
- **Webrecherche & Quellenprüfung (#10)**: Alle rechtsbezogenen Antworten wurden gegen offizielle Live-Quellen verifiziert (NHundG §§ 3/4/5/7/10/13/16 via NI-VORIS, LAVES, ML Niedersachsen, NWaldLG § 33, Bund: TierSchG/TierSchHuV/StVO, EU-Heimtierausweis). **Ergebnis: 0 fehlerhafte Einträge.** Quellenregister mit Abrufdatum (2026-06-30) + Paragraph-Nachweis aktualisiert (`docs/concept/sources.md`).
- **PWA / Offline**: App ist jetzt **installierbar und offline nutzbar** (vite-plugin-pwa verdrahtet: Service Worker mit autoUpdate, Web-App-Manifest, maskable Icon, App-Shell + Fragenkatalog precached). Offline-Verhalten im Browser verifiziert (Netzwerk aus → App + Übungsmodus laden weiter). Erfüllt das Konzeptziel „offline lernbar am Handy".
- **Responsive-Fix**: Gebiets-Filter (`<select>`) verursachte horizontales Scrollen bei 320px (auch Lernen/NDS) — Breite begrenzt; alle Routen jetzt 0 Overflow bei 320/768/1440px (visuell verifiziert).
- **Generierte Übungsfragen (#11)**: Neuer Modus „Übung" mit **14 quellenbasierten Zusatzfragen** (klar als „Generiert" gekennzeichnet), darunter erstmals **Hannover-spezifische Fragen** (Leinenpflicht, ÖPNV, Brut-/Setzzeit). Single-Choice-Invariante geprüft, von der Prüfungssimulation und der offiziellen Statistik ausgeschlossen. Reproduzierbarer Generator (`tools/import/generate_questions.py` + `generated_specs.py`).
