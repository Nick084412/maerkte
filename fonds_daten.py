"""Zusammensetzung aller ETFs und Fonds laut Yahoo Finance (für die Depot-Auswertung).
Je Wert: Anlageklassen (Aktien, Anleihen, Kasse, Sonstiges), Branchen des Aktienteils und die 10 größten Positionen.
Schreibt site/daten/fonds.json. Läuft einmal am Tag (Cache in der Action). Klappt ein Abruf nicht,
bleibt der Stand vom Vortag (aus der veröffentlichten Seite) erhalten."""
import json, time, pathlib, datetime, urllib.request
from concurrent.futures import ThreadPoolExecutor
import yfinance as yf

HIER = pathlib.Path(__file__).parent
ZIEL = HIER / "site" / "daten" / "fonds.json"
LIVE = "https://nick084412.github.io/maerkte/daten/fonds.json"


def r4(x):
    return round(float(x), 4)


def holen(s):
    for v in range(3):
        try:
            f = yf.Ticker(s).funds_data
            ac = f.asset_classes or {}
            e = {}
            if ac:
                e["a"] = {
                    "aktien": r4(ac.get("stockPosition", 0) + ac.get("preferredPosition", 0)),
                    "anleihen": r4(ac.get("bondPosition", 0) + ac.get("convertiblePosition", 0)),
                    "kasse": r4(ac.get("cashPosition", 0)),
                    "sonst": r4(ac.get("otherPosition", 0)),
                }
            br = {k: r4(w) for k, w in (f.sector_weightings or {}).items() if w and w > 0.0005}
            if br:
                e["br"] = br
            th = f.top_holdings
            if th is not None and len(th):
                e["top"] = [[str(sym), str(z["Name"]), r4(z["Holding Percent"])] for sym, z in th.iterrows() if z["Holding Percent"] > 0]
            return s, e
        except Exception:
            time.sleep(2 + v * 3)
    return s, {}


def main():
    uni = json.loads((HIER / "universum.json").read_text())
    syms = [w["s"] for w in uni if w["t"] in ("etf", "fonds")]
    try:
        alt = json.loads(urllib.request.urlopen(LIVE, timeout=30).read()).get("w", {})
    except Exception:
        alt = {}
    with ThreadPoolExecutor(6) as ex:
        neu = dict(ex.map(holen, syms))
    w = {s: (neu.get(s) or alt.get(s)) for s in syms if neu.get(s) or alt.get(s)}
    ZIEL.parent.mkdir(parents=True, exist_ok=True)
    ZIEL.write_text(json.dumps({"stand": datetime.date.today().isoformat(), "w": w}, ensure_ascii=False, separators=(",", ":")))
    print(len(w), "von", len(syms), "Fonds/ETFs mit Zusammensetzung,", sum(1 for s in syms if neu.get(s)), "heute neu geholt")


if __name__ == "__main__":
    main()
