---
version: 1
slug: "site-index-html"
primary_target: "site/index.html"
related_targets: []
---

# Surface: Märkte – ganze Seite (site/index.html)

Mode: Operate (Marktübersicht als Werkzeug), Read für „Wissen“ und „Erklärungen“.
Audience: Laien und Nick, Handy und Computer gleich oft. Job: in Minuten verstehen, was heute passiert und wie ein Wert einzuordnen ist.
Constraints: statisches HTML/CSS/JS, Daten aus site/daten, alle bisherigen Funktionen bleiben (Lage des Tages, Branchen-/Länderkarte, Ranglisten, Alle Werte, Unterbewertet, Screener, Vergleich, Sparplan, Watchlist mit Terminen, Erklärungen, Wissen, Detail). Nick (06.12.2026): Wetter-Thema darf ganz weg, Aufbau frei; nicht wie eine Bank-App, nicht altmodisch.

## Direction contract

THESIS: Die Seite ist gedruckt wie Geld. Jeder Bereich trägt die Farbe eines Euro-Scheins, und die Lage des Tages steht in einem Scheinfeld mit einer Guilloche-Rosette, die jeden Tag aus den echten Marktdaten gezeichnet wird; sie verweigert die übliche weiße Portalseite mit blauen Links und Kartenraster.
OWN-WORLD: Kühles Papierweiß #f6f7f4 (kein Creme), Tinte #16202c, Haarlinien #dde1dc. Scheinfarben als Feldfarben je Ansicht: 20 € Blau #2f6fa8 (Heute, Erklärungen), 5 € Grau #5f6e76 (Alle Werte, Screener), 200 € Ocker #b4862b (Unterbewertet, Wissen), 50 € Orange #d0702a (Vergleich), 100 € Grün #3d8a58 (Sparplan), 500 € Violett #6a4f8f (Watchlist). Plus/Minus getrennt davon: #2e7d4f / #c2412f, Branchenkarte flach divergierend Grün–Grau–Rot. Feine weiße Guilloche-Wellen im Feld, Mikroschrift-Linie als Trenner, Hanken Grotesk (selbst gehostet) für alles, Zahlen tabellarisch. Flache Flächen, keine Schatten, keine Verläufe als Schmuck.
STORY: Besucher liest im blauen Feld die Lage des Tages, sieht in der Branchenkarte, was steigt und fällt, tippt eine Branche und sieht die Werte; klickt einen Wert, versteht Kurs, Urteil und Grund; vergleicht Werte, rechnet einen Sparplan, merkt sich Werte samt Terminen.
FIRST VIEWPORT: Kopf auf Papier mit Marke, Navigation (Heute, Alle Werte, Unterbewertet, Screener, Vergleich, Sparplan, Watchlist, Erklärungen, Wissen; aktive Ansicht in ihrer Scheinfarbe unterstrichen) und Suche; Indexband. Darunter randlos das 20-€-blaue Feld: links Datum, große Tagesveränderung, Satz, drei Kennzahlen; rechts die Tages-Rosette (Blattzahl aus Anteil im Plus, Ausschlag aus Spannweite der Branchen, Drehung aus Durchschnitt). Mikroschrift-Linie. Dann Branchenkarte (Umschalter Zeitraum, Branchen/Länder) links, Gewinner/Verlierer rechts. Signature move: die datengezeichnete Rosette.
FORM: Banknote – Sicherheitsdruck, Rang 1 der eigenen Liste (IMPECCABLE’S PICK), seed:cae97dd398ca82df.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
