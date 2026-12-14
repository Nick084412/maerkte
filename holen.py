"""Holt Kurse für alle Werte aus universum.json, prüft die Watchlist auf starke Bewegungen
und schreibt die Daten für die Webseite nach site/daten/.

Läuft automatisch bei GitHub (alle 15 Minuten an Börsentagen). Lokal testen:
    .venv/bin/python holen.py            (ohne Handy-Alarm)
Umgebungsvariable ALARM_KANAL = ntfy-Kanal für Handy-Alarme (nur bei GitHub gesetzt).
"""
import datetime as dt, json, math, os, time, urllib.parse, urllib.request
from pathlib import Path
import pandas as pd, yfinance as yf

HIER = Path(__file__).parent
ZIEL = HIER / "site" / "daten"; ZIEL.mkdir(parents=True, exist_ok=True)
WATCH = HIER / "zustand" / "watchlist.json"
ALARME = HIER / "zustand" / "alarme.json"
KANAL = os.environ.get("ALARM_KANAL", "").strip()
SEITE = "https://nick084412.github.io/maerkte/"

INDIZES = [("^GDAXI", "DAX"), ("^MDAXI", "MDAX"), ("^STOXX50E", "Euro Stoxx 50"), ("^GSPC", "S&P 500"),
           ("^NDX", "Nasdaq 100"), ("^N225", "Nikkei 225"), ("EURUSD=X", "Euro in Dollar"),
           ("GC=F", "Gold"), ("BZ=F", "Öl (Brent)"), ("BTC-EUR", "Bitcoin")]

def waehrung(s):
    if s.startswith("^") or s.endswith("=X"): return ""
    if s.endswith("-EUR"): return "EUR"
    if s.endswith((".DE", ".F", ".PA", ".AS", ".MI", ".MC", ".BR", ".HE", ".IR", ".LS", ".VI", ".SG", ".MU", ".DU")): return "EUR"
    return {".L": "GBp", ".SW": "CHF", ".ST": "SEK", ".CO": "DKK", ".HK": "HKD"}.get("." + s.rsplit(".", 1)[-1], "USD") if "." in s else "USD"

def runden(x):
    if x is None or not math.isfinite(x): return None
    return float(f"{x:.5g}")

def pct(a, b):
    return None if not a or not b else round((a / b - 1) * 100, 2)

def laden(p, leer):
    try: return json.loads(p.read_text(encoding="utf-8"))
    except Exception: return leer

def kurse_holen(syms):
    teile = []
    for i in range(0, len(syms), 200):
        for versuch in range(3):
            try:
                d = yf.download(syms[i:i + 200], period="13mo", interval="1d", progress=False, threads=True, auto_adjust=False, ignore_tz=True)["Close"]
                teile.append(d); break
            except Exception as e:
                print("Fehler, neuer Versuch:", e); time.sleep(5)
    close = pd.concat(teile, axis=1, sort=True)
    close.index = pd.to_datetime(close.index).tz_localize(None).normalize()
    return luecken_fuellen(close)

def luecken_fuellen(close):
    """Yahoo liefert für manche Xetra-Werte den letzten Tagesschluss nicht (fehlende Tageskerze).
    Für Werte, deren letzter Kurs älter ist als der neueste Handelstag, den Tag aus 30-Minuten-Kursen ergänzen."""
    letzter = close.index[-1]
    hinten = [s for s in close.columns if close[s].last_valid_index() is not None
              and close[s].last_valid_index() < letzter and (letzter - close[s].last_valid_index()).days <= 7]
    if not hinten: return close
    print(len(hinten), "Werte mit Lücke, ergänze aus 30-Minuten-Kursen")
    for i in range(0, len(hinten), 100):
        try:
            d = yf.download(hinten[i:i + 100], period="5d", interval="30m", progress=False, threads=True, auto_adjust=False, ignore_tz=True)["Close"]
        except Exception as e:
            print("Ergänzung fehlgeschlagen:", e); continue
        if isinstance(d, pd.Series): d = d.to_frame(hinten[i])
        d.index = pd.to_datetime(d.index).tz_localize(None)
        tag = d.groupby(d.index.normalize()).last()
        for s in tag.columns:
            if s not in close: continue
            seit = close[s].last_valid_index()
            for t, v in tag[s].dropna().items():
                if t > seit:
                    if t not in close.index: close.loc[t] = float("nan")
                    close.loc[t, s] = v
    return close.sort_index()

