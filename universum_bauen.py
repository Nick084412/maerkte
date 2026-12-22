"""Baut universum.json: alle Werte, die die Seite kennt (Aktien, ETFs, Fonds).

Einmal lokal laufen lassen, wenn die Liste erneuert werden soll:
    .venv/bin/python universum_bauen.py
Prüft jeden Wert auf echte Kurse und lässt Werte ohne Daten weg.
"""
import io, json, time
from pathlib import Path
import pandas as pd, requests, yfinance as yf

H = {"User-Agent": "Mozilla/5.0 (Maerkte-Liste)"}
def wiki(url):
    return pd.read_html(io.StringIO(requests.get(url, headers=H, timeout=30).text))

werte = {}
def neu(sym, name, typ, gruppe, region):
    if sym and sym not in werte:
        werte[sym] = {"s": sym, "n": name, "t": typ, "g": gruppe, "r": region}

# ---------- Aktien ----------
dax = wiki("https://en.wikipedia.org/wiki/DAX")[4]
for _, z in dax.iterrows():
    neu(z["Ticker"], z["Company"], "aktie", "DAX", "Deutschland")
md = wiki("https://en.wikipedia.org/wiki/MDAX")[2]
for _, z in md.iterrows():
    if isinstance(z["Symbol"], str) and z["Symbol"].strip():
        neu(z["Symbol"].strip() + ".DE", z["Name"], "aktie", "MDAX", "Deutschland")
sx = wiki("https://en.wikipedia.org/wiki/EURO_STOXX_50")[3]
for _, z in sx.iterrows():
    neu(z["Ticker"], z["Name"], "aktie", "Euro Stoxx 50", "Europa")
sp = wiki("https://en.wikipedia.org/wiki/List_of_S%26P_500_companies")[0]
for _, z in sp.iterrows():
    neu(z["Symbol"].replace(".", "-"), z["Security"], "aktie", "S&P 500", "USA")
for s, n, r in [
    ("ASML", "ASML (USA)", "Europa"), ("ARM", "Arm Holdings", "Europa"), ("PDD", "PDD Holdings (Temu)", "Asien"),
    ("MELI", "MercadoLibre", "Amerika"), ("SHOP", "Shopify", "Amerika"), ("SPOT", "Spotify", "Europa"),
    ("TSM", "TSMC", "Asien"), ("BABA", "Alibaba", "Asien"), ("TM", "Toyota", "Asien"), ("SONY", "Sony", "Asien"),
    ("NVO", "Novo Nordisk", "Europa"), ("NESN.SW", "Nestlé", "Europa"), ("ROG.SW", "Roche", "Europa"),
    ("NOVN.SW", "Novartis", "Europa"), ("AZN.L", "AstraZeneca", "Europa"), ("SHEL.L", "Shell", "Europa"),
    ("HSBA.L", "HSBC", "Europa"), ("ULVR.L", "Unilever", "Europa"), ("RR.L", "Rolls-Royce", "Europa"),
    ("BP.L", "BP", "Europa"), ("1211.HK", "BYD", "Asien"), ("0700.HK", "Tencent", "Asien"),
    ("PLTR", "Palantir", "USA"), ("COIN", "Coinbase", "USA"), ("MSTR", "Strategy (MicroStrategy)", "USA"),
    ("HAG.DE", "Hensoldt", "Deutschland"), ("R3NK.DE", "Renk", "Deutschland"), ("TKA.DE", "thyssenkrupp", "Deutschland"),
    ("NDX1.DE", "Nordex", "Deutschland"), ("SRT3.DE", "Sartorius", "Deutschland"), ("LHA.DE", "Lufthansa", "Deutschland"),
    ("PUM.DE", "Puma", "Deutschland"), ("TUI1.DE", "TUI", "Deutschland"), ("1COV.DE", "Covestro", "Deutschland"),
    ("SAAB-B.ST", "Saab", "Europa"), ("LDO.MI", "Leonardo", "Europa"), ("BA.L", "BAE Systems", "Europa"),
]:
    neu(s, n, "aktie", "Weitere", r)

