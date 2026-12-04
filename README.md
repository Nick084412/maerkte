# Märkte

ETFs, aktive Fonds und Aktien: Top-Bewegungen, alle Werte, Watchlist mit Handy-Alarm, Erklärungen mit Quellen.

- Seite: https://nick084412.github.io/maerkte/
- `universum.json`: alle Werte (neu erzeugen mit `universum_bauen.py`)
- `holen.py`: Kurse holen, Alarme prüfen, Daten nach `site/daten/` (läuft per GitHub Action alle 15 Minuten)
- `erklaerungen.json`: Erklärungen von der Claude-Routine (werktags 7 Uhr, mit Push-Nachricht über ntfy)
- `zustand/`: Watchlist und bereits gesendete Alarme
- Handy-Alarm: Kanalname steht als Geheimnis `ALARM_KANAL` im Repo (nicht im Code)
