# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Öffentlich für alle (bestätigt 05.12.2026): deutschsprachige Privatanleger ohne Fachwissen, die sich über ETFs, Fonds und Aktien informieren wollen. Betreiber und erster Nutzer ist Nick Markowski (Finanzberater). Genutzt gleich oft am Handy (kurzer Blick, z. B. nach einem Alarm) und am Computer (Tabellen, Charts, Screener).

## Product Purpose
Zeigt täglich, was sich an den Märkten bewegt und warum, in einfachen Worten. Besucher können jeden der rund 730 Werte suchen, Kursverläufe bis „Max“ ansehen, unterbewertete Aktien finden und eine Watchlist mit Handy-Alarm führen. Erfolg heißt: Ein Laie versteht nach wenigen Minuten, was heute passiert ist und wie eine Aktie oder ein ETF einzuordnen ist.

## Positioning
Keine Handelsplattform und kein Datenterminal: eine erklärende Marktseite. Jede starke Bewegung bekommt eine von Claude geschriebene Erklärung mit Quellen, jede Kennzahl eine Erklärung in Alltagssprache, und die Bewertung einer Aktie wird immer im Vergleich zu ihrer Branche gezeigt.

## Operating Context
- Statische Seite auf GitHub Pages (`site/`), Daten als JSON aus GitHub Actions (Kurse alle 15 Min. Mo–Fr, Langzeitreihen und Kennzahlen täglich). Kein Server, kein Login.
- Erklärungen: Claude-Routine werktags 7 Uhr schreibt `erklaerungen.json`.
- Watchlist liegt im Browser; Alarm über die App ntfy.
- Datenquelle Yahoo Finance (yfinance), bis 15 Min. verzögert, ohne Gewähr.

## Capabilities and Constraints
- Bestehend: Überblick (Gewinner/Verlierer je Zeitraum, Laufband mit Indizes), Alle Werte (Suche, Filter, Tabelle), Unterbewertet (Regeln + Filter), Screener (Vorlagen + Filter), Watchlist mit ntfy-Alarm, Erklärungen, Wissen, Detailansicht je Wert (Chart 1M–Max, Steckbrief, Schlagzeilen, Bewertung).
- Gewünscht (05.12.2026): Marktstimmung & Heatmap (Branchen/Länder), Vergleich von 2–4 Werten in einem Chart, Sparplan-Rechner mit echten Kursen, Termine & Dividenden der Watchlist.
- Reines HTML/CSS/JS ohne Build-Schritt; Pages bleibt bei Hunderten Einzeldateien hängen, daher gebündelte Daten.
- Nach Änderungen an Skripten/CSS `?v=` in index.html hochzählen.

## Brand Commitments
- Name „Märkte“. Sprache: Deutsch, kurz, ohne Fachjargon; Fachbegriffe werden erklärt.
- Überall sichtbar: „Keine Anlageberatung“, Quelle Yahoo Finance, Verzögerung bis 15 Min.
- Visuelle Gestaltung: freie Hand (Nick, 05.12.2026); das bisherige Tiefblau/Gold ist nicht bindend.

## Evidence on Hand
Echte Kurs-, Verlaufs- und Kennzahlendaten in `site/daten/`, echte Erklärungen mit Quellen in `erklaerungen.json`. Keine Nutzerzahlen, Bewertungen oder Testimonials; nichts davon erfinden.

## Product Principles
1. Erst erklären, dann zeigen: jede Zahl hat einen Satz in Alltagssprache.
2. Vergleich statt Einzelwert: Bewertung immer relativ zu Branche, Index oder Zeitraum.
3. Ehrlich über Grenzen: Hinweis statt Kaufsignal, Quellen und Stand sichtbar.
4. Schnell auf beiden Geräten: das Wichtigste im ersten Blick, Details auf Klick.

## Accessibility & Inclusion
Laien ohne Börsenwissen; Plus/Minus nie nur über Farbe (immer Vorzeichen), ausreichende Kontraste, Bedienung per Tastatur, reduzierte Bewegung respektieren.
