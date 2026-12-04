"""Holt Steckbrief-Daten (Branche, Land, Mitarbeiter, Website, Beschreibung, bei ETFs Kosten/Volumen) für alle Werte.
Einmal lokal laufen lassen: .venv/bin/python profile_bauen.py  → profile.json"""
import json, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import yfinance as yf

FELDER = ["sector", "industry", "country", "city", "fullTimeEmployees", "website", "marketCap", "longBusinessSummary",
          "category", "fundFamily", "totalAssets", "netExpenseRatio", "annualReportExpenseRatio", "yield", "fundInceptionDate", "quoteType", "longName"]
uni = json.loads(Path("universum.json").read_text())
alt = json.loads(Path("profile.json").read_text()) if Path("profile.json").exists() else {}

def holen(s):
    if s in alt and alt[s]: return s, alt[s]
    for v in range(3):
        try:
            i = yf.Ticker(s).info or {}
            return s, {k: i[k] for k in FELDER if i.get(k) not in (None, "", 0)}
        except Exception:
            time.sleep(2 + v * 3)
    return s, {}

with ThreadPoolExecutor(6) as ex:
    erg = dict(ex.map(holen, [w["s"] for w in uni]))
Path("profile.json").write_text(json.dumps(erg, ensure_ascii=False, indent=0))
leer = [s for s, p in erg.items() if not p.get("longBusinessSummary")]
print(len(erg), "Profile, ohne Beschreibung:", len(leer), leer[:40])
