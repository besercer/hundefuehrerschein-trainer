# -*- coding: utf-8 -*-
"""Verifizierte Fakten (#10, Live-Cross-Check 2026-06-30) → Übungsfragen-Specs (#11).

Jede Aussage wurde gegen die in ``ref_url`` genannte offizielle Quelle BESTÄTIGT
(siehe docs/concept/sources.md § Live-Cross-Verifikation). Alle Fragen sind
Single-Choice (genau eine richtige Antwort) und werden als ``herkunft=generiert``
geführt — kein offizielles Prüfungsmaterial, reine Zusatz-Übung.
"""

VORIS = "https://voris.wolterskluwer-online.de/browse/document"
HAN_LEINE = (
    "https://www.hannover.de/Leben-in-der-Region-Hannover/Gesundheit/"
    "Veterin%C3%A4rwesen/Tierschutz/Hundehaltung/"
    "Anleinpflicht-f%C3%BCr-Hunde-und-Ausnahmen-in-Hannover"
)
ML_FAQ = (
    "https://www.ml.niedersachsen.de/startseite/themen/wald_holz_jagd/"
    "wald_und_forstwirtschaft/"
    "mit-dem-hund-in-der-freien-landschaft-faq-132036.html"
)
LAVES = (
    "https://www.laves.niedersachsen.de/startseite/tiere/tierschutz/tierhaltung/"
    "das-niedersaechsische-hundegesetz-nhundg-110827.html"
)