# ---------- ETFs (Xetra) ----------
ETF = [
    # Welt
    ("EUNL.DE", "iShares Core MSCI World", "Welt"), ("VWCE.DE", "Vanguard FTSE All-World (thes.)", "Welt"),
    ("VGWL.DE", "Vanguard FTSE All-World (aussch.)", "Welt"), ("IUSQ.DE", "iShares MSCI ACWI", "Welt"),
    ("XDWD.DE", "Xtrackers MSCI World", "Welt"), ("SPPW.DE", "SPDR MSCI World", "Welt"),
    ("IQQW.DE", "iShares MSCI World (aussch.)", "Welt"), ("VGVF.DE", "Vanguard FTSE Developed World", "Welt"),
    ("SPYI.DE", "SPDR MSCI ACWI IMI", "Welt"), ("IUSN.DE", "iShares MSCI World Small Cap", "Welt"),
    ("ZPRS.DE", "SPDR MSCI World Small Cap", "Welt"), ("IS3Q.DE", "iShares MSCI World Quality", "Welt"),
    ("IS3R.DE", "iShares MSCI World Momentum", "Welt"), ("IS3S.DE", "iShares MSCI World Value", "Welt"),
    ("XDEM.DE", "Xtrackers MSCI World Momentum", "Welt"), ("XDEW.DE", "Xtrackers S&P 500 Equal Weight", "USA"),
    # USA
    ("SXR8.DE", "iShares Core S&P 500", "USA"), ("LYPS.DE", "Amundi Core S&P 500 Swap (aussch.)", "USA"), ("VUAA.DE", "Vanguard S&P 500 (thes.)", "USA"),
    ("VUSA.DE", "Vanguard S&P 500 (aussch.)", "USA"), ("D5BM.DE", "Xtrackers S&P 500 Swap", "USA"),
    ("SXRV.DE", "iShares Nasdaq 100", "USA"), ("EQQQ.DE", "Invesco Nasdaq-100", "USA"),
    ("XNAS.DE", "Xtrackers Nasdaq 100", "USA"), ("QDVE.DE", "iShares S&P 500 Information Technology", "USA"),
    # Europa / Deutschland
    ("EXS1.DE", "iShares Core DAX", "Europa"), ("DBXD.DE", "Xtrackers DAX", "Europa"),
    ("EXS3.DE", "iShares MDAX", "Europa"), ("SXRT.DE", "iShares Core Euro Stoxx 50", "Europa"),
    ("EXSA.DE", "iShares Stoxx Europe 600", "Europa"), ("IQQY.DE", "iShares Core MSCI Europe", "Europa"),
    ("VGEU.DE", "Vanguard FTSE Developed Europe", "Europa"), ("SXR7.DE", "iShares Core MSCI EMU", "Europa"),
    ("EXV1.DE", "iShares Stoxx Europe 600 Banks", "Europa"),
    # Schwellenländer / Asien
    ("IS3N.DE", "iShares Core MSCI EM IMI", "Schwellenländer"), ("EUNM.DE", "iShares MSCI EM", "Schwellenländer"),
    ("VFEM.DE", "Vanguard FTSE Emerging Markets", "Schwellenländer"), ("XMME.DE", "Xtrackers MSCI Emerging Markets", "Schwellenländer"),
    ("QDV5.DE", "iShares MSCI India", "Schwellenländer"), ("FLXI.DE", "Franklin FTSE India", "Schwellenländer"),
    ("SXR1.DE", "iShares Core MSCI Pacific ex Japan", "Asien"), 
    ("IBCJ.DE", "iShares MSCI Poland", "Europa"), ("XMCJ.DE", "Xtrackers MSCI Japan", "Asien"),
    # Dividende
    ("VGWD.DE", "Vanguard FTSE All-World High Dividend", "Dividende"), ("ZPRG.DE", "SPDR Global Dividend Aristocrats", "Dividende"),
    ("SPYD.DE", "SPDR US Dividend Aristocrats", "Dividende"), ("ISPA.DE", "iShares Stoxx Global Select Dividend 100", "Dividende"),
    ("TDIV.DE", "VanEck Morningstar Developed Markets Dividend Leaders", "Dividende"),
    # Themen und Branchen
    ("XDWT.DE", "Xtrackers MSCI World IT", "Themen"), ("XDWH.DE", "Xtrackers MSCI World Health Care", "Themen"),
    ("XAIX.DE", "Xtrackers AI & Big Data", "Themen"), ("VVSM.DE", "VanEck Semiconductor", "Themen"),
    ("2B76.DE", "iShares Automation & Robotics", "Themen"), ("2B78.DE", "iShares Healthcare Innovation", "Themen"),
    ("IQQH.DE", "iShares Global Clean Energy", "Themen"), ("ESPO.DE", "VanEck Video Gaming & eSports", "Themen"),
    ("DFEN.DE", "VanEck Defense", "Themen"), ("ASWC.DE", "HANetf Future of Defence", "Themen"),
    ("IS0E.DE", "iShares Gold Producers", "Themen"), ("EXH1.DE", "iShares Stoxx Europe 600 Oil & Gas", "Themen"),
    ("IQQ6.DE", "iShares Developed Markets Property Yield", "Themen"), 
    ("WTAI.DE", "WisdomTree Artificial Intelligence", "Themen"), ("URNU.DE", "Global X Uranium", "Themen"),
    # Anleihen
    ("EUN5.DE", "iShares Core Euro Corporate Bond", "Anleihen"), ("EUNH.DE", "iShares Core Euro Government Bond", "Anleihen"),
    ("VGEA.DE", "Vanguard EUR Eurozone Government Bond", "Anleihen"), ("XGLE.DE", "Xtrackers Eurozone Government Bond", "Anleihen"),
     ("XEON.DE", "Xtrackers EUR Overnight Rate (Geldmarkt)", "Anleihen"),
    # Rohstoffe / Krypto (ETC/ETN)
    ("4GLD.DE", "Xetra-Gold", "Rohstoffe"), ("EWG2.SG", "EUWAX Gold II", "Rohstoffe"), ("PPFB.DE", "iShares Physical Gold", "Rohstoffe"),
    ("XAD5.DE", "Xtrackers Physical Gold ETC", "Rohstoffe"), ("BTCE.DE", "Bitwise Physical Bitcoin ETC", "Krypto"), ("VBTC.DE", "VanEck Bitcoin", "Krypto"),
    ("ZETH.DE", "Bitwise Physical Ethereum ETC", "Krypto"),
    # Aktiv gemanagte ETFs
    ("JREG.DE", "JPMorgan Global Research Enhanced Index Equity (aktiv)", "Aktiv-ETF"),
    ("JEGA.DE", "JPMorgan Global Equity Premium Income (aktiv)", "Aktiv-ETF"),
    ("JURE.DE", "JPMorgan US Research Enhanced Index Equity (aktiv)", "Aktiv-ETF"),
]
for s, n, g in ETF:
    neu(s, n.replace("? ", "").strip(), "etf" if g != "Aktiv-ETF" else "fonds", g, "")

