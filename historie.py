"""Lange Kursreihen für die Charts 5, 10, 15, 20 Jahre und Max.
Letzte 6 Jahre als Wochenkurse, davor Monatskurse. Gebündelt in 16 Dateien site/daten/hist/<n>.json
(GitHub Pages verträgt Hunderte Einzeldateien schlecht): {Kürzel: {"t": [Tage seit 1.1.1970], "v": [Kurs]}}.
Die Seite berechnet die Dateinummer genauso wie bundle() hier. Läuft einmal am Tag (Cache in der Action)."""
import json, time, pathlib, shutil
import pandas as pd
import yfinance as yf

HIER = pathlib.Path(__file__).parent
ZIEL = HIER / "site" / "daten" / "hist"
TEILE = 16

def bundle(s):
    return sum(ord(c) for c in s) % TEILE

def runden(x):
    return float(f"{x:.4g}") if x < 1000 else round(x)

def main():
    syms = [w["s"] for w in json.loads((HIER / "universum.json").read_text(encoding="utf-8"))]
    teile = [{} for _ in range(TEILE)]
    grenze = pd.Timestamp.now() - pd.DateOffset(years=6)
    for i in range(0, len(syms), 100):
        stueck = syms[i:i + 100]
        for versuch in range(3):
            try:
                d = yf.download(stueck, period="max", interval="1wk", progress=False, threads=True, auto_adjust=False, ignore_tz=True)["Close"]
                break
            except Exception as e:
                print("Fehler, neuer Versuch:", e); time.sleep(5)
        else:
            continue
        if isinstance(d, pd.Series): d = d.to_frame(stueck[0])
        d.index = pd.to_datetime(d.index).tz_localize(None)
        for s in d.columns:
            r = d[s].dropna()
            r = r[r > 0]
            if len(r) < 10: continue
            alt, neu = r[r.index < grenze], r[r.index >= grenze]
            if len(alt): alt = alt.groupby(alt.index.to_period("M")).tail(1)
            r = pd.concat([alt, neu])
            teile[bundle(s)][s] = {"t": [int(x.value // 86_400_000_000_000) for x in r.index],
                                   "v": [runden(float(x)) for x in r]}
    if ZIEL.exists(): shutil.rmtree(ZIEL)
    ZIEL.mkdir(parents=True)
    for n, t in enumerate(teile):
        (ZIEL / f"{n}.json").write_text(json.dumps(t, separators=(",", ":")), encoding="utf-8")
    print(f"Fertig: {sum(len(t) for t in teile)} lange Kursreihen in {TEILE} Dateien")

if __name__ == "__main__":
    main()