def zurueck(serie, tage):
    """Kurs am letzten Handelstag vor (letztes Datum - tage)."""
    grenze = serie.index[-1] - pd.Timedelta(days=tage)
    alt = serie[serie.index <= grenze]
    return float(alt.iloc[-1]) if len(alt) else None

def main():
    uni = json.loads((HIER / "universum.json").read_text(encoding="utf-8"))
    syms = [w["s"] for w in uni] + [s for s, _ in INDIZES]
    close = kurse_holen(syms)
    jahr = close.index[-1].year
    werte, verlauf = {}, {}
    tage = close.index[close.index >= close.index[-1] - pd.Timedelta(days=372)]
    for s in syms:
        if s not in close: continue
        r = close[s].dropna()
        if len(r) < 2: continue
        p = float(r.iloc[-1])
        vj = r[r.index.year < jahr]
        werte[s] = {
            "p": runden(p), "c": waehrung(s), "dt": r.index[-1].strftime("%Y-%m-%d"),
            "d": pct(p, float(r.iloc[-2])), "w": pct(p, zurueck(r, 7)), "m": pct(p, zurueck(r, 30)),
            "y": pct(p, float(vj.iloc[-1]) if len(vj) else None), "j": pct(p, zurueck(r, 365)),
            "sp": [runden(x) for x in r.iloc[-23:].tolist()],
        }
        v = r.reindex(tage)
        verlauf[s] = [runden(x) if pd.notna(x) else None for x in v.tolist()]

    # Movers des Tages (nur Werte mit aktuellem Kurs)
    neueste = max(w["dt"] for w in werte.values())
    frisch = lambda s: (dt.date.fromisoformat(neueste) - dt.date.fromisoformat(werte[s]["dt"])).days <= 4
    typ = {w["s"]: w["t"] for w in uni}
    def top(arten, n=8):
        k = [s for s in werte if typ.get(s) in arten and werte[s]["d"] is not None and frisch(s)]
        k.sort(key=lambda s: werte[s]["d"])
        return {"auf": k[::-1][:n], "ab": k[:n]}
    movers = {"aktie": top({"aktie"}), "fonds": top({"etf", "fonds"})}

    # Watchlist und Alarme
    watch = watchlist_abholen()
    alarme = laden(ALARME, {})
    heute = dt.date.today().isoformat()
    alarme = {k: v for k, v in alarme.items() if k >= (dt.date.today() - dt.timedelta(days=7)).isoformat()}
    tag = alarme.setdefault(heute, {})
    ereignisse = []
    for e in watch.get("liste", []):
        s, grenze = e.get("s"), float(e.get("g") or 5)
        w = werte.get(s)
        if not w or w["d"] is None or w["dt"] != heute: continue
        stufe = int(abs(w["d"]) // grenze)
        if stufe >= 1 and stufe > tag.get(s, 0):
            tag[s] = stufe
            name = next((u["n"] for u in uni if u["s"] == s), s)
            ereignisse.append({"s": s, "n": name, "d": w["d"], "p": w["p"], "c": w["c"]})
    for e in ereignisse:
        handy_alarm(e)
    if ereignisse or not ALARME.exists():
        ALARME.parent.mkdir(exist_ok=True)
        ALARME.write_text(json.dumps(alarme, ensure_ascii=False, indent=1), encoding="utf-8")

    # Schlagzeilen zu den Bewegungen (Quellen, sofort verfügbar)
    news = {}
    kandidaten = []
    for g in movers.values():
        kandidaten += g["auf"][:5] + g["ab"][:5]
    kandidaten += [e["s"] for e in watch.get("liste", []) if e.get("s") in werte and werte[e["s"]]["d"] is not None
                   and abs(werte[e["s"]]["d"]) >= float(e.get("g") or 5)]
    erk = laden(HIER / "erklaerungen.json", [])
    grenze14 = (dt.date.today() - dt.timedelta(days=14)).isoformat()
    kandidaten += [e.get("s") for e in erk if e.get("s") in werte and str(e.get("datum", "")) >= grenze14]
    for s in dict.fromkeys(kandidaten):
        news[s] = schlagzeilen(s)

    stand = dt.datetime.now(dt.timezone.utc).isoformat(timespec="minutes")
    indizes = [{"s": s, "n": n, **{k: werte[s][k] for k in ("p", "d", "c")}} for s, n in INDIZES if s in werte]
    for s, _ in INDIZES: werte.pop(s, None); verlauf.pop(s, None)
    schreiben("kurse.json", {"stand": stand, "neueste": neueste, "werte": werte, "movers": movers, "indizes": indizes, "news": news})
    schreiben("verlauf.json", {"tage": [d.strftime("%Y-%m-%d") for d in tage], "v": verlauf})
    schreiben("universum.json", uni)
    schreiben("erklaerungen.json", erk)
    schreiben("steckbrief.json", steckbriefe(uni))
    schreiben("watchlist.json", watch)
    print(f"Fertig: {len(werte)} Werte, Stand {neueste}, {len(ereignisse)} Alarme")

SEKTOR = {"Technology": "Technologie", "Healthcare": "Gesundheit", "Financial Services": "Finanzen",
          "Consumer Cyclical": "Konsum (zyklisch)", "Consumer Defensive": "Konsum (Grundbedarf)", "Industrials": "Industrie",
          "Energy": "Energie", "Utilities": "Versorger", "Real Estate": "Immobilien", "Basic Materials": "Rohstoffe & Chemie",
          "Communication Services": "Kommunikation & Medien"}
LAND = {"United States": "USA", "Germany": "Deutschland", "France": "Frankreich", "Netherlands": "Niederlande",
        "Italy": "Italien", "Spain": "Spanien", "Belgium": "Belgien", "Finland": "Finnland", "Switzerland": "Schweiz",
        "United Kingdom": "Großbritannien", "Ireland": "Irland", "Luxembourg": "Luxemburg", "Sweden": "Schweden",
        "Denmark": "Dänemark", "Japan": "Japan", "China": "China", "Taiwan": "Taiwan", "Canada": "Kanada",
        "Uruguay": "Uruguay", "Argentina": "Argentinien", "Hong Kong": "Hongkong", "Bermuda": "Bermuda", "Jersey": "Jersey",
        "Singapore": "Singapur", "Israel": "Israel", "Austria": "Österreich"}

# Laufende Kosten (% pro Jahr), die Yahoo nicht liefert. Stand 14.12.2026, Quellen: Anbieter-Seiten und justETF
# (Vanguard FTSE All-World seit 28.07.2026 0,14 %; EUWAX Gold II ohne laufende Kosten). Xetra-Gold bewusst offen.
TER_FEST = {"VWCE.DE": 0.14, "VGWL.DE": 0.14, "VGVF.DE": 0.12, "VUAA.DE": 0.07, "VUSA.DE": 0.07, "VGEU.DE": 0.10,
            "VFEM.DE": 0.17, "VGEA.DE": 0.07, "EXS3.DE": 0.51, "EWG2.SG": 0.0, "PPFB.DE": 0.12, "XAD5.DE": 0.25,
            "BTCE.DE": 2.0, "VBTC.DE": 1.0, "ZETH.DE": 1.49}

def steckbriefe(uni):
    prof = laden(HIER / "profile.json", {})
    beschr = laden(HIER / "beschreibungen.json", {})
    aus = {}
    for w in uni:
        s, p = w["s"], prof.get(w["s"], {})
        e = {"b": beschr.get(s, "")}
        if p.get("sector"): e["se"] = SEKTOR.get(p["sector"], p["sector"])
        if p.get("industry"): e["in"] = p["industry"]
        if p.get("country"): e["la"] = LAND.get(p["country"], p["country"])
        if p.get("city"): e["ci"] = p["city"]
        if p.get("fullTimeEmployees"): e["ma"] = p["fullTimeEmployees"]
        if str(p.get("website", "")).startswith("https://"): e["web"] = p["website"]
        if p.get("marketCap"): e["mc"] = p["marketCap"]
        if p.get("totalAssets"): e["vol"] = p["totalAssets"]
        # netExpenseRatio steht schon in Prozent, annualReportExpenseRatio als Anteil (0,0158 = 1,58 %)
        ter = p.get("netExpenseRatio") or (p["annualReportExpenseRatio"] * 100 if p.get("annualReportExpenseRatio") else None)
        if ter and 0 < ter < 5: e["ter"] = round(ter, 2)
        elif s in TER_FEST: e["ter"] = TER_FEST[s]
        if p.get("fundFamily"): e["fa"] = p["fundFamily"]
        aus[s] = e
    return aus

def schreiben(name, daten):
    (ZIEL / name).write_text(json.dumps(daten, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

def schlagzeilen(s, n=5):
    try:
        roh = yf.Ticker(s).news or []
    except Exception:
        return []
    aus = []
    for x in roh[:n]:
        c = x.get("content", x)
        url = ((c.get("canonicalUrl") or {}).get("url") or (c.get("clickThroughUrl") or {}).get("url") or c.get("link") or "")
        if not url.startswith("https://"): continue
        aus.append({"t": c.get("title", ""), "u": url, "q": (c.get("provider") or {}).get("displayName") or c.get("publisher", ""),
                    "z": c.get("pubDate") or ""})
    return aus

def watchlist_abholen():
    """Die Seite legt die Watchlist im ntfy-Postfach <KANAL>-liste ab. Neueste Fassung übernehmen und im Repo sichern."""
    gespeichert = laden(WATCH, {"liste": [], "stand": ""})
    if not KANAL: return gespeichert
    try:
        url = f"https://ntfy.sh/{urllib.parse.quote(KANAL)}-liste/json?poll=1&since=all"
        zeilen = urllib.request.urlopen(url, timeout=20).read().decode().splitlines()
        nachr = [json.loads(z) for z in zeilen if z.strip()]
        nachr = [m for m in nachr if m.get("event") == "message"]
        if nachr:
            neu = json.loads(nachr[-1]["message"])
            roh = neu.get("l") if isinstance(neu.get("l"), list) else None
            if roh is not None and str(neu.get("t", "")) > gespeichert.get("stand", ""):
                neu = {"stand": str(neu["t"])[:30], "liste": [{"s": str(e[0])[:20], "g": float(e[1] or 5)} for e in roh[:200] if e and e[0]]}
                WATCH.parent.mkdir(exist_ok=True)
                WATCH.write_text(json.dumps(neu, ensure_ascii=False, indent=1), encoding="utf-8")
                return neu
    except Exception as e:
        print("Watchlist-Postfach nicht lesbar:", e)
    return gespeichert

def handy_alarm(e):
    if not KANAL: print("Alarm (nur lokal):", e); return
    richt = "steigt" if e["d"] > 0 else "fällt"
    body = json.dumps({"topic": KANAL, "title": f"{e['n']} {richt} " + f"{e['d']:+.1f} %".replace(".", ","),
                       "message": "Aktueller Kurs " + f"{e['p']:.2f}".replace(".", ",") + f" {e['c']}. Tippen für Details und Erklärung.",
                       "click": SEITE + "#wert-" + urllib.parse.quote(e["s"]), "priority": 4,
                       "tags": ["chart_with_upwards_trend" if e["d"] > 0 else "chart_with_downwards_trend"]}).encode()
    try:
        urllib.request.urlopen(urllib.request.Request("https://ntfy.sh", data=body, headers={"Content-Type": "application/json"}), timeout=20)
    except Exception as x:
        print("Alarm nicht gesendet:", x)

if __name__ == "__main__":
    main()
