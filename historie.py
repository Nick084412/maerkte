"""Lange Kursreihen (Wochenschlusskurse seit Börsengang) für die Charts 5, 10, 15, 20 Jahre und Max.
Schreibt je Wert site/daten/hist/<Kürzel>.json = {"t": [Datum…], "v": [Kurs…]}. Läuft einmal am Tag (Cache in der Action)."""
import json, time, pathlib
import pandas as pd
import yfinance as yf

HIER = pathlib.Path(__file__).parent
ZIEL = HIER / "site" / "daten" / "hist"

def runden(x):
    return round(x, 2 if x >= 1 else 4)

def main():
    ZIEL.mkdir(parents=True, exist_ok=True)
    syms = [w["s"] for w in json.loads((HIER / "universum.json").read_text(encoding="utf-8"))]
    n = 0
    for i in range(0, len(syms), 100):
        teil = syms[i:i + 100]
        for versuch in range(3):
            try:
                d = yf.download(teil, period="max", interval="1wk", progress=False, threads=True, auto_adjust=False, ignore_tz=True)["Close"]
                break
            except Exception as e:
                print("Fehler, neuer Versuch:", e); time.sleep(5)
        else:
            continue
        if isinstance(d, pd.Series): d = d.to_frame(teil[0])
        d.index = pd.to_datetime(d.index).tz_localize(None)
        for s in d.columns:
            r = d[s].dropna()
            r = r[r > 0]
            if len(r) < 10: continue
            (ZIEL / f"{s}.json").write_text(json.dumps({"t": [x.strftime("%Y-%m-%d") for x in r.index],
                "v": [runden(float(x)) for x in r]}, separators=(",", ":")), encoding="utf-8")
            n += 1
    print(f"Fertig: {n} lange Kursreihen")

if __name__ == "__main__":
    main()
