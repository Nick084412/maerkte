"""ISIN und WKN zu jedem Wert der Seite, aus der offiziellen Xetra-Liste aller handelbaren Instrumente.
Xetra-Werte (.DE) über das Kürzel, alle anderen Aktien über den Namen (nur eindeutige Treffer).
Ergebnis: site/isin.json  {Symbol: [ISIN, WKN]}.  Aufruf: python3 isin_bauen.py"""
import csv, io, json, re, urllib.parse, urllib.request

SEITE = "https://www.xetra.com/xetra-en/instruments/instruments"
UA = {"User-Agent": "Mozilla/5.0"}
LAND = {"USA": "US", "United States": "US", "China": "US", "Taiwan": "US", "Uruguay": "US", "Singapore": "US", "Japan": "JP", "Germany": "DE", "France": "FR", "Netherlands": "NL", "Ireland": "IE", "Italy": "IT", "Spain": "ES",
        "Belgium": "BE", "Finland": "FI", "Switzerland": "CH", "United Kingdom": "GB", "Luxembourg": "LU", "Denmark": "DK",
        "Sweden": "SE", "Norway": "NO", "Austria": "AT", "Portugal": "PT", "Jersey": "JE", "Bermuda": "BM", "Canada": "CA"}
WEG = r"\b(INC|CORP|CORPORATION|CO|COMPANY|PLC|SE|AG|SA|NV|N\.V|LTD|LIMITED|HOLDINGS?|GROUP|THE|REGISTERED|SHARES|SHS|CL|CLASS|A|B|C|O\.N|ON|DL|EO|ADR|KGAA|VZO|INH|NAMENS|AKT|VORZUGSAKTIEN|-+)\b"

def norm(s):
    s = s.upper().replace("&", " AND ").replace("Ä", "AE").replace("Ö", "OE").replace("Ü", "UE")
    s = re.sub(r"[.,()'/]", " ", s)
    s = re.sub(WEG, " ", s)
    return re.sub(r"\s+", " ", s).strip()

WAEHRUNG = {"DL", "EO", "SF", "LS", "DK", "SK", "NK", "HD", "YN", "CD", "AD", "RC", "ZY", "PA", "IS"}
def toks(s):
    return [w for w in norm(s).split() if not re.search(r"\d", w) and w not in WAEHRUNG and w not in {"OF", "AND", "DE", "LA", "DEL", "OYJ", "ASA", "AB", "SPA", "NEW"} and len(w) > 1]

def nah(a, b, k):
    return a == b or (min(len(a), len(b)) >= k and (a.startswith(b) or b.startswith(a)))

def suchen(n, land):
    eig = toks(n)
    if not eig: return None
    treffer = []
    for x in AKTIEN:
        if land and x["ISIN"][:2] != land: continue
        xt = x["_t"]
        if not xt or not nah(eig[0], xt[0], 4): continue
        if len(xt) == 1 and xt[0] != eig[0]: continue
        if not all(any(nah(w, e, 4) for e in eig) for w in xt): continue
        punkte = sum(1 for i in range(min(len(eig), len(xt))) if xt[i][:3] == eig[i][:3]) + (eig[0] == xt[0]) + 0.5 * (len(eig) == len(xt))
        treffer.append((punkte, x))
    if not treffer: return None
    best = max(p for p, _ in treffer)
    top = {x["ISIN"]: x for p, x in treffer if p == best}
    return next(iter(top.values())) if len(top) == 1 else None

def holen(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()

html = holen(SEITE).decode("utf-8", "replace")
csv_url = urllib.parse.urljoin("https://www.cashmarket.deutsche-boerse.com/", re.search(r'href="([^"]*allTradableInstruments\.csv)"', html).group(1))
zeilen = holen(csv_url).decode("utf-8", "replace").splitlines()
kopf = next(i for i, z in enumerate(zeilen) if z.startswith("Product Status"))
liste = list(csv.DictReader(io.StringIO("\n".join(zeilen[kopf:])), delimiter=";"))
nach_kuerzel = {z["Mnemonic"]: z for z in liste if z["Mnemonic"]}
AKTIEN = [z for z in liste if z.get("Instrument Type") in ("CS", "DR", "") or not z.get("Instrument Type")]
for z in AKTIEN: z["_t"] = toks(z["Instrument"])

uni = json.load(open("universum.json"))
prof = json.load(open("profile.json"))
KUERZEL = {"GOOGL": "ABEA", "GOOG": "ABEC", "BRK-B": "BRYN"}  # mehrdeutige Namen
FEST = {"EWG2.SG": ["DE000EWG2LD7", "EWG2LD"], "LYPS.DE": ["LU0496786574", ""], "0P00000CW8.F": ["DE0009769760", "976976"],
        "0P0000KAJE.F": ["LU0323578657", "A0M430"], "0P0000RZ2I.F": ["LU0552385618", ""],
        "0P00008FEY.F": ["LU0241337616", ""], "0P00001BIC.F": ["LU0217390573", ""]}  # nicht über Xetra-Kürzel auffindbar
aus, fehlt = dict(FEST), []
for u in uni:
    s = u["s"]
    if s in FEST: continue
    z = nach_kuerzel.get(s[:-3]) if s.endswith(".DE") else nach_kuerzel.get(KUERZEL.get(s, "-"))
    if not z and u["t"] == "aktie":
        land = LAND.get((prof.get(s) or {}).get("country", ""), "")
        n = "" if re.search(r"Class [BC]\)", u["n"]) else norm(u["n"])
        z = suchen(n, land) or suchen(n, "")
    if z: aus[s] = [z["ISIN"], z["WKN"].lstrip("0")[-6:].rjust(6, "0") if z["WKN"] else ""]
    else: fehlt.append(f'{s} {u["n"]}')
json.dump(aus, open("site/isin.json", "w"), separators=(",", ":"), ensure_ascii=False)
print(f"{len(aus)} von {len(uni)} Werten mit ISIN; ohne:", len(fehlt))
print("\n".join(fehlt))
