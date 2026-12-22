# ADR-001: Local-first Datenspeicherung (kein Server, kein Login)

- **Status:** Accepted
- **Datum:** 2026-06-30
- **Entscheider:** Maintainer

## Kontext

Private Lernhilfe für eine Einzelperson zur Prüfungsvorbereitung. Zu speichern: Lernhistorie (richtig/falsch/zuletzt gesehen/Wiederholungsbedarf), Notizen, „unsicher"-Markierungen, Prüfungssimulations-Verlauf. Der Fragenkatalog selbst ist statisch und für alle gleich.

## Entscheidung

Alle nutzerbezogenen Lerndaten werden **local-first** im Browser gespeichert (IndexedDB für strukturierte Daten, ggf. localStorage für Einstellungen). **Kein Backend, kein Login, kein Tracking/Analytics.** Export der Schwächen-Lernliste als nutzerausgelöster Datei-Download. Der Fragenkatalog wird als statisches Artefakt mit der App gebündelt.

## Konsequenzen

**Positiv:** Maximaler Datenschutz (keine personenbezogene Verarbeitung durch Dritte, DSGVO faktisch trivial), keine Server-/Betriebskosten, keine Auth-Komplexität, sofort offline-fähig, einfachste Architektur — passt zum Ziel „schnell & fokussiert".

**Negativ / Trade-offs:** Kein automatischer Geräte-Sync (PC ↔ Handy). Daten an Browser/Gerät gebunden — Löschen der Browserdaten = Fortschritt weg. → Manueller Export/Import als Sicherung (in Statistik-Epic E5 vorsehen).

**Wichtig für die Prüfung:** Die echte Prüfung läuft auf hundehalter-nds.de unter Aufsicht — diese App ist reine Vorbereitung, kein Prüfungsersatz.

## Alternativen

- **Backend + DB + Login + Sync** — verworfen: Overhead, Datenschutzpflichten, Betriebskosten ohne echten Mehrwert für Single-User. Re-Evaluierung nur falls Multi-Device-Sync später zwingend wird.
