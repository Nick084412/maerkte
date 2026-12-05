"""Bewertungs-Kennzahlen und Analystenurteile für alle Aktien (für den Screener).
Schreibt site/daten/kennzahlen.json. Läuft einmal am Tag (Cache in der Action), dauert ca. 2 Minuten."""
import json, time, pathlib
from concurrent.futures import ThreadPoolExecutor
import yfinance as yf

HIER = pathlib.Path(__file__).parent
ZIEL = HIER / "site" / "daten" / "kennzahlen.json"

# Feld bei Yahoo -> Kurzname, Faktor (Anteile in Prozent umrechnen)
FELDER = {
    "trailingPE": ("kgv", 1), "forwardPE": ("kgve", 1), "priceToBook": ("kbv", 1), "pegRatio": ("peg", 1),
    "recommendationMean": ("rm", 1), "numberOfAnalystOpinions": ("na", 1),
    "targetMeanPrice": ("ziel", 1), "targetHighPrice": ("zh", 1), "targetLowPrice": ("zl", 1),
    "dividendYield": ("div", 1), "returnOnEquity": ("roe", 100), "profitMargins": ("marge", 100),
    "revenueGrowth": ("wachs", 100), "earningsGrowth": ("gw", 100), "debtToEquity": ("schuld", 1),
    "beta": ("beta", 1), "currentPrice": ("kurs", 1),
}

def rund(x):
    return round(x, 2) if abs(x) < 1000 else round(x)

def holen(s):
    for v in range(3):
        try:
            t = yf.Ticker(s)
            i = t.info or {}
            e = {}
            for k, (n, f) in FELDER.items():
                x = i.get(k)
                if isinstance(x, (int, float)) and x == x: e[n] = rund(x * f)
            e["cur"] = i.get("currency")
            # Termine: nächste Quartalszahlen, Ex-Dividenden-Tag, Zahltag (Sekunden seit 1970 -> Datum)
            for k, n in (("earningsTimestamp", "zt"), ("exDividendDate", "ex"), ("dividendDate", "dz")):
                x = i.get(k)
                if isinstance(x, (int, float)) and x > 0: e[n] = time.strftime("%Y-%m-%d", time.gmtime(x))
            x = i.get("dividendRate")
            if isinstance(x, (int, float)) and x > 0: e["dr"] = rund(x)
            try:
                r = t.recommendations
                if r is not None and len(r):
                    z = lambda row: [int(row[c]) for c in ("strongBuy", "buy", "hold", "sell", "strongSell")]
                    e["rec"] = z(r.iloc[0])
                    if len(r) > 3: e["rec3"] = z(r.iloc[3])
            except Exception:
                pass
            return s, e
        except Exception:
            time.sleep(2 + v * 3)
    return s, {}

def plausibel(e):
    """Offensichtliche Datenfehler entfernen (z. B. Kursziel in anderer Währung oder KGV 0)."""
    for k in ("kgv", "kgve", "kbv", "peg"):
        if k in e and not (0 < e[k] < 500): e.pop(k)
    if "ziel" in e and e.get("kurs") and not (0.2 < e["ziel"] / e["kurs"] < 5):
        for k in ("ziel", "zh", "zl"): e.pop(k, None)
    if "div" in e and not (0 < e["div"] < 25): e.pop("div")
    return e

def main():
    uni = json.loads((HIER / "universum.json").read_text(encoding="utf-8"))
    syms = [w["s"] for w in uni if w["t"] == "aktie"]
    t0 = time.time()
    with ThreadPoolExecutor(6) as ex:
        erg = {s: plausibel(e) for s, e in ex.map(holen, syms) if e}
    ZIEL.parent.mkdir(parents=True, exist_ok=True)
    ZIEL.write_text(json.dumps({"stand": time.strftime("%Y-%m-%d"), "werte": erg}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    mit = sum(1 for e in erg.values() if "ziel" in e)
    print(f"Fertig: {len(erg)} Aktien, {mit} mit Kursziel, {time.time() - t0:.0f} s")

if __name__ == "__main__":
    main()