# ---------- Aktive Fonds (Suche bei Yahoo, Treffer mit Kursen nehmen) ----------
FONDS = [
    ("Fundsmith Equity", "Fundsmith"), ("Carmignac Patrimoine", "Carmignac"), ("DWS Top Dividende", "Top Dividende"),
    ("DWS Concept Kaldemorgen", "Kaldemorgen"), ("UniGlobal", "UniGlobal"), ("Templeton Growth Euro", "Templeton Growth"),
    ("Comgest Growth Europe", "Comgest"), ("Fidelity European Growth", "European Growth"),
    ("Deka DividendenStrategie", "DividendenStrategie"), ("ACATIS Value Event", "ACATIS"), ("DWS Akkumula", "Akkumula"),
    ("Flossbach von Storch Multiple Opportunities", "Multiple Opp"), ("Allianz Global Artificial Intelligence", "Artificial"),
    ("Morgan Stanley Global Opportunity", "Global Opportunity"), ("DWS Vermoegensbildungsfonds I", "Vermögensbildung"),
    ("Fidelity Global Technology", "Global Technology"), ("UniFavorit Aktien", "UniFavorit"), ("Deka-Nachhaltigkeit Aktien", "Nachhaltigkeit"),
    ("Pictet Global Megatrend Selection", "Megatrend"), ("BlackRock World Mining", "World Mining"),
]
def fonds_suchen():
    for q, kw in FONDS:
        try:
            treffer = yf.Search(q, max_results=10, news_count=0).quotes
        except Exception:
            treffer = []
        for x in treffer:
            sym = x.get("symbol", "")
            if x.get("quoteType") != "MUTUALFUND" or not sym.endswith(".F"):
                continue
            try:
                info = yf.Ticker(sym).info
            except Exception:
                continue
            ln = info.get("longName") or info.get("shortName") or ""
            if kw.lower().split()[0] in ln.lower() and (info.get("currency") == "EUR"):
                neu(sym, ln, "fonds", "Aktiver Fonds", "")
                print("Fonds:", q, "->", sym, ln)
                break
        else:
            print("Fonds nicht gefunden:", q)
        time.sleep(0.4)
fonds_suchen()
# Fonds mit fester Anteilsklasse (aus Kundenunterlagen, Suche würde eine andere Klasse treffen)
for s, n in [("0P00000CW8.F", "DWS ESG Top Asien LC"), ("0P0000KAJE.F", "Flossbach von Storch Multiple Opportunities R"),
             ("0P0000RZ2I.F", "Morgan Stanley Global Opportunity AH (EUR)"), ("0P00008FEY.F", "Squad Growth A"),
             ("0P00001BIC.F", "JPMorgan Pacific Equity A (acc) EUR")]:
    werte.pop(s, None); neu(s, n, "fonds", "Aktiver Fonds", "")

# ---------- Prüfen: hat jeder Wert Kurse? Namen der ETFs von Yahoo übernehmen ----------
syms = list(werte)
ok = set()
for i in range(0, len(syms), 150):
    teil = syms[i:i + 150]
    d = yf.download(teil, period="1mo", progress=False, threads=True)["Close"]
    for s in teil:
        if s in d and d[s].dropna().shape[0] >= 5:
            ok.add(s)
weg = [s for s in syms if s not in ok]
print("Ohne Kurse (weggelassen):", weg)
liste = [werte[s] for s in syms if s in ok]
print("Anzahl:", len(liste), {t: sum(1 for w in liste if w["t"] == t) for t in ("aktie", "etf", "fonds")})
Path("universum.json").write_text(json.dumps(liste, ensure_ascii=False, indent=0), encoding="utf-8")
