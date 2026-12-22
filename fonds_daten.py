"""Zusammensetzung aller ETFs und Fonds laut Yahoo Finance (für die Depot-Auswertung).
Je Wert: Anlageklassen (Aktien, Anleihen, Kasse, Sonstiges), Branchen des Aktienteils und die 10 größten Positionen
(Yahoo Finance) sowie die Länderverteilung laut Bericht der Fondsgesellschaft (onvista, Stand Monatsende).
Schreibt site/daten/fonds.json. Läuft einmal am Tag (Cache in der Action). Klappt ein Abruf nicht,
bleibt der Stand vom Vortag (aus der veröffentlichten Seite) erhalten."""
import json, re, time, pathlib, datetime, urllib.request
from concurrent.futures import ThreadPoolExecutor
import yfinance as yf

HIER = pathlib.Path(__file__).parent
ZIEL = HIER / "site" / "daten" / "fonds.json"
LIVE = "https://nick084412.github.io/maerkte/daten/fonds.json"


def r4(x):
    return round(float(x), 4)


UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 Chrome/120 Safari/537.36"}
# Länder aus einer anderen Anteilsklasse desselben Fonds (gleiches Portfolio), wo die eigene ISIN fehlt
LAND_ISIN = {"0P00000V01.F": "LU0211333702"}  # Templeton Growth (Euro) I acc -> I dis
LAND_NAME = {"sonst. VM": "Sonstige", "Vereinigte Arabische Emirate": "Ver. Arab. Emirate"}


def web(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read().decode()


def laender(isin):
    """Länderverteilung eines Fonds laut onvista: {land: anteil 0-1} und Stand, ohne Barmittel."""
    for v in range(3):
        try:
            q = json.loads(web("https://api.onvista.de/api/v1/instruments/query?searchValue=" + isin))
            url = next((x["urls"]["WEBSITE"] for x in q.get("list", []) if x.get("isin") == isin and x.get("entityType") in ("FUND", "ETF")), None)
            if not url:
                return None
            t = web(url)
            d = json.loads(re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', t, re.S).group(1))
            c = d["props"]["pageProps"]["data"].get("breakdowns", {}).get("countryBreakdown") or {}
            l = {}
            for x in c.get("list", []):
                n = LAND_NAME.get(x["nameBreakdown"], x["nameBreakdown"])
                if n != "Barmittel" and x["investmentPct"] > 0:
                    l[n] = l.get(n, 0) + x["investmentPct"]
            s = sum(l.values())
            return {"l": {k: round(w / s, 4) for k, w in l.items()}, "ls": c.get("dateMaintenance", "")[:10]} if s > 0 else None
        except Exception:
            time.sleep(2 + v * 3)
    return None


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
    isin = json.loads((HIER / "site" / "isin.json").read_text())
    with ThreadPoolExecutor(6) as ex:
        neu = dict(ex.map(holen, syms))
    with ThreadPoolExecutor(4) as ex:
        for s, l in zip(syms, ex.map(lambda s: laender(LAND_ISIN.get(s) or isin.get(s, [""])[0]) if LAND_ISIN.get(s) or isin.get(s, [""])[0] else None, syms)):
            if l:
                neu[s] = {**neu.get(s, {}), **l}
            elif neu.get(s) and alt.get(s, {}).get("l"):
                neu[s]["l"], neu[s]["ls"] = alt[s]["l"], alt[s].get("ls", "")
    w = {s: (neu.get(s) or alt.get(s)) for s in syms if neu.get(s) or alt.get(s)}
    ZIEL.parent.mkdir(parents=True, exist_ok=True)
    ZIEL.write_text(json.dumps({"stand": datetime.date.today().isoformat(), "w": w}, ensure_ascii=False, separators=(",", ":")))
    print(len(w), "von", len(syms), "Fonds/ETFs mit Zusammensetzung,", sum(1 for s in syms if neu.get(s)), "heute neu geholt,", sum(1 for s in syms if w.get(s, {}).get("l")), "mit Ländern")


if __name__ == "__main__":
    main()
