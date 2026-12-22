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
FEST = {
    "0P0000W76V.F": ["LU0690374615", ""],
    "0P0001957C.F": ["DE000DWS18Q3", ""],
    "0P0000XHAU.F": ["LU0599947438", ""],
    "0P00000P0E.F": ["DE0009750273", ""],
    "0P0001BBVX.F": ["LU1642889510", ""],
    "0P0000P8Q6.F": ["DE000DK2CDS0", ""],
    "0P0001AMV3.F": ["DE000A2DR2M0", ""],
    "0P00015OFP.F": ["LU1213836080", ""],
    "0P0000IWCX.F": ["DE000A0M80M2", ""],"EWG2.SG": ["DE000EWG2LD7", "EWG2LD"], "LYPS.DE": ["LU0496786574", ""], "0P00000CW8.F": ["DE0009769760", "976976"],
        "0P0000KAJE.F": ["LU0323578657", "A0M430"], "0P0000RZ2I.F": ["LU0552385618", ""],
        "0P00008FEY.F": ["LU0241337616", ""], "0P00001BIC.F": ["LU0217390573", ""],
        "0P00000OYP.F": ["DE0009770206", ""],
        "0P0001C2Z8.F": ["LU1694212348", ""],
        "0P0000TG3R.F": ["DE000A1JGBT2", ""],
        "0P00000M9F.F": ["FI0008800503", ""],
        "0P0001N519.F": ["LU2357810188", ""],
        "0P00000CXE.F": ["DE0008481052", ""],
        "0P0000JTV7.F": ["LU0425487740", ""],
        "0P00001C7A.F": ["DE000A0D95Q0", ""],
        "0P0000HN37.F": ["LU0367327417", ""],
        "0P0000CNTB.F": ["LU0284394235", ""],
        "0P0000HN38.F": ["LU0367332680", ""],
        "0P0000J05K.F": ["LU0395794307", ""],
        "0P000165R9.F": ["LU1238068834", ""],
        "0P0000T2EU.F": ["LU0599946976", ""],
        "0P0001S5JR.F": ["DE000A3ERNP9", ""],
        "0P0000KKB0.F": ["LU0319572730", ""],
        "FZ17.F": ["DE000A0M8HD2", ""],
        "0P0000HN39.F": ["LU0367334975", ""],
        "0P0000UT77.F": ["LU0714179727", ""],
        "0P00000CRZ.F": ["DE0008474024", ""],
        "0P00000G2I.F": ["LU0168341575", ""],
        "0P00000CH7.F": ["DE0009781740", ""],
        "0P00000G7B.F": ["DE0009848119", ""],
        "0P000065CM.F": ["LU0138501191", ""],
        "0P00001BUK": ["LU0218910023", ""],
        "0P0001X9HL.F": ["IE000Z5M84O9", ""],
        "0P0001N9TV.F": ["LU2382957772", ""],
        "0P00018DY6.F": ["LU1438969351", ""],
        "0P00000FB2.F": ["FR0010148981", ""],
        "0P0000I3WT.F": ["LU0386885296", ""],
        "0P0001TL01.F": ["LU0430649086", ""],
        "0P00011UY6.F": ["DE000A1W9A28", ""],
        "0P0000J614": ["DE000A0NEKK1", ""],
        "0P000019YS.F": ["LU0251853072", ""],
        "0P0001H2K6.F": ["LU1947902018", ""],
        "0P0001LLAK.F": ["LU2295319300", ""],
        "0P00002BTN.F": ["IE00B0XJXQ01", ""],
        "LYP6.DE": ["LU0908500753", ""],
        "0P0000Z2GM.F": ["LU0918140210", ""],
        "0P00000DW1.F": ["DE0008471012", ""],
        "0P0000Z4TZ.F": ["LU0593848723", ""],
        "0P0000SIG4.F": ["LU0582532197", ""],
        "0P0001Q7HS.F": ["LU2538737953", ""],
        "0P0001KWKR.F": ["LU2146190835", ""],
        "0P0001LJGQ.F": ["IE00BKLH2363", ""],
        "0P0001KWJF.F": ["LU2145461757", ""],
        "0P00000D6I.F": ["LU0099574567", ""],
        "0P0000RUO5.F": ["LU0555008191", ""],
        "0P00000B0T": ["LU0172157280", ""],
        "0P000133O8.F": ["LU1022033648", ""]}  # nicht über Xetra-Kürzel auffindbar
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
