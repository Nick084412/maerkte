{
/* Depotauszüge einlesen: PDFs (Text direkt, gescannte Seiten per Texterkennung) und Bilder (Texterkennung).
   Alles läuft in diesem Browser; die Dateien werden nirgendwohin hochgeladen.
   Ergebnis: Liste {isin, name, betrag, s (Symbol der Seite oder null), datei}. */
const M = window.MK;

/* ---------- Helfer ---------- */
const istIsin = c => {
  if (!/^[A-Z]{2}[A-Z0-9]{9}\d$/.test(c)) return false;
  const ziff = [...c.slice(0, 11)].map(z => /\d/.test(z) ? z : String(z.charCodeAt(0) - 55)).join('');
  let sum = 0, dop = true;
  for (let i = ziff.length - 1; i >= 0; i--) { let d = +ziff[i]; if (dop) { d *= 2; if (d > 9) d -= 9 } sum += d; dop = !dop }
  return (10 - sum % 10) % 10 === +c[11];
};
const ZAHL = /(?<![\d.,])-?\d{1,3}(?:\.\d{3})+(?:,\d{1,4})?(?![\d,])|(?<![\d.,])-?\d+,\d{1,4}(?![\d,])/g;
const zahl = t => +t.replace(/\./g, '').replace(',', '.');
const norm = s => s.toUpperCase().replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/&/g, ' ').replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
  .replace(/\bEMERGING MARKETS?\b/g, 'EM').replace(/(^| )SHARES\b/g, '$1ISHARES');
const LEER = new Set(['INC', 'CORP', 'CORPORATION', 'CO', 'PLC', 'SE', 'AG', 'SA', 'NV', 'LTD', 'THE', 'CLASS', 'UCITS', 'ETF', 'ACC', 'DIST', 'USD', 'EUR', 'AND', 'OF', 'DE', 'THES', 'AUSSCH', 'AKTIV', 'A', 'B', 'C', 'R', 'I', 'D', 'IC', 'TFC', 'CF']);
const toks = s => norm(s).split(' ').filter(w => w.length > 1 && !LEER.has(w));

let karte; // ISIN/WKN -> Symbol
async function karteLaden() {
  if (karte) return karte;
  const d = await M.json('isin.json').catch(() => ({}));
  karte = { isin: {}, wkn: {} };
  for (const [s, [i, w]] of Object.entries(d)) { karte.isin[i] = s; if (w) karte.wkn[w] = s }
  return karte;
}
function nachName(text) {
  const t = toks(text); if (!t.length) return null;
  let best = null, bp = 0;
  for (const u of M.LISTE()) {
    const ut = toks(u.n); if (!ut.length) continue;
    const ok = ut.filter(w => t.some(x => x === w || (Math.min(x.length, w.length) >= 4 && (x.startsWith(w) || w.startsWith(x)))));
    if (ok.length !== ut.length) continue;
    const p = ok.join('').length + (t[0] === ut[0] ? 5 : 0);
    if (p > bp) { bp = p; best = u.s }
  }
  return bp >= 4 ? best : null;
}

/* ---------- Text aus Dateien ---------- */
let pdfjs, ocr;
async function pdfLaden() {
  if (!pdfjs) { pdfjs = await import(new URL('lib/pdf.min.mjs', location.href).href); pdfjs.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.mjs', location.href).href }
  return pdfjs;
}
function skript(src) {
  return new Promise((ok, fehler) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fehler; document.head.append(s) });
}
async function ocrLaden(melden) {
  if (!ocr) {
    melden('Texterkennung wird geladen (einmalig, etwa 5 MB) …');
    if (!window.Tesseract) await skript('lib/tesseract.min.js');
    ocr = await window.Tesseract.createWorker('deu', 1, {
      workerPath: new URL('lib/worker.min.js', location.href).href,
      corePath: new URL('lib/tess-core', location.href).href,
      langPath: new URL('lib/tess-lang', location.href).href,
      gzip: true, workerBlobURL: false
    });
  }
  return ocr;
}
async function bildText(quelle, melden) {
  const w = await ocrLaden(melden);
  const { data } = await w.recognize(quelle);
  return data.text.split('\n').map(z => z.trim()).filter(Boolean);
}
async function pdfText(datei, melden) {
  const P = await pdfLaden();
  const doc = await P.getDocument({ data: await datei.arrayBuffer() }).promise;
  const zeilen = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const seite = await doc.getPage(n);
    const tc = await seite.getTextContent();
    const items = tc.items.filter(i => i.str && i.str.trim());
    if (items.length < 5) {
      // gescannte Seite: als Bild rendern und erkennen
      melden(`${datei.name}: Seite ${n} ist gescannt, Text wird erkannt …`);
      const vp = seite.getViewport({ scale: 2.2 }), c = document.createElement('canvas');
      c.width = vp.width; c.height = vp.height;
      await seite.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      zeilen.push(...await bildText(c, melden));
      continue;
    }
    // Zeilen nach Höhe zusammensetzen
    const reihen = [];
    for (const i of items) {
      const y = i.transform[5], x = i.transform[4];
      let r = reihen.find(r => Math.abs(r.y - y) < Math.max(2.5, (i.height || 8) * 0.4));
      if (!r) reihen.push(r = { y, teile: [] });
      r.teile.push({ x, t: i.str, b: i.width || 0 });
    }
    reihen.sort((a, b) => b.y - a.y);
    for (const r of reihen) {
      r.teile.sort((a, b) => a.x - b.x);
      let z = '', ende = null;
      for (const t of r.teile) { z += (ende != null && t.x - ende > 8 ? '   ' : ende != null && t.x - ende > 0.8 ? ' ' : '') + t.t; ende = t.x + t.b }
      zeilen.push(z.trim());
    }
  }
  return zeilen;
}