SPECS = [
    # --- Hannover-spezifisch (im offiziellen Katalog bisher nicht abgedeckt) ---
    {
        "frage": "Gilt in der Stadt Hannover eine flächendeckende, ganzjährige Leinenpflicht im gesamten Stadtgebiet?",
        "optionen": [
            "Nein, eine flächendeckende ganzjährige Anleinpflicht besteht nicht; sie gilt nur in bestimmten Bereichen.",
            "Ja, im gesamten Stadtgebiet müssen Hunde ganzjährig angeleint sein.",
            "Ja, aber nur an Werktagen zwischen 6 und 22 Uhr.",
            "Nein, in Hannover gibt es überhaupt keine Anleinpflicht.",
        ],
        "richtig": 0,
        "erklaerung": "Hannover hat keine flächendeckende Anleinpflicht. Sie gilt aber ganzjährig in bestimmten Bereichen (z. B. Stadtbezirk Mitte, Fußgängerzonen, im Umkreis von 50 m zu Kitas/Schulen, in öffentlichen Grünanlagen).",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "hannover",
        "unterthema": "Leinenpflicht Hannover",
        "quelle": "Landeshauptstadt Hannover — Anleinpflicht für Hunde und Ausnahmen",
        "ref_url": HAN_LEINE,
    },
    {
        "frage": "In welchen Bereichen Hannovers besteht ganzjährig eine ausnahmslose Anleinpflicht?",
        "optionen": [
            "Im Stadtbezirk Mitte, in Fußgängerzonen, im Umkreis von 50 m zu Kitas und Schulen sowie in öffentlichen Grünanlagen.",
            "Ausschließlich auf Friedhöfen.",
            "Nur auf privaten Grundstücken.",
            "Nur in der Brut- und Setzzeit, sonst nirgends.",
        ],
        "richtig": 0,
        "erklaerung": "Die Hunde-Verordnung der Landeshauptstadt nennt u. a. den Stadtbezirk Mitte, Fußgängerzonen, einen 50-m-Umkreis um Kitas/Schulen und öffentliche Anlagen als Bereiche mit ganzjähriger Anleinpflicht.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "hannover",
        "unterthema": "Leinenpflicht Hannover",
        "quelle": "Landeshauptstadt Hannover — Anleinpflicht für Hunde und Ausnahmen",
        "ref_url": HAN_LEINE,
    },
    {
        "frage": "Wie dürfen Hunde in Hannover in öffentlichen Verkehrsmitteln befördert werden?",
        "optionen": [
            "Angeleint und unter Aufsicht; potenziell gefährdende Hunde zusätzlich mit Maulkorb, nicht auf Sitzplätzen.",
            "Frei laufend, solange der Hund gehorcht.",
            "Hunde sind im ÖPNV generell verboten.",
            "Nur in einer geschlossenen Transportbox, niemals an der Leine.",
        ],
        "richtig": 0,
        "erklaerung": "Im ÖPNV gilt: angeleint und beaufsichtigt; potenziell gefährdende Hunde mit Maulkorb, und Hunde gehören nicht auf Sitzplätze.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "hannover",
        "unterthema": "ÖPNV Hannover",
        "quelle": "Landeshauptstadt Hannover — Anleinpflicht für Hunde und Ausnahmen",
        "ref_url": HAN_LEINE,
    },
    {
        "frage": "Was gilt in Hannover zusätzlich während der Brut- und Setzzeit (1. April bis 15. Juli)?",
        "optionen": [
            "Eine generelle Anleinpflicht in Wäldern und der freien Landschaft, teils auch auf Hundeauslaufflächen.",
            "Ein vollständiges Hundeverbot in allen Parks.",
            "Hunde dürfen dann ausnahmslos überall frei laufen.",
            "Die Anleinpflicht entfällt in dieser Zeit komplett.",
        ],
        "richtig": 0,
        "erklaerung": "Während der Brut- und Setzzeit besteht (über § 33 NWaldLG hinaus) im Stadtgebiet eine generelle Anleinpflicht in Wäldern und freier Landschaft, die zeitweise auch Auslaufflächen betrifft.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "hannover",
        "unterthema": "Brut- und Setzzeit Hannover",
        "quelle": "Landeshauptstadt Hannover — Brut- und Setzzeit",
        "ref_url": "https://www.hannover.de/Service/Presse-Medien/Landeshauptstadt-Hannover/Aktuelle-Meldungen-und-Veranstaltungen/Anleinpflicht-f%C3%BCr-Hunde-w%C3%A4hrend-der-Brut-und-Setzzeit",
    },
    # --- NHundG (Niedersachsen) — Vertiefung verifizierter Detailfakten ---
    {
        "frage": "Wie hoch ist die gesetzliche Mindestversicherungssumme der Hundehalter-Haftpflicht in Niedersachsen?",
        "optionen": [
            "500.000 Euro für Personenschäden und 250.000 Euro für Sachschäden.",
            "100.000 Euro pauschal für alle Schäden.",
            "1.000.000 Euro ausschließlich für Sachschäden.",
            "Es gibt keine gesetzlich festgelegte Mindestsumme.",
        ],
        "richtig": 0,
        "erklaerung": "§ 5 NHundG schreibt eine Haftpflichtversicherung mit mindestens 500.000 € (Personenschäden) und 250.000 € (Sachschäden) für Hunde über sechs Monate vor.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "niedersachsen",
        "unterthema": "Haftpflicht NHundG § 5",
        "quelle": "NHundG § 5 (NI-VORIS)",
        "ref_url": f"{VORIS}/6dcb11e1-618a-36b4-b3ef-896212c43a15",
    },
    {
        "frage": "Ab welchem Alter muss ein Hund in Niedersachsen mit einem elektronischen Kennzeichen (Transponder) versehen sein?",
        "optionen": [
            "Wenn er älter als sechs Monate ist.",
            "Sofort ab der Geburt.",
            "Erst ab einem Alter von drei Jahren.",
            "Eine Kennzeichnungspflicht besteht in Niedersachsen nicht.",
        ],
        "richtig": 0,
        "erklaerung": "Nach § 4 NHundG ist ein Hund, der älter als sechs Monate ist, durch einen Transponder mit Kennnummer zu kennzeichnen.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "niedersachsen",
        "unterthema": "Kennzeichnung NHundG § 4",
        "quelle": "NHundG § 4 (NI-VORIS)",
        "ref_url": f"{VORIS}/85ee53fb-73ea-319a-9988-b27e938932f6",
    },
    {
        "frage": "Knüpft das Niedersächsische Hundegesetz (NHundG) die Einstufung als „gefährlicher Hund“ an bestimmte Rassen (Rasseliste)?",
        "optionen": [
            "Nein, das Gesetz verzichtet auf Rasselisten; maßgeblich ist das Verhalten des einzelnen Hundes.",
            "Ja, es gibt eine feste Liste verbotener Kampfhundrassen.",
            "Ja, aber nur für Hunde mit Stammbaum.",
            "Rassen sind nur für die Höhe der Hundesteuer relevant.",
        ],
        "richtig": 0,
        "erklaerung": "Niedersachsen verzichtet ausdrücklich auf Rasselisten (LAVES). Die Gefährlichkeit wird einzelfall- und verhaltensbezogen nach § 7 NHundG festgestellt.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "niedersachsen",
        "unterthema": "Gefährliche Hunde NHundG § 7",
        "quelle": "LAVES Niedersachsen — NHundG-Übersicht",
        "ref_url": LAVES,
    },
    {
        "frage": "Welche Stelle stellt in Niedersachsen offiziell fest, dass ein Hund gefährlich ist?",
        "optionen": [
            "Die zuständige Fachbehörde.",
            "Jeder Nachbar durch Anzeige.",
            "Der Tierarzt im Rahmen der Impfung.",
            "Der Hundeverein, in dem der Hund gemeldet ist.",
        ],
        "richtig": 0,
        "erklaerung": "Nach § 7 NHundG trifft die Fachbehörde die Feststellung der Gefährlichkeit, wenn Tatsachen eine über das natürliche Maß hinausgehende Aggressivität belegen.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "niedersachsen",
        "unterthema": "Gefährliche Hunde NHundG § 7",
        "quelle": "NHundG § 7 (NI-VORIS)",
        "ref_url": f"{VORIS}/256a5b99-0cca-3cc5-bfe9-7d576c1d70a0",
    },
    {
        "frage": "Welche Voraussetzungen müssen für die Erlaubnis erfüllt sein, einen behördlich für gefährlich erklärten Hund weiter halten zu dürfen?",
        "optionen": [
            "Bestandene praktische Sachkundeprüfung mit dem Hund, nachgewiesener Wesenstest sowie Kennzeichnung und Haftpflichtversicherung.",
            "Allein die Zahlung einer erhöhten Hundesteuer.",
            "Nur eine schriftliche Erklärung des Halters, dass der Hund harmlos ist.",
            "Es ist generell verboten, einen solchen Hund zu halten.",
        ],
        "richtig": 0,
        "erklaerung": "§ 10 NHundG verlangt u. a. eine nach der Gefährlichkeitsfeststellung mit dem Hund bestandene praktische Sachkundeprüfung (§ 3), einen Wesenstest (§ 13) sowie Kennzeichnung (§ 4) und Versicherung (§ 5).",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "niedersachsen",
        "unterthema": "Erlaubnis gefährlicher Hund NHundG § 10",
        "quelle": "NHundG § 10 (NI-VORIS)",
        "ref_url": f"{VORIS}/0e06e82f-6ac7-38a9-8c1a-ff3e4c3978c7",
    },
    {
        "frage": "Wer kann in Niedersachsen von der Sachkundeprüfung befreit sein?",
        "optionen": [
            "Wer in den letzten zehn Jahren mindestens zwei Jahre ununterbrochen einen Hund gehalten hat, sowie z. B. Tierärztinnen und Tierärzte.",
            "Jeder, der schon einmal einen Hund gesehen hat.",
            "Ausschließlich Personen über 70 Jahre.",
            "Niemand — die Prüfung ist ausnahmslos für alle Pflicht.",
        ],
        "richtig": 0,
        "erklaerung": "§ 3 Abs. 5 NHundG nennt Befreiungstatbestände, u. a. die langjährige Hundehaltung (≥ 2 Jahre in den letzten 10 Jahren) und Tierärzte. Für einen für gefährlich erklärten Hund gelten diese Befreiungen jedoch nicht.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "niedersachsen",
        "unterthema": "Sachkunde NHundG § 3",
        "quelle": "NHundG § 3 (NI-VORIS)",
        "ref_url": f"{VORIS}/6690cb97-3777-3398-ad4e-5086b85b5b0d",
    },
    # --- Freie Landschaft / NWaldLG ---
    {
        "frage": "Welches Gesetz regelt in Niedersachsen die Anleinpflicht in der freien Landschaft während der Brut- und Setzzeit?",
        "optionen": [
            "Das Niedersächsische Gesetz über den Wald und die Landschaftsordnung (NWaldLG), § 33.",
            "Die Straßenverkehrsordnung (StVO).",
            "Das Bundesjagdgesetz allein.",
            "Es gibt dafür keine gesetzliche Grundlage.",
        ],
        "richtig": 0,
        "erklaerung": "§ 33 NWaldLG ordnet die Anleinpflicht in der freien Landschaft während der allgemeinen Brut-, Setz- und Aufzuchtzeit (1. April – 15. Juli) an.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "niedersachsen",
        "unterthema": "Brut- und Setzzeit NWaldLG § 33",
        "quelle": "ML Niedersachsen — FAQ „Mit dem Hund in der freien Landschaft“",
        "ref_url": ML_FAQ,
    },
    # --- Bundesrecht: Präzisierung Kupieren (Agent-C-Hinweis aufgegriffen) ---
    {
        "frage": "In welchen Fällen ist das Kupieren (Amputieren) von Ohren oder Rute eines Hundes in Deutschland ausnahmsweise zulässig?",
        "optionen": [
            "Bei tierärztlicher (medizinischer) Indikation oder wenn es bei einem jagdlich zu führenden Hund für die vorgesehene Nutzung unerlässlich ist.",
            "Immer, wenn es dem Halter optisch besser gefällt.",
            "Nur bei Hunden, die an Ausstellungen teilnehmen.",
            "Generell ohne jede Voraussetzung.",
        ],
        "richtig": 0,
        "erklaerung": "§ 6 TierSchG verbietet das Amputieren grundsätzlich. Ausnahmen: tierärztlich indiziert oder bei jagdlich zu führenden Hunden, sofern für die Nutzung unerlässlich und tierärztliche Bedenken nicht entgegenstehen.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "allgemein",
        "unterthema": "Kupierverbot TierSchG § 6",
        "quelle": "TierSchG § 6 (gesetze-im-internet.de)",
        "ref_url": "https://www.gesetze-im-internet.de/tierschg/__6.html",
    },
    {
        "frage": "Ist das dauerhafte Anbinden (Anbindehaltung) von Hunden in Deutschland zulässig?",
        "optionen": [
            "Nein, die Anbindehaltung ist grundsätzlich verboten; nur eng begrenzte Ausnahmen (z. B. kurzzeitig unter Aufsicht) sind möglich.",
            "Ja, sofern die Kette mindestens einen Meter lang ist.",
            "Ja, ohne Einschränkungen.",
            "Nur nachts ist sie verboten.",
        ],
        "richtig": 0,
        "erklaerung": "§ 7 Tierschutz-Hundeverordnung verbietet die Anbindehaltung grundsätzlich; zulässig sind nur eng begrenzte Ausnahmen unter Begleitung/Aufsicht.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "allgemein",
        "unterthema": "Anbindehaltung TierSchHuV § 7",
        "quelle": "Tierschutz-Hundeverordnung § 7 (gesetze-im-internet.de)",
        "ref_url": "https://www.gesetze-im-internet.de/tierschhuv/__7.html",
    },
    {
        "frage": "Was wird für eine Reise mit dem Hund innerhalb der EU regelmäßig benötigt?",
        "optionen": [
            "Eine gültige Tollwutimpfung, eine Kennzeichnung per Mikrochip und ein EU-Heimtierausweis.",
            "Nur ein Foto des Hundes.",
            "Eine Sondergenehmigung der jeweiligen Stadt.",
            "Gar nichts — Hunde dürfen ohne Dokumente mitreisen.",
        ],
        "richtig": 0,
        "erklaerung": "Für innereuropäische Reisen werden u. a. eine gültige Tollwutimpfung, ein Mikrochip (individuelle Kennzeichnung) und ein EU-Heimtierausweis verlangt.",
        "themengebiet": "RECHTSVORSCHRIFTEN",
        "bundeslandbezug": "allgemein",
        "unterthema": "EU-Reise mit Hund",
        "quelle": "EU — Your Europe: Reisen mit Heimtieren",
        "ref_url": "https://europa.eu/youreurope/citizens/travel/carry/pets-and-other-animals/index_de.htm",
    },
]
