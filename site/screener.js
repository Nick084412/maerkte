/* ---------- Aktien-Screener: günstig bewertete Aktien und Analystenurteile ----------
   Nutzt Hilfen aus app.js (über window.MK bereitgestellt). Daten: daten/kennzahlen.json (einmal täglich). */
(() => {
const { $, $$, esc, nf, pc, kl, preis, W, UNI, STB, detail } = window.MK;
let KZ = null, kzP = null, MED = {};
const F0 = { pot: '', urteil: '', na: '', kgve: '', branche: '', peg: '', wachs: '', div: '', gruppe: '', sektor: '', gewinn: false };
const PRESETS = {
  analysten: { name: 'Analysten-Favoriten', sort: 'pot', f: { pot: 20, urteil: 2.2, na: 8 },
    text: 'Aktien, denen Analysten am meisten zutrauen: mindestens 8 Analysten, überwiegend „Kaufen“ und ein durchschnittliches Kursziel mindestens 20 % über dem heutigen Kurs.' },
  guenstig: { name: 'Günstig im Branchenvergleich', sort: 'rel', f: { branche: 0.75, na: 5, gewinn: true },
    text: 'Das erwartete KGV liegt mindestens 25 % unter dem Schnitt der eigenen Branche, die Firma macht Gewinn. Achtung: Günstig heißt oft auch, dass der Markt der Firma wenig zutraut. Die Signale unten helfen beim Einordnen.' },
  garp: { name: 'Wachstum zum fairen Preis', sort: 'peg', f: { peg: 1, wachs: 10, gewinn: true },
    text: 'PEG höchstens 1 (das KGV ist im Verhältnis zum erwarteten Gewinnwachstum niedrig) und der Umsatz wächst um mindestens 10 % im Jahr.' },
  dividende: { name: 'Dividende mit Substanz', sort: 'div', f: { div: 3.5, urteil: 3, gewinn: true },
    text: 'Dividendenrendite ab 3,5 %, die Firma macht Gewinn und Analysten raten nicht zum Verkauf.' },
  alle: { name: 'Alle Aktien', sort: 'sig', f: {}, text: 'Alle Aktien mit Kennzahlen, sortiert nach der Zahl der Signale für eine günstige Bewertung. Mit „Filter anpassen“ kannst du selbst eingrenzen.' },
};
let akt = 'analysten', F = { ...F0, ...PRESETS.analysten.f }, sortK = 'pot', mehrN = 30;

function kzLaden() {
  if (!kzP) kzP = Promise.all([window.MK.json('daten/kennzahlen.json'), window.MK.bereit]).then(([d]) => { KZ = d; medianen(); return d }).catch(() => null);
  return kzP;
}
function medianen() {
  const g = {};
  for (const [s, k] of Object.entries(KZ.werte)) { const se = STB()[s]?.se; if (se && k.kgve) (g[se] ||= []).push(k.kgve) }
  MED = {};
  for (const [se, v] of Object.entries(g)) if (v.length >= 5) { v.sort((a, b) => a - b); MED[se] = v[Math.floor(v.length / 2)] }
}
const urteilName = rm => rm == null ? '–' : rm <= 1.5 ? 'Starkes Kaufen' : rm <= 2.5 ? 'Kaufen' : rm <= 3.5 ? 'Halten' : rm <= 4.5 ? 'Verkaufen' : 'Starkes Verkaufen';
const urteilKl = rm => rm == null ? 'null' : rm <= 2.5 ? 'up' : rm <= 3.5 ? 'null' : 'down';

/* Alle abgeleiteten Werte einer Aktie */
function info(s) {
  const k = KZ?.werte[s]; if (!k) return null;
  const w = W(s) || {}, u = UNI()[s] || {};
  const kurs = w.p && w.c === k.cur ? w.p : k.kurs;
  const se = STB()[s]?.se, med = MED[se];
  const r = {
    s, k, u, se, med, kurs, cur: k.cur,
    pot: k.ziel && kurs ? (k.ziel / kurs - 1) * 100 : null,
    rel: k.kgve && med ? k.kgve / med : null,
  };
  const sig = [];
  if (r.pot != null && r.pot >= 15) sig.push(`Kursziel ${pc(r.pot)}`);
  if (k.rm != null && k.rm <= 2 && (k.na || 0) >= 5) sig.push(`${k.na} Analysten: ${urteilName(k.rm)}`);
  if (r.rel != null && r.rel <= 0.85) sig.push(`KGV ${nf((1 - r.rel) * 100, 0)} % unter Branche`);
  if (k.peg && k.peg <= 1) sig.push(`PEG ${nf(k.peg, 1)}`);
  if (k.kbv && k.kbv < 1) sig.push('Kurs unter Buchwert');
  if (k.div && k.div >= 3) sig.push(`Dividende ${nf(k.div, 1)} %`);
  r.sig = sig;
  return r;
}
function passt(r) {
  const k = r.k, n = x => x === '' || x == null ? null : +x;
  if (n(F.pot) != null && !(r.pot >= n(F.pot))) return false;
  if (n(F.urteil) != null && !(k.rm != null && k.rm <= n(F.urteil))) return false;
  if (n(F.na) != null && !((k.na || 0) >= n(F.na))) return false;
  if (n(F.kgve) != null && !(k.kgve && k.kgve <= n(F.kgve))) return false;
  if (n(F.branche) != null && !(r.rel != null && r.rel <= n(F.branche))) return false;
  if (n(F.peg) != null && !(k.peg && k.peg <= n(F.peg))) return false;
  if (n(F.wachs) != null && !(k.wachs != null && k.wachs >= n(F.wachs))) return false;
  if (n(F.div) != null && !(k.div && k.div >= n(F.div))) return false;
  if (F.gewinn && !(k.marge > 0 && (k.kgv || k.kgve))) return false;
  if (F.gruppe && r.u.g !== F.gruppe && r.u.r !== F.gruppe) return false;
  if (F.sektor && r.se !== F.sektor) return false;
  return true;
}
const SORT = {
  pot: ['Kursziel-Potenzial', (a, b) => (b.pot ?? -1e9) - (a.pot ?? -1e9)],
  sig: ['Meiste Signale', (a, b) => b.sig.length - a.sig.length || (b.pot ?? -1e9) - (a.pot ?? -1e9)],
  rel: ['Günstigstes KGV zur Branche', (a, b) => (a.rel ?? 1e9) - (b.rel ?? 1e9)],
  peg: ['Niedrigstes PEG', (a, b) => (a.k.peg ?? 1e9) - (b.k.peg ?? 1e9)],
  div: ['Höchste Dividende', (a, b) => (b.k.div ?? -1) - (a.k.div ?? -1)],
  urteil: ['Bestes Analystenurteil', (a, b) => (a.k.rm ?? 9) - (b.k.rm ?? 9) || (b.k.na || 0) - (a.k.na || 0)],
};

function recBalken(rec, klein) {
  if (!rec) return '';
  const sum = rec.reduce((a, b) => a + b, 0); if (!sum) return '';
  const kauf = rec[0] + rec[1], halt = rec[2], verk = rec[3] + rec[4];
  const t = (n, c) => n ? `<span class="rb-${c}" style="flex:${n}"></span>` : '';
  return `<div class="rb${klein ? ' klein' : ''}" role="img" aria-label="${kauf} Kaufen, ${halt} Halten, ${verk} Verkaufen">${t(kauf, 'k')}${t(halt, 'h')}${t(verk, 'v')}</div>
    <div class="rb-leg"><span class="k">${kauf} Kaufen</span><span class="h">${halt} Halten</span><span class="v">${verk} Verkaufen</span></div>`;
}
function karteSc(r, platz) {
  const k = r.k, u = r.u;
  return `<article class="karte sc-karte" data-s="${esc(r.s)}" tabindex="0">
    <div class="kopfz"><span class="wer" data-s="${esc(r.s)}">${platz ? `<span class="platz">${platz}</span>` : ''}${esc(u.n)}</span>${r.pot != null ? `<span class="pill ${kl(r.pot)}" title="Abstand zum durchschnittlichen Kursziel">Ziel ${pc(r.pot)}</span>` : ''}</div>
    <div class="sub">${esc(r.se || '')} · ${esc(u.g)}</div>
    <dl class="sc-z">
      <div><dt>Kurs</dt><dd>${preis(r.kurs, r.cur)}</dd></div>
      <div><dt>Kursziel Ø</dt><dd>${k.ziel ? preis(k.ziel, r.cur) : '–'}</dd></div>
      <div><dt>KGV erwartet</dt><dd>${k.kgve ? nf(k.kgve, 1) : '–'}${r.med ? ` <small>Branche ${nf(r.med, 1)}</small>` : ''}</dd></div>
      <div><dt>Dividende</dt><dd>${k.div ? nf(k.div, 1) + ' %' : '–'}</dd></div>
    </dl>
    ${k.rec ? `<div class="sc-urteil"><span class="kl">Analysten${k.na ? ` (${k.na})` : ''}: <b class="${urteilKl(k.rm)}">${urteilName(k.rm)}</b></span>${recBalken(k.rec, true)}</div>` : ''}
    ${platz ? `<p class="ub-warum">${esc(warum(r))}</p>` : ''}
    ${r.sig.length ? `<ul class="chips">${r.sig.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
  </article>`;
}

/* ---------- Reiter „Unterbewertet“: feste Regeln, Rangliste nach Punkten ---------- */
const UB_REGELN = r => r.rel != null && r.rel <= 0.85 && r.pot != null && r.pot >= 15 && r.k.rm != null && r.k.rm <= 2.5
  && (r.k.na || 0) >= 5 && r.k.marge > 0;
function punkte(r) {
  const k = r.k;
  return Math.min(1 - r.rel, 0.6) * 100 + Math.min(r.pot, 60) + (2.5 - k.rm) * 20
    + (k.peg && k.peg <= 1 ? 10 : 0) + (k.kbv && k.kbv < 1 ? 5 : 0) + (k.div >= 3 ? 5 : 0) + Math.min(k.na, 30) / 3;
}
function warum(r) {
  const k = r.k, t = [];
  t.push(`Erwartetes KGV ${nf(k.kgve, 1)} statt ${nf(r.med, 1)} im Schnitt der Branche ${r.se} (${nf((1 - r.rel) * 100, 0)} % günstiger).`);
  if (k.rec) { const a = k.rec[0] + k.rec[1], s = k.rec.reduce((x, y) => x + y, 0); t.push(`${a} von ${s} Analysten raten zum Kauf, das Kursziel liegt im Schnitt ${nf(r.pot, 0)} % über dem Kurs.`) }
  else t.push(`Das durchschnittliche Kursziel liegt ${nf(r.pot, 0)} % über dem Kurs.`);
  if (k.peg && k.peg <= 1) t.push('Auch im Verhältnis zum erwarteten Wachstum günstig.');
  if (k.wachs != null && k.wachs < 0) t.push(`Aber: Der Umsatz ist zuletzt um ${nf(-k.wachs, 0)} % gesunken.`);
  if (k.schuld > 200 && !['Finanzen', 'Versorger', 'Immobilien'].includes(r.se)) t.push('Aber: hohe Verschuldung.');
  return t.join(' ');
}
let ubRegion = '', ubN = 30;
const UB0 = { urteil: '2.5', pot: '15', sektor: '', sort: 'pkt', div: false, wachs: false };
let ubF = { ...UB0 };
const UB_SORT = {
  pkt: (a, b) => b.pkt - a.pkt,
  pot: (a, b) => b.pot - a.pot,
  urteil: (a, b) => a.k.rm - b.k.rm || (b.k.na || 0) - (a.k.na || 0),
  kgv: (a, b) => a.rel - b.rel,
  div: (a, b) => (b.k.div || 0) - (a.k.div || 0),
};
const kaufAnteil = k => { if (!k.rec) return null; const s = k.rec.reduce((x, y) => x + y, 0); return s ? (k.rec[0] + k.rec[1]) / s : null };
function ubPasst(r) {
  if (!UB_REGELN(r)) return false;
  if (ubRegion && r.u.r !== ubRegion) return false;
  if (r.pot < +ubF.pot) return false;
  if (ubF.urteil === 'q80') { const q = kaufAnteil(r.k); if (q == null || q < 0.8) return false }
  else if (r.k.rm > +ubF.urteil) return false;
  if (ubF.sektor && r.se !== ubF.sektor) return false;
  if (ubF.div && !(r.k.div >= 3)) return false;
  if (ubF.wachs && !(r.k.wachs > 0)) return false;
  return true;
}
async function unterbewertet() {
  const box = $('#ub-liste'); if (!box) return;
  if (!KZ) { box.innerHTML = '<div class="leer">Kennzahlen werden geladen …</div>'; await kzLaden(); if (!KZ) { box.innerHTML = '<div class="leer">Die Kennzahlen konnten nicht geladen werden. Bitte später neu laden.</div>'; return } }
  $('#ub-stand').textContent = `Stand ${window.MK.datumDE(KZ.stand)} · täglich neu berechnet`;
  $$('#ub-region button').forEach(b => b.classList.toggle('an', b.dataset.r === ubRegion));
  const sel = $('#ub-filter select[data-ub="sektor"]');
  if (sel && sel.options.length < 2) sel.innerHTML = '<option value="">alle</option>' + Object.keys(MED).sort().map(x => `<option>${esc(x)}</option>`).join('');
  $$('#ub-filter [data-ub]').forEach(x => { const v = ubF[x.dataset.ub]; if (x.type === 'checkbox') x.checked = !!v; else x.value = v });
  const basis = Object.keys(KZ.werte).map(info).filter(r => r && UB_REGELN(r));
  const liste = basis.filter(ubPasst).map(r => (r.pkt = punkte(r), r)).sort(UB_SORT[ubF.sort] || UB_SORT.pkt);
  const geaendert = JSON.stringify(ubF) !== JSON.stringify(UB0) || ubRegion;
  $('#ub-zahl').innerHTML = `${liste.length} Aktien${geaendert ? ` (von ${basis.length})` : ''} erfüllen alle Regeln${ubRegion ? ' · ' + esc(ubRegion) : ''}${geaendert ? ' · <button type="button" class="link" id="ub-reset">Filter zurücksetzen</button>' : ''}`;
  box.innerHTML = liste.length ? liste.slice(0, ubN).map((r, i) => karteSc(r, i + 1)).join('') : '<div class="leer">Keine Aktie erfüllt alle Filter. Lockere einen Filter, z. B. den erwarteten Anstieg.</div>';
  $('#ub-mehr').hidden = liste.length <= ubN;
}
document.addEventListener('click', e => {
  const b = e.target.closest('#ub-region button'); if (b) { ubRegion = b.dataset.r; ubN = 30; return unterbewertet() }
  if (e.target.closest('#ub-mehr')) { ubN += 30; return unterbewertet() }
  if (e.target.closest('#ub-reset')) { ubF = { ...UB0 }; ubRegion = ''; ubN = 30; return unterbewertet() }
});
document.addEventListener('change', e => {
  const f = e.target.closest('[data-ub]'); if (!f) return;
  ubF[f.dataset.ub] = f.type === 'checkbox' ? f.checked : f.value; ubN = 30; unterbewertet();
});

/* ---------- Kurz-Bewertung für Listen (Top 5, Suche, Tabellen) ---------- */
function kurzBew(s) {
  if (!KZ) return '';
  const r = info(s); if (!r) return '';
  const k = r.k, t = [], tip = [];
  if (k.rm != null && (k.na || 0) >= 3) { t.push(`<span class="an">Analysten: <b>${urteilName(k.rm)}</b></span>`); tip.push(`${k.na} Analysten: ${urteilName(k.rm)}`) }
  if (r.pot != null) { t.push(`<span>Ziel <span class="${kl(r.pot)}">${pc(r.pot)}</span></span>`); tip.push(`Durchschnittliches Kursziel ${pc(r.pot)} vom Kurs`) }
  if (r.rel != null) {
    const [w, c] = r.rel <= 0.85 ? ['günstig', 'g'] : r.rel >= 1.25 ? ['teuer', 't'] : ['fair', 'f'];
    t.push(`<i class="${c}">${w}</i>`); tip.push(`Erwartetes KGV ${nf(k.kgve, 1)}, Branche ${r.se} im Schnitt ${nf(r.med, 1)}`);
  }
  return t.length ? `<span class="bw" title="${esc(tip.join(' · '))}">${t.join('<span class="pkt">·</span>')}</span>` : '';
}
window.MK.kurzBew = kurzBew;
window.MK.kz = () => KZ;
window.MK.kzLaden = kzLaden;
window.MK.pot = s => KZ ? info(s)?.pot ?? null : null;
kzLaden().then(() => window.MK.alles?.());
window.MK.unterbewertet = unterbewertet;
if (location.hash === '#unterbewertet') unterbewertet();

function felder() {
  const opt = (v, l, cur) => `<option value="${esc(v)}"${String(cur) === String(v) ? ' selected' : ''}>${esc(l)}</option>`;
  const gruppen = ['DAX', 'MDAX', 'Euro Stoxx 50', 'S&P 500', 'Deutschland', 'Europa', 'USA'];
  const sektoren = Object.keys(MED).sort();
  const zahl = (id, l, einh, ph) => `<label>${l}<span class="ein"><input type="number" inputmode="decimal" step="any" data-f="${id}" value="${esc(F[id])}" placeholder="${ph}"><i>${einh}</i></span></label>`;
  return `
    ${zahl('pot', 'Kursziel-Potenzial mind.', '%', 'egal')}
    <label>Analysten-Urteil<select data-f="urteil">${opt('', 'egal', F.urteil)}${opt(1.6, 'Starkes Kaufen', F.urteil)}${opt(2.2, 'Kaufen', F.urteil)}${opt(3, 'mind. Halten', F.urteil)}</select></label>
    ${zahl('na', 'Analysten mind.', 'Anzahl', 'egal')}
    <label>KGV zur Branche<select data-f="branche">${opt('', 'egal', F.branche)}${opt(1, 'unter Schnitt', F.branche)}${opt(0.75, 'mind. 25 % darunter', F.branche)}${opt(0.5, 'mind. 50 % darunter', F.branche)}</select></label>
    ${zahl('kgve', 'KGV erwartet höchstens', '', 'egal')}
    ${zahl('peg', 'PEG höchstens', '', 'egal')}
    ${zahl('wachs', 'Umsatzwachstum mind.', '%', 'egal')}
    ${zahl('div', 'Dividende mind.', '%', 'egal')}
    <label>Index / Region<select data-f="gruppe">${opt('', 'alle', F.gruppe)}${gruppen.map(g => opt(g, g, F.gruppe)).join('')}</select></label>
    <label>Branche<select data-f="sektor">${opt('', 'alle', F.sektor)}${sektoren.map(g => opt(g, g, F.sektor)).join('')}</select></label>
    <label class="haken"><input type="checkbox" data-f="gewinn"${F.gewinn ? ' checked' : ''}> nur Firmen mit Gewinn</label>
    <button type="button" class="leise" id="sc-reset">Filter zurücksetzen</button>`;
}

async function screener() {
  const box = $('#sc-liste'); if (!box) return;
  if (!KZ) { box.innerHTML = '<div class="leer">Kennzahlen werden geladen …</div>'; await kzLaden(); if (!KZ) { box.innerHTML = '<div class="leer">Die Kennzahlen konnten nicht geladen werden. Bitte später neu laden.</div>'; return } }
  $('#sc-stand').textContent = `Kennzahlen und Analystenurteile von Yahoo Finance, Stand ${window.MK.datumDE(KZ.stand)} · ${Object.keys(KZ.werte).length} Aktien`;
  $$('#sc-preset button').forEach(b => b.classList.toggle('an', b.dataset.p === akt));
  $('#sc-erkl').textContent = akt ? PRESETS[akt].text : 'Eigene Filter.';
  if (!$('#sc-felder').dataset.fertig) { $('#sc-felder').innerHTML = felder(); $('#sc-felder').dataset.fertig = 1 }
  $('#sc-sort').innerHTML = Object.entries(SORT).map(([k, [l]]) => `<option value="${k}"${k === sortK ? ' selected' : ''}>${l}</option>`).join('');
  const alle = Object.keys(KZ.werte).map(info).filter(Boolean);
  const treffer = alle.filter(passt).sort(SORT[sortK][1]);
  $('#sc-zahl').textContent = `${treffer.length} von ${alle.length} Aktien passen`;
  box.innerHTML = treffer.length ? treffer.slice(0, mehrN).map(karteSc).join('') : '<div class="leer">Keine Aktie erfüllt alle Filter. Lockere einen Filter, z. B. das Kursziel-Potenzial.</div>';
  $('#sc-mehr').hidden = treffer.length <= mehrN;
}

/* Abschnitt im Detail-Fenster */
async function bewertung(s) {
  const ziel = $('#d-bew'); if (!ziel) return;
  await kzLaden();
  const r = info(s); if (!r || $('#d-bew') !== ziel) return;
  const k = r.k, c = r.cur;
  let spanne = '';
  if (k.ziel && k.zl && k.zh && r.kurs) {
    const lo = Math.min(k.zl, r.kurs) * 0.97, hi = Math.max(k.zh, r.kurs) * 1.03, x = v => ((v - lo) / (hi - lo) * 100).toFixed(1) + '%';
    spanne = `<div class="kz">
      <div class="kz-bahn"><span class="kz-band" style="left:${x(k.zl)};right:calc(100% - ${x(k.zh)})"></span>
        <span class="kz-m ziel" style="left:${x(k.ziel)}"><i>Ø Ziel</i></span><span class="kz-m jetzt" style="left:${x(r.kurs)}"><i>heute</i></span></div>
      <div class="kz-leg"><span>Tiefstes Ziel<br><b>${preis(k.zl, c)}</b></span><span>Ø Kursziel<br><b>${preis(k.ziel, c)}</b> <span class="${kl(r.pot)}">${pc(r.pot)}</span></span><span>Höchstes Ziel<br><b>${preis(k.zh, c)}</b></span></div></div>`;
  }
  let trend = '';
  if (k.rec && k.rec3) {
    const a = k.rec[0] + k.rec[1], b = k.rec3[0] + k.rec3[1], sa = k.rec.reduce((x, y) => x + y, 0), sb = k.rec3.reduce((x, y) => x + y, 0);
    trend = `<p class="hinweis">Vor 3 Monaten: ${b} von ${sb} für „Kaufen“, heute ${a} von ${sa}.</p>`;
  }
  const f = [];
  const add = (l, v, t) => { if (v != null) f.push([l, v, t]) };
  add('KGV (letzte 12 Monate)', k.kgv && nf(k.kgv, 1), 'Kurs geteilt durch den Gewinn je Aktie: So viele Jahresgewinne kostet die Aktie.');
  add('KGV erwartet', k.kgve && nf(k.kgve, 1) + (r.med ? ` (Branche ${nf(r.med, 1)})` : ''), 'Wie oben, aber mit dem für das nächste Jahr erwarteten Gewinn. Unter dem Branchenschnitt = vergleichsweise günstig.');
  add('Kurs-Buchwert', k.kbv && nf(k.kbv, 1), 'Kurs im Verhältnis zum Eigenkapital je Aktie. Unter 1 kostet die Aktie weniger als das Firmenvermögen.');
  add('PEG', k.peg && nf(k.peg, 2), 'KGV geteilt durch das erwartete Gewinnwachstum. Um 1 gilt als fair, darunter als günstig.');
  add('Dividende', k.div && nf(k.div, 2) + ' %', 'Ausschüttung pro Jahr im Verhältnis zum Kurs.');
  add('Eigenkapitalrendite', k.roe != null && pc(k.roe), 'Gewinn im Verhältnis zum Eigenkapital: Wie gut arbeitet das Geld der Aktionäre?');
  add('Gewinnmarge', k.marge != null && pc(k.marge), 'Wie viel vom Umsatz als Gewinn übrig bleibt.');
  add('Umsatzwachstum', k.wachs != null && pc(k.wachs), 'Umsatz im letzten Quartal im Vergleich zum Vorjahresquartal.');
  add('Verschuldung', k.schuld != null && nf(k.schuld, 0) + ' %', 'Schulden im Verhältnis zum Eigenkapital. Über 150 % ist eher hoch (bei Banken und Versorgern üblich).');
  add('Schwankung (Beta)', k.beta != null && nf(k.beta, 2), '1 = schwankt wie der Gesamtmarkt, 1,5 = um die Hälfte stärker, 0,5 = halb so stark.');
  ziel.innerHTML = `<section class="d-sek bew"><h3>Bewertung &amp; Analysten</h3>
    ${k.rec ? `<div class="sc-urteil gross"><span class="kl">${k.na ? k.na + ' Analysten' : 'Analysten'} im Schnitt: <b class="${urteilKl(k.rm)}">${urteilName(k.rm)}</b></span>${recBalken(k.rec)}</div>${trend}` : ''}
    ${spanne}
    ${r.sig.length ? `<ul class="chips">${r.sig.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${f.length ? `<dl class="fakten bew-f">${f.filter(x => x[1]).map(([l, v, t]) => `<div title="${esc(t)}"><dt>${esc(l)}</dt><dd>${esc(v)}</dd><p>${esc(t)}</p></div>`).join('')}</dl>` : ''}
    <p class="hinweis">Kursziele sind Schätzungen von Analysten für die nächsten 12 Monate und liegen oft daneben. Daten von Yahoo Finance, Stand ${window.MK.datumDE(KZ.stand)}. Keine Anlageberatung.</p></section>`;
}

/* Ereignisse */
document.addEventListener('click', e => {
  const p = e.target.closest('#sc-preset button');
  if (p) { akt = p.dataset.p; F = { ...F0, ...PRESETS[akt].f }; sortK = PRESETS[akt].sort; mehrN = 30; $('#sc-felder').dataset.fertig = ''; return screener() }
  if (e.target.closest('#sc-reset')) { akt = 'alle'; F = { ...F0 }; sortK = 'sig'; $('#sc-felder').dataset.fertig = ''; return screener() }
  if (e.target.closest('#sc-mehr')) { mehrN += 30; return screener() }
  const c = e.target.closest('.sc-karte'); if (c && !e.target.closest('.wer')) return detail(c.dataset.s);
});
document.addEventListener('input', e => {
  const f = e.target.closest('[data-f]'); if (!f) return;
  F[f.dataset.f] = f.type === 'checkbox' ? f.checked : f.value.replace(',', '.');
  akt = ''; mehrN = 30; screener();
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.sc-karte')) detail(e.target.dataset.s) });
document.addEventListener('change', e => { if (e.target.id === 'sc-sort') { sortK = e.target.value; screener() } });

window.MK.screener = screener;
window.MK.bewertung = bewertung;
if (location.hash === '#screener') screener();
const offen = decodeURIComponent(location.hash).match(/^#wert-(.+)$/); if (offen) bewertung(offen[1]);
})();