/* ---------- Positionen erkennen ---------- */
function zahlenAus(zeilen) {
  const zahlen = [];
  for (const z of zeilen) for (const m of z.matchAll(ZAHL)) {
    const v = zahl(m[0]), nach = z.slice(m.index + m[0].length, m.index + m[0].length + 5), vor = z.slice(Math.max(0, m.index - 5), m.index);
    zahlen.push({ v, eur: /EUR|€/.test(nach + vor), dez: (m[0].split(',')[1] || '').length });
  }
  return zahlen.filter(x => x.v > 0);
}
// Stück × Kurs = Kurswert
function dreier(zeilen) {
  const pos = zahlenAus(zeilen);
  let treffer = null;
  for (const a of pos) for (const b of pos) for (const c of pos) {
    if (a === b || a === c || b === c || c.v < 1) continue;
    if (Math.abs(a.v * b.v - c.v) <= Math.max(0.02, c.v * 0.004) && (!treffer || c.v > treffer)) treffer = c.v;
  }
  return treffer;
}
function betragAus(zeilen) {
  const treffer = dreier(zeilen);
  if (treffer) return treffer;
  const pos = zahlenAus(zeilen);
  const eur = pos.filter(x => x.eur && x.dez === 2);
  if (eur.length) return Math.max(...eur.map(x => x.v));
  const zwei = pos.filter(x => x.dez === 2);
  return zwei.length ? Math.max(...zwei.map(x => x.v)) : null;
}
// Betrag mit Euro-Zeichen, auch ohne Cent (2.359 €); Gewinne mit +/− davor zählen nicht
function euroBetrag(z) {
  for (const m of (z || '').matchAll(/(^|[^\d.,+\-−])(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{2}))?\s?[^\d\s€]?\s?€/g)) {
    const v = zahl(m[2] + (m[3] ? ',' + m[3] : ''));
    if (v > 0) return v;
  }
  return null;
}
function nameAus(zeilen, isin) {
  let best = '';
  for (const z of zeilen) {
    const t = z.replace(isin || '#', ' ').replace(ZAHL, ' ').replace(/\b(ISIN|WKN|Stück|STK|Nominale|EUR|USD|Kurs|Kurswert|Depot|Bestand)\b:?/gi, ' ').replace(/[|/]+/g, ' ').replace(/\s+/g, ' ').trim();
    const teile = t.split(/\s{3,}| {2,}/).map(x => x.trim()).filter(x => /[A-Za-zÄÖÜäöü]{3}/.test(x));
    for (const x of teile) if (x.length > best.length) best = x;
  }
  return best.slice(0, 80);
}
function positionenAus(zeilen, K) {
  const anker = [];
  zeilen.forEach((z, i) => {
    for (const m of z.toUpperCase().matchAll(/\b[A-Z]{2}[A-Z0-9]{9}\d\b/g)) if (istIsin(m[0])) anker.push({ i, isin: m[0] });
    const w = z.match(/WKN[:\s]*([A-Z0-9]{6})\b/i); if (w) anker.push({ i, wkn: w[1].toUpperCase() });
  });
  const aus = [];
  if (anker.length) {
    // Layout bestimmen: stehen Stück, Kurs und Kurswert in der ISIN-Zeile, darüber oder darunter?
    const ankerZeilen = new Set(anker.map(a => a.i)), frei = j => j >= 0 && j < zeilen.length && !ankerZeilen.has(j);
    let oben = 0, unten = 0;
    for (const i of ankerZeilen) {
      if (dreier([zeilen[i]])) continue;
      if (frei(i - 1) && dreier([zeilen[i - 1], zeilen[i]])) oben++;
      if (frei(i + 1) && dreier([zeilen[i], zeilen[i + 1]])) unten++;
    }
    const richtung = oben > unten ? -1 : unten > oben ? 1 : 0;
    const gesehen = new Set();
    for (const a of anker) {
      const s = a.isin ? K.isin[a.isin] : K.wkn[a.wkn];
      const schl = (a.isin || a.wkn) + '@' + a.i; if (gesehen.has(schl)) continue; gesehen.add(schl);
      if (!a.isin && anker.some(b => b.i === a.i && b.isin)) continue; // ISIN in derselben Zeile hat Vorrang
      const i = a.i;
      let block = [zeilen[i]];
      if (!dreier(block)) {
        if (richtung && frei(i + richtung)) block = richtung < 0 ? [zeilen[i - 1], zeilen[i]] : [zeilen[i], zeilen[i + 1]];
        else if (!richtung) {
          if (frei(i - 1) && dreier([zeilen[i - 1], zeilen[i]])) block = [zeilen[i - 1], zeilen[i]];
          else if (frei(i + 1) && dreier([zeilen[i], zeilen[i + 1]])) block = [zeilen[i], zeilen[i + 1]];
          else if (frei(i + 1)) block = [zeilen[i], zeilen[i + 1]];
        }
      }
      const name = nameAus(block, a.isin);
      aus.push({ isin: a.isin || '', wkn: a.wkn || '', name, betrag: betragAus(block), s: s || nachName(name) });
    }
  } else {
    // ohne ISIN (z. B. Screenshot aus einer App): Name in einer Zeile, Betrag in derselben oder den nächsten Zeilen
    const buchst = z => /[A-Za-zÄÖÜäöü]{3}/.test(z.replace(ZAHL, ' '));
    const treffer = [], fremd = [];
    zeilen.forEach((z, i) => {
      const text = z.replace(ZAHL, ' '), s = nachName(text);
      let b = euroBetrag(z) ?? (s ? betragAus([z]) : null), abst = 0;
      for (let k = 1; b == null && k <= 2 && i + k < zeilen.length; k++) {
        b = euroBetrag(zeilen[i + k]) ?? (s ? betragAus([zeilen[i + k]]) : null); abst = k;
        if (b == null && buchst(zeilen[i + k])) break; // nächster Name, kein Betrag
      }
      if (b == null) return;
      const name = text.replace(/[€$%]|\bEUR\b/g, ' ').replace(/[^\wÄÖÜäöüß&().\- ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\W*i\s+Shares\b/i, 'iShares').replace(/(\s\d{3,})+$/, '').slice(0, 80);
      if (s) treffer.push({ i, abst, p: { isin: '', wkn: '', name, betrag: b, s } });
      else if (!/%/.test(z) && name.split(' ').filter(w => /[A-Za-zÄÖÜäöü]{2}/.test(w)).length >= 2) fremd.push({ i, abst, p: { isin: '', wkn: '', name, betrag: b, s: null } });
    });
    treffer.forEach(t => aus.push(t.p));
    // unbekannte Werte nur, wenn sie wie die erkannten aufgebaut sind (Kopfzeilen oben fallen so weg)
    if (treffer.length) {
      const erst = treffer[0].i, abst = new Set(treffer.map(t => t.abst)), belegt = new Set(treffer.flatMap(t => [t.i, t.i + t.abst]));
      fremd.filter(f => f.i > erst && f.abst > 0 && abst.has(f.abst) && !belegt.has(f.i)).forEach(f => aus.push(f.p));
    }
  }
  // je Datei: gleiche Position nur einmal (größter Betrag)
  const je = new Map();
  for (const p of aus) { const k = p.isin || p.wkn || p.s || p.name; const alt = je.get(k); if (!alt || (p.betrag || 0) > (alt.betrag || 0)) je.set(k, p) }
  return [...je.values()];
}

async function einlesen(dateien, melden = () => { }) {
  const K = await karteLaden(), alle = [], fehler = [];
  let n = 0;
  for (const d of dateien) {
    n++; melden(`Lese ${d.name} (${n} von ${dateien.length}) …`);
    try {
      const zeilen = /pdf$/i.test(d.type) || /\.pdf$/i.test(d.name) ? await pdfText(d, melden) : /^image\//.test(d.type) ? await bildText(d, melden) : null;
      if (!zeilen) { fehler.push(`${d.name}: Dateityp wird nicht unterstützt`); continue }
      const p = positionenAus(zeilen, K);
      if (!p.length) fehler.push(`${d.name}: keine Positionen erkannt`);
      p.forEach(x => alle.push({ ...x, datei: d.name }));
    } catch (e) { fehler.push(`${d.name}: konnte nicht gelesen werden`) }
  }
  return { pos: alle, fehler };
}

Object.assign(M, { einlesen, _positionenAus: positionenAus, _karteLaden: karteLaden });
}
