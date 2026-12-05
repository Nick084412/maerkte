---
version: 1
slug: "site-index-html"
primary_target: "site/index.html"
related_targets: []
---

# Surface: Märkte – ganze Seite (site/index.html)

Mode: Operate (Marktübersicht als Werkzeug), Read für „Wissen“ und „Erklärungen“.
Audience: Laien und Nick, Handy und Computer gleich oft. Job: in Minuten verstehen, was heute passiert und wie ein Wert einzuordnen ist.
Constraints: statisches HTML/CSS/JS, Daten aus site/daten, alle bisherigen Funktionen bleiben. Neu: Heatmap/Marktstimmung, Vergleich, Sparplan-Rechner, Termine & Dividenden.

## Direction contract

THESIS: Die Börse als Wetterlage. Die Startseite erzählt zuerst die Lage des Tages in einem Satz (heiter, wechselhaft, stürmisch) und zeigt Branchen und Länder als Temperaturfelder; sie verweigert die übliche Kurstafel aus grünen und roten Zahlenlisten als Einstieg.
OWN-WORLD: Nachthimmel statt Kartenblau (Grund #07111f, Flächen #0b1828, Haarlinien #ffffff0f), weil die erste Barlow/#0b2a5b-Fassung für Nick „billiger als vorher“ wirkte (05.12.2026). Temperaturskala symmetrisch um ein neutrales Null #1f2d42: warm #94561c → #c26a24 → #ee9440, kalt #27507e → #3d78b8 → #7fb3e6 (Eisblau); Schrift je Feld hell oder dunkel nach Kontrast. Isobaren als 1px-Linien in Tintenfarbe, geschlossene Ringe um Hoch (wärmste Gruppe, „H“) und Tief (kälteste, „T“). Sonnengelb #f3c34f nur für Wetterlage, Auswahl und Hauptknopf. Schrift: Newsreader für Überschriften, die Wetterlage und große Titel; IBM Plex Sans für Text und Bedienung; IBM Plex Sans Condensed 600 mit gleich breiten Ziffern für alle Zahlen. Listen mit Haarlinien statt Kartenrastern (Erklärungen wie eine Zeitung, Termine als Agenda), Unterstrich-Navigation, keine Verläufe als Schmuck.
STORY: Besucher sieht die Wetterlage, erkennt in der Karte, welche Branchen und Länder warm oder kalt sind, tippt eine Kachel an und sieht die Werte darin; klickt einen Wert, versteht Kurs, Urteil und Grund; vergleicht Werte, rechnet einen Sparplan, merkt sich Werte samt Terminen.
FIRST VIEWPORT: Oben Kopf mit Marke, Navigation (Wetterlage, Alle Werte, Unterbewertet, Screener, Vergleich, Sparplan, Watchlist, Erklärungen, Wissen) und Suche; Laufband der Indizes. Links groß: Wetterlage-Zeile (Symbol + Satz + Kennzahlen Anteil im Plus), darunter die Heatmap (Umschalter Branchen/Länder, Zeitraum Heute/Woche/Monat/Jahr). Rechts: Ranglisten Aktien und ETFs mit Gewinner/Verlierer. Signature move: die Temperaturkarte mit Isobaren, Kachelgröße nach Anzahl Werte.
FORM: Marktwetter, Rang 1 der eigenen Liste (IMPECCABLE’S PICK), seed:c6e736ad276e44cc.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
