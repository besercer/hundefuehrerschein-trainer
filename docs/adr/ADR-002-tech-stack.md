# ADR-002: Tech-Stack

- **Status:** Accepted
- **Datum:** 2026-06-30
- **Kontext-Hinweis:** Das Produktkonzept (`docs/concept/CONCEPT.md`) ist bewusst technologie-agnostisch (Abnahmekriterium). Dieser ADR trifft die konkrete Umsetzungsentscheidung **außerhalb** des Kernkonzepts.

## Kontext

Local-first (siehe [ADR-001](./ADR-001-local-first-storage.md)), kein Server, kein Login, privates Single-User-Projekt, Solo. Die echte Prüfung läuft auf dem eigenen Handy unter Aufsicht — Offline-Lernen am Handy ist ein realer Mehrwert.

## Entscheidung

| Bereich | Wahl | Begründung |
|---|---|---|
| App-Typ | **SPA, statisch gehostet** (Single-Repo) | Kein Server nötig → einfachstes, billigstes, schnellstes Modell. |
| Build/Runtime | **Vite + Node 24** | Schnell, schlank, statischer Output; kein SSR-Overhead (Next.js wäre überdimensioniert). |
| UI | **React + TypeScript (strict)** + **Tailwind v4 + shadcn/ui** | Template-konform, zugängliche Komponenten, schnelle Iteration. |
| Offline | **PWA** (vite-plugin-pwa) | Installierbar + offline lernbar am Handy. Passt zu local-first. |
| Persistenz | **Dexie (IndexedDB)** | Robuste lokale Speicherung für Lernhistorie/Simulationen; Katalog als gebündeltes JSON. |
| Import-Tool | **Python (stdlib)** + Vision-Extraktion mit Review-Gate | Extrahiert die PDFs → versioniertes `questions.json`. Korrektheit > Reproduzierbarkeit (fixe Einmal-Korpus, Review-Gate). |
| Tests | **Vitest** (Bestehensregel, Dedup) + **Playwright** + `@axe-core/playwright` | Logik-Korrektheit + E2E + a11y. |
| Lint/Format | ESLint FlatConfig (`--max-warnings 0`) + Prettier | Projekt-Standard. |
| Deployment | statisch (GitHub Pages / Netlify) — **TBD** | Wird bei Release entschieden. |

## Konsequenzen

**Positiv:** minimaler Footprint, offline-fähig, kein Betrieb/Server, schnelle Entwicklung, einfaches Hosting.
**Negativ/Trade-offs:** kein SSR/SEO (irrelevant — private App). Vite-SPA statt Next.js bedeutet eigenes Routing (z.B. React Router) — akzeptabel für die App-Größe.

## Alternativen

- **Next.js (Static Export)** — verworfen: mehr Konzepte/Overhead ohne Nutzen ohne Server.
- **PDF-Parsing programmatisch (pymupdf/pdftotext)** — verworfen für die Korrektheit der richtigen Antwort: `pip install` ist policy-blockiert; reine Textextraktion verliert die Fett-/Farb-Markierung der richtigen Antwort (Risiko falscher Antworten). Vision-Extraktion liest die Markierung zuverlässig. Output wird committet + geprüft.
