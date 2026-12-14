{
/* Depots vergleichen: bis zu drei Depots (z. B. Kundendepot, Vorschlag, eigener Vorschlag),
   Rückblick auf die Wertentwicklung, Streuung nach Anlageklasse und Region, kurzes Feedback.
   Alles bleibt in diesem Browser (localStorage), nichts wird übertragen. */
const M = window.MK;
const { $, $$, esc, pc, kl } = M;
const nf0 = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const proz = x => nf0.format(Math.round(x)) + ' %';
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('maerkte:' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('maerkte:' + k, JSON.stringify(v)) } catch { } }
};
const X_ICON = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>';
const NAMEN = ['Kundendepot', 'Vorschlag', 'Eigener Vorschlag'];
const FARB = ['var(--v0)', 'var(--v1)', 'var(--v2)'];
const leer = () => NAMEN.map(n => ({ name: n, m: 'eur', pos: [] }));
let dp = store.get('depots', null);
if (!dp || !Array.isArray(dp.l)) dp = { l: leer(), j: 5 };
let dpInit = false, dpRO, timer;
const imp = [];

/* ---------- Einordnung der Werte ---------- */
const EUROPA = ['Frankreich', 'Niederlande', 'Irland', 'Italien', 'Spanien', 'Luxemburg', 'Belgien', 'Finnland', 'Österreich', 'Dänemark', 'Schweden', 'Norwegen', 'Portugal', 'Jersey', 'Großbritannien', 'Schweiz'];
const WELT = { USA: 72, Europa: 13, Deutschland: 2, 'Asien-Pazifik': 9, Sonstige: 4 };
const ALLWELT = { USA: 63, Europa: 11, Deutschland: 2, 'Schwellenländer': 11, 'Asien-Pazifik': 8, Sonstige: 5 };
const MISCH = /Kaldemorgen|Value Event/i;
function klasse(u) {
  if (u.t === 'aktie') return 'Aktien';
  if (/Geldmarkt|Overnight/i.test(u.n)) return 'Geldmarkt';
  if (u.g === 'Anleihen') return 'Anleihen';
  if (u.g === 'Rohstoffe') return 'Gold';
  if (u.g === 'Krypto') return 'Krypto';
  if (MISCH.test(u.n)) return 'Mischfonds';
  return 'Aktien';
}
function regionen(u, stb) {
  if (u.t === 'aktie') {
    const la = stb?.la || u.r;
    return { [la === 'Deutschland' ? 'Deutschland' : la === 'USA' ? 'USA' : EUROPA.includes(la) ? 'Europa' : 'Sonstige']: 100 };
  }
  if (/DAX|MDAX/.test(u.n)) return { Deutschland: 100 };
  if (u.g === 'USA' || /^SPDR US/.test(u.n)) return { USA: 100 };
  if (/Euro Stoxx 50|EMU/.test(u.n)) return { Deutschland: 28, Europa: 72 };
  if (u.g === 'Europa' || /Europe/.test(u.n)) return { Deutschland: 13, Europa: 87 };
  if (u.g === 'Schwellenländer') return { 'Schwellenländer': 100 };
  if (u.g === 'Asien') return { 'Asien-Pazifik': 100 };
  if (/ACWI|All-World|IMI/.test(u.n)) return ALLWELT;
  return WELT;
}
const BREIT = u => u.t !== 'aktie' && klasse(u) === 'Aktien' && u.g !== 'Themen' && !/Technology|Semiconductor/i.test(u.n);
const THEMA = u => u.g === 'Themen' || u.g === 'Krypto' || /Technology/i.test(u.n);

/* ---------- Gegenvorschlag nach festen Regeln ----------
   Keine Empfehlung: dieselben sichtbaren Regeln für jedes Depot. Die Aufteilung zwischen Aktien,
   Anleihen, Gold und Krypto bleibt, wie sie ist (das hängt von Ziel und Risikobereitschaft ab). */
const BASIS = 'EUNL.DE', SL_ETF = 'IS3N.DE';
const PROFIL_NAME = { defensiv: 'Defensiv', ausgewogen: 'Ausgewogen', offensiv: 'Offensiv' };
const PROFIL_STD = { defensiv: { a: 40, b: 50, g: 10 }, ausgewogen: { a: 60, b: 30, g: 10 }, offensiv: { a: 80, b: 10, g: 10 } };
const profilWerte = () => ({ ...PROFIL_STD, ...(dp.profile || {}) });
const KL_NAME = { a: 'Aktien', b: 'Anleihen', g: 'Gold' };
const GOLD_ETF = 'PPFB.DE';
// Laufende Kosten in % pro Jahr: Einzelaktien 0, ETFs und Fonds laut Steckbrief, sonst unbekannt (null)
function terVon(s) { const u = M.UNI()[s]; if (!u) return null; if (u.t === 'aktie') return 0; const t = M.STB()[s]?.ter; return t == null ? null : t }
// gewichteter Schnitt über die Positionen mit bekannten Kosten; unb = Positionen ohne Angabe
function kostenVon(paare) {
  let k = 0, bek = 0; const unb = [];
  for (const [s, w] of paare) { const t = terVon(s); if (t == null) { if (w > 0.0005) unb.push(s) } else { k += w * t; bek += w } }
  return { ter: bek ? k / bek : null, unb };
}
const euroJahr = (pkt, summe) => summe ? `${nf0.format(Math.round(summe * pkt / 100))} € im Jahr` : `${nf0.format(Math.round(100 * pkt))} € je 10.000 € im Jahr`;
const ERSATZ = [
  [/Kaldemorgen|Value Event/i, [[BASIS, .5], ['EUNH.DE', .5]], 'Mischfonds: etwa halb weltweite Aktien, halb Staatsanleihen'],
  [/Europe|Europa/i, [['IQQY.DE', 1]], 'europäische Aktien'],
  [/Technology|Technologie/i, [['XDWT.DE', 1]], 'Technologiefirmen weltweit'],
  [/Dividend/i, [['VGWD.DE', 1]], 'Dividendenzahler weltweit'],
  [/./, [[BASIS, 1]], 'Aktien weltweit']
];
const INDEXE = [
  [/MSCI World(?! (Small|Quality|Momentum|Value|IT|Health))|Developed World/i, 'MSCI World'],
  [/ACWI(?! IMI)|All-World(?! High)/i, 'Aktien weltweit inkl. Schwellenländer'],
  [/S&P 500(?! (Equal|Information))/i, 'S&P 500'], [/Nasdaq.?100/i, 'Nasdaq 100'],
  [/(^|\s)DAX/, 'DAX'], [/Euro Stoxx 50/i, 'Euro Stoxx 50'],
  [/MSCI Europe|Developed Europe|Stoxx Europe 600$/i, 'Europa'],
  [/MSCI EM|Emerging Markets/i, 'Schwellenländer'], [/Government Bond/i, 'Euro-Staatsanleihen'],
  [/Gold(?! Producers)/i, 'Gold'], [/Bitcoin/i, 'Bitcoin']
];
const indexVon = u => u.t === 'aktie' ? null : INDEXE.find(([re]) => re.test(u.n))?.[1] || null;
function gegenvorschlag(quelle, opt = {}) {
  const U = M.UNI(), STB = M.STB(), w = gewichte(quelle);
  const ter = s => STB[s]?.ter, kosten = s => ter(s) != null ? nf2.format(ter(s)) + ' %' : null;
  const n = s => U[s]?.n || s, pr = x => proz(x * 100);
  const pos = new Map(w.map(x => [x.s, x.w])), schritte = [];
  const add = (s, v) => pos.set(s, (pos.get(s) || 0) + v);
  const kern = () => { const k = [...pos.keys()]; return k.find(s => indexVon(U[s]) === 'Aktien weltweit inkl. Schwellenländer') || k.find(s => indexVon(U[s]) === 'MSCI World') || BASIS };
  // Kostenregel: automatische Schritte dürfen die laufenden Kosten nicht über die des Kundendepots heben
  const kQ = kostenVon(w.map(x => [x.s, x.w])).ter, kNow = () => kostenVon([...pos]).ter;
  const teurer = () => kQ != null && kNow() != null && kNow() > kQ + 0.005, teurerDurch = [];
  const billig = s => {
    const k = U[s] && indexVon(U[s]); if (!k) return s;
    const alt = Object.values(U).filter(u => u.t !== 'aktie' && indexVon(u) === k && terVon(u.s) != null).sort((a, b) => terVon(a.s) - terVon(b.s))[0];
    return alt && (terVon(s) == null || terVon(alt.s) < terVon(s)) ? alt.s : s;
  };
  const bewacht = (name, fn) => {
    const vorher = new Map(pos), n0 = schritte.length; fn();
    if (schritte.length === n0 || !teurer()) return;
    for (const s of [...pos.keys()]) if (!vorher.has(s)) { const b = billig(s); if (b !== s) { add(b, pos.get(s)); pos.delete(s); schritte[schritte.length - 1].x += ` Statt ${n(s)} der günstigere ${n(b)}.` } }
    if (!teurer()) return;
    pos.clear(); vorher.forEach((x, s) => pos.set(s, x)); schritte.length = n0;
    schritte.push({ t: `${name}: ausgelassen`, x: `Der Schritt hätte die laufenden Kosten über die des Kundendepots (${nf2.format(kQ)} % im Jahr) gehoben.`, k: 1 });
  };
  const gemessen = (name, fn) => { const k0 = kNow(); fn(); const k1 = kNow(); if (k0 != null && k1 != null && k1 > k0 + 0.003) teurerDurch.push(name) };
  // 1. aktive Fonds durch ETFs mit gleichem Schwerpunkt ersetzen
  for (const x of w.filter(x => x.u.t === 'fonds')) {
    const [, roh, fokus] = ERSATZ.find(([re]) => re.test(x.u.n));
    const ziel = roh.map(([s, f]) => [s === BASIS ? kern() : s, f]);
    pos.delete(x.s); ziel.forEach(([s, f]) => add(s, x.w * f));
    const alt = kosten(x.s), neu = ziel.map(([s]) => kosten(s)).filter(Boolean);
    schritte.push({ t: `${n(x.s)} → ${ziel.map(([s]) => n(s)).join(' + ')}`, x: `Gleicher Schwerpunkt (${fokus}).${alt && neu.length ? ` Laufende Kosten ${neu.join(' bzw. ')} statt ${alt} im Jahr.` : ' Deutlich geringere laufende Kosten.'}` });
  }
  // 2. ETFs auf denselben Index zusammenlegen (der günstigere bleibt)
  const gruppen = {};
  for (const s of pos.keys()) { const k = U[s] && indexVon(U[s]); if (k) (gruppen[k] = gruppen[k] || []).push(s) }
  for (const [k, l] of Object.entries(gruppen)) if (l.length > 1) {
    l.sort((a, b) => (ter(a) ?? 9) - (ter(b) ?? 9) || pos.get(b) - pos.get(a));
    const [bleibt, ...weg] = l; weg.forEach(s => { add(bleibt, pos.get(s)); pos.delete(s) });
    schritte.push({ t: `Zusammengelegt in ${n(bleibt)}`, x: `${[bleibt, ...weg].map(n).join(', ')} bilden dasselbe ab (${k}). Ein ETF genügt${kosten(bleibt) ? `, behalten wird der günstigste (${kosten(bleibt)})` : ''}.` });
  }
  const welt = [...pos.keys()].filter(s => indexVon(U[s]) === 'MSCI World'), allw = [...pos.keys()].filter(s => indexVon(U[s]) === 'Aktien weltweit inkl. Schwellenländer');
  if (welt.length && allw.length) {
    add(allw[0], pos.get(welt[0])); pos.delete(welt[0]);
    schritte.push({ t: `Zusammengelegt in ${n(allw[0])}`, x: `${n(welt[0])} steckt fast vollständig auch in ${n(allw[0])}.` });
  }
  // Profil: Aufteilung zwischen Aktien, Anleihen und Gold, wie Nick sie für den Kunden wählt (Krypto bleibt)
  const P = opt.profil && profilWerte()[opt.profil];
  if (P) gemessen(`Profil „${PROFIL_NAME[opt.profil]}“`, () => {
    const kls = s => { const k = klasse(U[s]); return k === 'Geldmarkt' ? 'Anleihen' : k === 'Mischfonds' ? 'Aktien' : k };
    const ist = { Aktien: 0, Anleihen: 0, Gold: 0, Krypto: 0 };
    for (const [s, x] of pos) ist[kls(s)] += x;
    const rest = 1 - ist.Krypto, zs = (P.a + P.b + P.g) || 1;
    const soll = { Aktien: rest * P.a / zs, Anleihen: rest * P.b / zs, Gold: rest * P.g / zs };
    const erste = { Aktien: kern(), Anleihen: 'EUNH.DE', Gold: GOLD_ETF }, neu = [];
    for (const k of ['Aktien', 'Anleihen', 'Gold']) {
      if (ist[k] > 0.0005) { const f = soll[k] / ist[k]; for (const [s, x] of [...pos]) if (kls(s) === k) pos.set(s, x * f) }
      else if (soll[k] > 0.0005) { add(erste[k], soll[k]); neu.push(n(erste[k])) }
    }
    schritte.push({ t: `Aufteilung nach Profil „${PROFIL_NAME[opt.profil]}“`, x: ['Aktien', 'Anleihen', 'Gold'].map(k => `${k} ${pr(ist[k])} → ${pr(soll[k])}`).join(', ') + '.' + (ist.Krypto > 0.0005 ? ` Krypto (${pr(ist.Krypto)}) bleibt unverändert.` : '') + (neu.length ? ` Neu aufgenommen: ${neu.join(', ')}.` : '') + ' Innerhalb jeder Anlageklasse bleiben die Anteile im Verhältnis gleich.' });
  });
  // 3. Einzelaktien auf höchstens 10 % begrenzen
  for (const [s, v] of [...pos]) if (U[s]?.t === 'aktie' && v > 0.1) gemessen('die 10-%-Grenze für Einzelaktien', () => {
    const k = kern(); pos.set(s, 0.1); add(k, v - 0.1);
    schritte.push({ t: `${n(s)} auf 10 % begrenzt`, x: `Bisher ${pr(v)} in einer einzigen Firma. Der Rest (${pr(v - 0.1)}) geht in ${n(k)}.` });
  });
  // 4. Regionen am Weltmarkt ausrichten (MSCI ACWI: USA rund 63 %, Schwellenländer rund 11 %, Deutschland rund 2 %)
  const vt = () => verteilung([...pos].map(([s, v]) => ({ s, w: v, u: U[s] })));
  const breitNichtSL = () => [...pos.keys()].filter(s => BREIT(U[s]) && !/Schwellen/.test(U[s].g) && klasse(U[s]) === 'Aktien');
  let v = vt();
  if (v.aktien >= 30 && (v.reg.Deutschland || 0) > 25) bewacht('Deutschland-Anteil verringern', () => {
    const de = [...pos.keys()].filter(s => U[s].t !== 'aktie' && regionen(U[s]).Deutschland === 100);
    if (de.length) {
      const k = kern(); let summe = 0; de.forEach(s => { const h = pos.get(s) / 2; summe += h; pos.set(s, h) }); add(k, summe);
      schritte.push({ t: 'Deutschland-Anteil verringert', x: `Deutschland macht rund 2 % des Weltaktienmarkts aus, im Depot ${proz(v.reg.Deutschland)} des Aktienanteils. Die Hälfte von ${de.map(n).join(', ')} (${pr(summe)}) geht in ${n(k)}.` });
    }
  });
  v = vt();
  if (v.aktien >= 30 && (v.reg.USA || 0) > 80) bewacht('US-Anteil verringern', () => {
    const us = [...pos.keys()].filter(s => U[s].t !== 'aktie' && regionen(U[s]).USA === 100 && BREIT(U[s]));
    if (us.length) {
      const k = kern(); let summe = 0; us.forEach(s => { const h = pos.get(s) / 2; summe += h; pos.set(s, h) }); add(k, summe);
      schritte.push({ t: 'US-Anteil verringert', x: `Die USA machen rund 63 % des Weltaktienmarkts aus, im Depot ${proz(v.reg.USA)} des Aktienanteils. Die Hälfte von ${us.map(n).join(', ')} (${pr(summe)}) geht in ${n(k)}.` });
    }
  });
  v = vt();
  const sl = v.reg['Schwellenländer'] || 0;
  if (v.aktien >= 30 && sl < 5) bewacht('Schwellenländer ergänzen', () => {
    const ziel = v.aktien / 100 * 0.11 - v.aktien / 100 * sl / 100, herkunft = breitNichtSL(), vorrat = herkunft.reduce((a, s) => a + pos.get(s), 0);
    if (ziel > 0.005 && vorrat > ziel * 1.5) {
      herkunft.forEach(s => pos.set(s, pos.get(s) - ziel * pos.get(s) / vorrat));
      const slEtf = [...pos.keys()].find(s => U[s].g === 'Schwellenländer' && indexVon(U[s]) === 'Schwellenländer') || SL_ETF; add(slEtf, ziel);
      schritte.push({ t: `${n(slEtf)} ergänzt (${pr(ziel)})`, x: `Schwellenländer wie China, Indien oder Taiwan machen rund 11 % des Weltaktienmarkts aus, im Depot bisher ${proz(sl)} des Aktienanteils. Anteilig aus ${herkunft.map(n).join(', ')} umgeschichtet.` });
    }
  });
  // Einschätzungen der Häuser, die Nick zugeschaltet hat: Umschichtung innerhalb der Anlageklasse, das Profil bleibt
  for (const t of (ausblick?.tendenzen || []).filter(t => opt.tend?.includes(t.id))) {
    const ziel = t.nach === 'kern' ? kern() : t.nach;
    if (!U[ziel]) continue;
    const passt = s => t.von === 'aktien' ? BREIT(U[s]) && klasse(U[s]) === 'Aktien' && U[s].g !== 'Schwellenländer'
      : t.von === 'schwellenlaender' ? U[s].g === 'Schwellenländer' : t.von === 'unternehmensanleihen' ? /Corporate/i.test(U[s].n) : false;
    const pool = [...pos.keys()].filter(s => s !== ziel && passt(s));
    const vorrat = pool.reduce((a, s) => a + pos.get(s), 0), menge = Math.min((t.anteil || 5) / 100, vorrat);
    if (menge < 0.001) { schritte.push({ t: `Einschätzung ${t.haus}: hier nicht anwendbar`, x: `${t.text} Im Depot gibt es dafür nichts umzuschichten.`, u: t.url, q: t.quelle, h: 1 }); continue }
    gemessen(`die Einschätzung von ${t.haus}`, () => { pool.forEach(s => pos.set(s, pos.get(s) - menge * pos.get(s) / vorrat)); add(ziel, menge) });
    schritte.push({ t: `Einschätzung ${t.haus}: +${pr(menge)} ${n(ziel)}`, x: `${t.text} Anteilig umgeschichtet aus ${pool.map(n).join(', ')}.`, u: t.url, q: t.quelle, h: 1 });
  }
  // Ergebnis in derselben Form wie das Kundendepot
  const sum = quelle.pos.reduce((a, x) => a + x.b, 0);
  const kV = kostenVon([...pos].filter(([, x]) => x > 0.0005));
  if (kQ != null && kV.ter != null) {
    const d = kQ - kV.ter, eur = quelle.m === 'pct' ? 0 : sum;
    const unb = [...new Set([...kostenVon(w.map(x => [x.s, x.w])).unb, ...kV.unb])];
    schritte.push({ t: d >= 0.005 ? `Laufende Kosten: etwa ${euroJahr(d, eur)} weniger` : d > -0.005 ? 'Laufende Kosten: gleich' : `Laufende Kosten: etwa ${euroJahr(-d, eur)} mehr`,
      x: `Kundendepot ${nf2.format(kQ)} %, Vorschlag ${nf2.format(kV.ter)} % pro Jahr.${d <= -0.005 ? ` Grund: ${teurerDurch.length ? [...new Set(teurerDurch)].join(', ') : 'die gewählten Einstellungen'}; die automatischen Regeln allein machen das Depot nie teurer.` : ''}${unb.length ? ` Ohne Kostenangabe und darum nicht eingerechnet: ${unb.map(n).join(', ')}.` : ''}`, k: 1 });
  }
  const out = [...pos].filter(([, x]) => x > 0.0005).sort((a, b) => b[1] - a[1])
    .map(([s, x]) => ({ s, b: quelle.m === 'pct' ? Math.round(x * 1000) / 10 : Math.round(x * sum) }));
  if (quelle.m !== 'pct' && out.length) out[0].b += Math.round(sum) - out.reduce((a, x) => a + x.b, 0); // Rundung
  return { pos: out, m: quelle.m, schritte };
}

/* ---------- Gewichte ---------- */
function gewichte(d) {
  const U = M.UNI();
  const p = d.pos.filter(x => U[x.s] && x.b > 0);
  const sum = p.reduce((a, x) => a + x.b, 0);
  return sum ? p.map(x => ({ s: x.s, w: x.b / sum, u: U[x.s] })) : [];
}

/* ---------- Aufbau ---------- */
function depots() {
  if (!dpInit) {
    dpInit = true;
    $('#dp-liste').innerHTML = dp.l.map((d, i) => `<div class="dp-depot" data-i="${i}">
      <div class="dp-kopf"><i class="farbe" style="background:${FARB[i]}"></i><input class="dp-name" value="${esc(d.name)}" aria-label="Name von Depot ${i + 1}" maxlength="40"></div>
      <div class="seg klein dp-modus" role="group" aria-label="Eingabe als"><button type="button" data-m="eur">Betrag in €</button><button type="button" data-m="pct">Anteil in %</button></div>
      <ul class="dp-pos"></ul>
      <div class="vg-add"><input type="search" class="dp-q" autocomplete="off" placeholder="Wert hinzufügen, z. B. „MSCI World“" aria-label="Wert zu ${esc(d.name)} hinzufügen"><ul class="vorschlag"></ul></div>
      <p class="dp-summe"></p>
      ${i ? `<div class="dp-spar" hidden></div>` : `<div class="dp-spar dp-sp-kunde"><p class="dp-gv-titel">Sparplan des Kunden</p><ul class="dp-pos dp-sp-pos"></ul>
        <div class="vg-add"><input type="search" class="dp-sp-q" autocomplete="off" placeholder="Sparplan-Position hinzufügen" aria-label="Position zum Sparplan hinzufügen"><ul class="vorschlag"></ul></div>
        <p class="dp-summe dp-sp-summe"></p></div>`}
      <label class="dp-ablage">
        <input type="file" class="dp-datei" multiple accept=".pdf,application/pdf,image/*">
        <svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 13V3M6 7l4-4 4 4M3.5 13.5v3h13v-3"/></svg>
        <span><b>Depotauszüge hierher ziehen</b> oder auswählen<small>PDF oder Bild, auch mehrere. Wird nur in diesem Browser gelesen.</small></span>
      </label>
      <div class="dp-import" hidden></div>
      ${i ? `<div class="dp-gv"></div>` : ''}
      <div class="dp-regeln" hidden></div>
      <div class="dp-aktion"><select class="dp-kopie" aria-label="Positionen aus anderem Depot übernehmen"></select><button type="button" class="link dp-leeren">Leeren</button></div>
    </div>`).join('');
    $$('.dp-depot').forEach(el => {
      const i = +el.dataset.i;
      M.vorschlag($('.dp-q', el), $('.vorschlag', el), s => {
        const d = dp.l[i];
        if (!d.pos.some(x => x.s === s)) d.pos.push({ s, b: d.m === 'pct' ? 10 : 1000 });
        speichern(); positionen(i); setTimeout(() => $(`.dp-pos li[data-s="${CSS.escape(s)}"] input`, el)?.select(), 0);
      });
    });
    const el0 = $('.dp-depot[data-i="0"]');
    M.vorschlag($('.dp-sp-q', el0), $('.dp-sp-kunde .vorschlag', el0), s => {
      const q = dp.l[0]; q.sp = q.sp || [];
      if (!q.sp.some(x => x.s === s)) q.sp.push({ s, b: 100 });
      speichern(); sparZeigen(0); setTimeout(() => $(`.dp-sp-pos li[data-sp="${CSS.escape(s)}"] input`, el0)?.select(), 0);
    });
    const liste = $('#dp-liste');
    liste.addEventListener('input', e => {
      const el = e.target.closest('.dp-depot'); if (!el) return; const i = +el.dataset.i, d = dp.l[i];
      if (e.target.classList.contains('dp-sp-b')) { const p = (dp.l[0].sp || []).find(x => x.s === e.target.closest('li').dataset.sp); if (p) { p.b = Math.max(0, +e.target.value || 0); sparSumme(); speichern(true) } return }
      if (e.target.classList.contains('dp-imp-b')) { const k = +e.target.closest('li').dataset.k; imp[i].pos[k].betrag = Math.max(0, +e.target.value || 0); return }
      if (e.target.classList.contains('dp-name')) { d.name = e.target.value.trim() || NAMEN[i]; speichern(true); kopieListen(); return }
      const li = e.target.closest('li[data-s]');
      if (li && e.target.matches('input[type=number]')) { const p = d.pos.find(x => x.s === li.dataset.s); if (p) { p.b = Math.max(0, +e.target.value || 0); summe(i); speichern(true) } }
    });
    liste.addEventListener('click', e => {
      const el = e.target.closest('.dp-depot'); if (!el) return; const i = +el.dataset.i, d = dp.l[i];
      const m = e.target.closest('[data-m]');
      if (m && m.dataset.m !== d.m) {
        // Umrechnen, damit die Gewichte gleich bleiben
        const sum = d.pos.reduce((a, x) => a + x.b, 0) || 1;
        d.pos.forEach(x => x.b = m.dataset.m === 'pct' ? Math.round(x.b / sum * 1000) / 10 : Math.round(x.b / sum * 10000));
        d.m = m.dataset.m; speichern(); positionen(i); return;
      }
      const sw = e.target.closest('[data-spweg]');
      if (sw) { dp.l[0].sp = (dp.l[0].sp || []).filter(x => x.s !== sw.dataset.spweg); speichern(); sparZeigen(0); return }
      const sm = e.target.closest('[data-sm]');
      if (sm) { d.spModus = sm.dataset.sm; speichern(true); sparZeigen(i); return }
      if (e.target.closest('.dp-sp-zurueck')) { d.spRate = null; speichern(true); sparZeigen(i); return }
      const weg = e.target.closest('[data-weg]');
      if (weg) { d.pos = d.pos.filter(x => x.s !== weg.dataset.weg); speichern(); positionen(i); return }
      if (e.target.closest('.dp-imp-weg')) { imp[i] = null; importZeigen(i); return }
      if (e.target.closest('.dp-imp-ok')) { importUebernehmen(i, $('.dp-imp-ersetzen', el).checked); return }
      if (e.target.closest('.dp-leeren') && d.pos.length && confirm(`Alle Positionen aus „${d.name}“ entfernen?`)) { d.pos = []; d.regeln = null; speichern(); positionen(i); regelnZeigen(i) }
      if (e.target.closest('.dp-regeln-weg')) { d.regeln = null; speichern(true); regelnZeigen(i); return }
      if (e.target.closest('.dp-gegen')) { erzeugen(i, true); return }
      const pf = e.target.closest('[data-p]');
      if (pf) { d.profil = pf.dataset.p; gvZeigen(i); if (d.regeln) erzeugen(i); else speichern(true); return }
    });
    liste.addEventListener('change', e => {
      const de = e.target.closest('.dp-depot'); if (!de) return;
      if (e.target.classList.contains('dp-datei')) { const f = [...e.target.files]; e.target.value = ''; if (f.length) dateienLesen(+de.dataset.i, f); return }
      if (e.target.classList.contains('dp-sp-rate')) {
        const i = +de.dataset.i, v = e.target.value.trim();
        dp.l[i].spRate = v === '' ? null : Math.max(0, Math.round(+v || 0)); speichern(true); sparZeigen(i); return;
      }
      if (e.target.matches('.dp-tend input')) {
        const d = dp.l[+de.dataset.i], id = e.target.value;
        d.tend = (d.tend || []).filter(x => x !== id); if (e.target.checked) d.tend.push(id);
        if (d.regeln) erzeugen(+de.dataset.i); else speichern(true); return;
      }
      if (e.target.matches('.dp-gv-werte input')) {
        const i = +de.dataset.i, d = dp.l[i], w = { ...profilWerte()[d.profil] };
        w[e.target.dataset.k] = Math.max(0, Math.min(100, Math.round(+e.target.value || 0)));
        dp.profile = { ...(dp.profile || {}), [d.profil]: w };
        dp.l.forEach((x, k) => { if (k && x.profil === d.profil) { gvZeigen(k); if (x.regeln) erzeugen(k) } }); speichern(true); return;
      }
      if (e.target.matches('.dp-imp-liste input[type=checkbox]')) { imp[+de.dataset.i].pos[+e.target.closest('li').dataset.k].on = e.target.checked; return }
      if (!e.target.classList.contains('dp-kopie') || e.target.value === '') return;
      const i = +e.target.closest('.dp-depot').dataset.i, von = dp.l[+e.target.value];
      dp.l[i].pos = von.pos.map(x => ({ ...x })); dp.l[i].m = von.m; dp.l[i].regeln = null; regelnZeigen(i);
      e.target.value = ''; speichern(); positionen(i);
    });
    // Dateien per Ziehen und Ablegen
    liste.addEventListener('dragover', e => { const el = e.target.closest('.dp-depot'); if (!el || !e.dataTransfer?.types?.includes('Files')) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; el.classList.add('zieh') });
    liste.addEventListener('dragleave', e => { const el = e.target.closest('.dp-depot'); if (el && !el.contains(e.relatedTarget)) el.classList.remove('zieh') });
    liste.addEventListener('drop', e => { const el = e.target.closest('.dp-depot'); if (!el) return; e.preventDefault(); el.classList.remove('zieh'); const f = [...(e.dataTransfer?.files || [])]; if (f.length) dateienLesen(+el.dataset.i, f) });
    // daneben abgelegte Dateien nicht im Browser öffnen
    window.addEventListener('dragover', e => { if (document.body.dataset.v === 'depots' && e.dataTransfer?.types?.includes('Files')) e.preventDefault() });
    window.addEventListener('drop', e => { if (document.body.dataset.v === 'depots') e.preventDefault() });
    $('#dp-zr').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { dp.j = +b.dataset.j; speichern() } });
  }
  dp.l.forEach((_, i) => { positionen(i); regelnZeigen(i); gvZeigen(i); sparZeigen(i) });
  kopieListen();
  ausblickLaden().then(() => { dp.l.forEach((_, i) => gvZeigen(i)); ausblickZeigen() });
  auswerten();
}
/* ---------- Depotauszüge einlesen ---------- */
async function dateienLesen(i, dateien) {
  imp[i] = { laeuft: true, text: 'Dateien werden gelesen …' }; importZeigen(i);
  try {
    const r = await M.einlesen(dateien, t => { if (imp[i]?.laeuft) { imp[i].text = t; importZeigen(i) } });
    imp[i] = { pos: r.pos.map(p => ({ ...p, on: !!p.s && p.betrag > 0 })), fehler: r.fehler };
  } catch { imp[i] = { pos: [], fehler: ['Die Dateien konnten nicht gelesen werden.'] } }
  importZeigen(i);
}
function importZeigen(i) {
  const el = $(`.dp-depot[data-i="${i}"]`), box = $('.dp-import', el), st = imp[i];
  if (!st) { box.hidden = true; box.innerHTML = ''; return }
  box.hidden = false;
  if (st.laeuft) { box.innerHTML = `<p class="dp-imp-status" role="status"><span class="dp-lade" aria-hidden="true"></span>${esc(st.text)}</p>`; return }
  const U = M.UNI(), erkannt = st.pos.filter(p => p.s).length;
  box.innerHTML = `<p class="dp-imp-kopf" role="status"><b>${st.pos.length ? `${st.pos.length} ${st.pos.length === 1 ? 'Position' : 'Positionen'} gefunden` : 'Keine Positionen gefunden'}</b>${st.pos.length - erkannt ? `, davon ${st.pos.length - erkannt} nicht zugeordnet` : ''}. Bitte Beträge prüfen.</p>
    ${st.fehler.length ? `<p class="dp-imp-fehler">${st.fehler.map(esc).join('<br>')}</p>` : ''}
    ${st.pos.length ? `<ul class="dp-imp-liste">${st.pos.map((p, k) => `<li data-k="${k}" class="${p.s ? 'ok' : 'offen'}">
      <input type="checkbox" ${p.on ? 'checked' : ''} ${p.s ? '' : 'disabled'} aria-label="${esc(p.s ? U[p.s].n : p.name)} übernehmen">
      <span class="nm">${p.s ? esc(U[p.s].n) : '<i>Nicht zugeordnet</i>'}<small>${esc(p.name || '–')}${p.isin ? ' · ' + esc(p.isin) : ''} · ${esc(p.datei)}</small>
        ${p.s ? '' : `<span class="vg-add"><input type="search" class="dp-imp-q" placeholder="Ersetzen durch …" autocomplete="off" aria-label="Wert für ${esc(p.name || 'Position')} suchen"><ul class="vorschlag"></ul></span>`}</span>
      <span class="ein"><input type="number" class="dp-imp-b" min="0" step="1" value="${p.betrag != null ? Math.round(p.betrag) : ''}" inputmode="decimal" aria-label="Betrag"><i>€</i></span></li>`).join('')}</ul>
    <div class="dp-imp-aktion"><button type="button" class="knopf dp-imp-ok"${erkannt ? '' : ' disabled'}>Ins Depot übernehmen</button><label class="haken"><input type="checkbox" class="dp-imp-ersetzen"${dp.l[i].pos.length ? '' : ' checked'}> Bisherige Positionen ersetzen</label><button type="button" class="link dp-imp-weg">Verwerfen</button></div>` : '<div class="dp-imp-aktion"><button type="button" class="link dp-imp-weg">Schließen</button></div>'}`;
  $$('li.offen', box).forEach(li => { const k = +li.dataset.k; M.vorschlag($('.dp-imp-q', li), $('.vorschlag', li), s => { st.pos[k].s = s; st.pos[k].on = st.pos[k].betrag > 0; importZeigen(i) }) });
}
function importUebernehmen(i, ersetzen) {
  const st = imp[i], d = dp.l[i]; if (!st) return;
  const neu = new Map();
  for (const p of st.pos) if (p.on && p.s && p.betrag > 0) neu.set(p.s, (neu.get(p.s) || 0) + p.betrag);
  if (!neu.size) return;
  d.regeln = null; regelnZeigen(i);
  if (ersetzen) d.pos = [];
  else if (d.m === 'pct') { const ges = [...neu.values()].reduce((a, b) => a + b, 0); d.pos.forEach(x => x.b = Math.round(x.b / 100 * ges)) }
  d.m = 'eur';
  for (const [s, b] of neu) { const alt = d.pos.find(x => x.s === s); if (alt) alt.b = Math.round(alt.b + b); else d.pos.push({ s, b: Math.round(b) }) }
  imp[i] = null; importZeigen(i); speichern(); positionen(i);
  M.toast?.(`${neu.size} ${neu.size === 1 ? 'Position' : 'Positionen'} in „${d.name}“ übernommen`);
}
function regelnZeigen(i) {
  const box = $(`.dp-depot[data-i="${i}"] .dp-regeln`), r = dp.l[i].regeln;
  if (!box) return;
  box.hidden = !r; if (!r) { box.innerHTML = ''; return }
  box.innerHTML = `<p class="dp-imp-kopf"><b>Nach festen Regeln aus „${esc(r.von)}“ abgeleitet</b> · ${esc(M.datumDE(r.am))}</p>
    ${r.schritte.length ? `<ol class="dp-regel-liste">${r.schritte.map(s => `<li${s.h ? ' class="haus"' : s.k ? ' class="kosten"' : ''}><b>${esc(s.t)}</b><span>${esc(s.x)}${s.u ? ` <a href="${esc(s.u)}" target="_blank" rel="noopener">Quelle: ${esc(s.q || 'Ausblick')}</a>` : ''}</span></li>`).join('')}</ol>` : '<p class="dp-regel-leer">Nach diesen Regeln gibt es nichts zu ändern.</p>'}
    <p class="dp-regel-fuss">Regeln: aktive Fonds durch ETFs mit gleichem Schwerpunkt ersetzen, ETFs auf denselben Index zusammenlegen, Einzelaktien auf höchstens 10 % begrenzen, Regionen am Weltmarkt ausrichten; diese automatischen Schritte nur, wenn die laufenden Kosten nicht über die des Kundendepots steigen. ${r.profil ? `Aufteilung nach dem gewählten Profil „${esc(PROFIL_NAME[r.profil] || r.profil)}“.` : 'Die Aufteilung zwischen Aktien, Anleihen und Gold bleibt wie im Kundendepot; ein Risikoprofil oben stellt sie ein.'} Einschätzungen der Häuser nur, wo oben angehakt, mit Quelle. Hintergrund unten unter „Was große Häuser aktuell sagen“. Keine Anlageberatung. <button type="button" class="link dp-regeln-weg">Ausblenden</button></p>`;
}
let ausblick, ausblickP, ausblickDa = false;
const ausblickLaden = () => ausblickP ||= M.json('ausblicke.json').then(a => (ausblick = a)).catch(() => null);
function erzeugen(i, fragen) {
  const d = dp.l[i], q = dp.l[0];
  if (!gewichte(q).length) { M.toast?.(`„${q.name}“ ist noch leer.`); return }
  if (fragen && d.pos.length && !d.regeln && !confirm(`„${d.name}“ durch den Gegenvorschlag ersetzen?`)) return;
  const g = gegenvorschlag(q, { profil: d.profil, tend: d.tend });
  d.pos = g.pos; d.m = g.m; d.regeln = { von: q.name, am: new Date().toISOString().slice(0, 10), schritte: g.schritte, profil: d.profil || '' };
  speichern(); positionen(i); regelnZeigen(i);
}
function gvZeigen(i) {
  const box = $(`.dp-depot[data-i="${i}"] .dp-gv`); if (!box) return;
  const d = dp.l[i], P = d.profil && profilWerte()[d.profil], T = ausblick?.tendenzen || [];
  box.innerHTML = `<p class="dp-gv-titel">Gegenvorschlag einstellen</p>
    <div class="seg klein dp-profil" role="group" aria-label="Risikoprofil für den Gegenvorschlag">${[['', 'Wie heute'], ...Object.entries(PROFIL_NAME)].map(([k, t]) => `<button type="button" data-p="${k}" class="${(d.profil || '') === k ? 'an' : ''}">${t}</button>`).join('')}</div>
    <p class="dp-gv-werte">${P ? Object.keys(KL_NAME).map(k => `<label>${KL_NAME[k]} <input type="number" min="0" max="100" step="5" data-k="${k}" value="${P[k]}" inputmode="numeric" aria-label="${KL_NAME[k]} in Prozent im Profil ${PROFIL_NAME[d.profil]}"> %</label>`).join('') : 'Aufteilung zwischen Aktien, Anleihen und Gold bleibt wie im Kundendepot: gleiches Risiko, darum die fairste Grundlage für den Renditevergleich.'}</p>
    ${T.length ? `<fieldset class="dp-tend"><legend>Einschätzungen der Häuser übernehmen <small>(je ${T[0].anteil || 5} % innerhalb der Anlageklasse)</small></legend>
      ${T.map(t => `<label><input type="checkbox" value="${esc(t.id)}"${(d.tend || []).includes(t.id) ? ' checked' : ''}><span><b>${esc(t.haus)}</b> ${esc(t.text)} <a href="${esc(t.url)}" target="_blank" rel="noopener">Quelle</a></span></label>`).join('')}</fieldset>` : ''}
    <button type="button" class="knopf aus dp-gegen">Gegenvorschlag aus „${esc(dp.l[0].name)}“</button>`;
}
async function ausblickZeigen() {
  const box = $('#dp-ausblick'); if (!box || ausblickDa) return;
  await ausblickLaden(); ausblickDa = true;
  if (!ausblick?.haeuser?.length) { box.hidden = true; return }
  const alt = (Date.now() - Date.parse(ausblick.stand)) / 864e5 > 45;
  box.hidden = false;
  box.innerHTML = `<div class="titel-zeile"><h2>Was große Häuser aktuell sagen</h2><p class="stand">In eigenen Worten zusammengefasst, Stand ${esc(M.datumDE(ausblick.stand))}${alt ? ' <span class="hin">(älter als sechs Wochen)</span>' : ''}. Hintergrund fürs Gespräch, keine Empfehlung und kein Teil der Regeln oben.</p></div>
    <h3 class="dp-ab-kopf">Worin sie sich einig sind</h3>
    <ul class="dp-ab-gemeinsam">${ausblick.gemeinsam.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <div class="dp-ab-liste">${ausblick.haeuser.map(h => `<article class="dp-ab">
      <h3>${esc(h.haus)}</h3><p class="dp-ab-titel">${esc(h.titel)} · ${esc(h.datum)}</p>
      <ul>${h.punkte.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <a href="${esc(h.url)}" target="_blank" rel="noopener">Zur Quelle</a></article>`).join('')}</div>`;
}
/* ---------- Sparplan ----------
   Kundendepot: Sparplan wie heute. Vorschläge: dieselbe Rate (änderbar), verteilt wie der Vorschlag oder,
   wenn nichts verkauft wird, zuerst in die Werte, die fehlen oder zu klein sind (Ausgleich über die Sparrate). */
const AUSGLEICH_GRENZE = 0.05, AUSGLEICH_MAX = 240;
function verteilen(gew, S) { // [[Wert, Anteil]] → ganze Euro, Summe genau S
  const out = gew.filter(([, w]) => w > 0).map(([s, w]) => ({ s, b: Math.floor(w * S), f: w * S - Math.floor(w * S) }));
  let rest = Math.round(S) - out.reduce((a, x) => a + x.b, 0);
  [...out].sort((a, b) => b.f - a.f).forEach(x => { if (rest > 0) { x.b++; rest-- } });
  return new Map(out.filter(x => x.b > 0).map(x => [x.s, x.b]));
}
function sparPlan(d, q) {
  const U = M.UNI(), heute = new Map();
  for (const x of q.sp || []) if (U[x.s] && x.b > 0) heute.set(x.s, (heute.get(x.s) || 0) + x.b);
  const sH = [...heute.values()].reduce((a, b) => a + b, 0), S = d.spRate ?? sH;
  const t = new Map(gewichte(d).map(x => [x.s, x.w]));
  const res = { heute, sH, S, ziel: S > 0 && t.size ? verteilen([...t], S) : new Map() };
  if (d.spModus !== 'a' || !(S > 0) || !t.size) return res;
  if (q.m === 'pct') return { ...res, hinweis: 'Für den Ausgleich das Kundendepot in € eintragen, nicht in %.' };
  const h = new Map();
  for (const x of q.pos) if (U[x.s] && x.b > 0) h.set(x.s, (h.get(x.s) || 0) + x.b);
  const V = [...h.values()].reduce((a, b) => a + b, 0); if (!V) return res;
  const alle = [...new Set([...h.keys(), ...t.keys()])];
  const abw = (hh, ges) => alle.reduce((a, s) => a + Math.abs((hh.get(s) || 0) / ges - (t.get(s) || 0)), 0) / 2;
  const d0 = abw(h, V);
  if (d0 <= AUSGLEICH_GRENZE) return { ...res, ausgleich: { monate: 0, d0 } };
  let best;
  for (let m = 1; m <= AUSGLEICH_MAX; m++) {
    const ges = V + S * m, luecke = [...t].map(([s, w]) => [s, (h.get(s) || 0) / V > w ? 0 : Math.max(0, w * ges - (h.get(s) || 0))]); // heute schon zu groß: kein Geld
    const G = luecke.reduce((a, [, g]) => a + g, 0); if (!G) break;
    const a = luecke.map(([s, g]) => [s, g / G]), hh = new Map(h);
    a.forEach(([s, f]) => hh.set(s, (hh.get(s) || 0) + f * S * m));
    const dm = abw(hh, ges);
    if (!best || dm < best.d - 0.0005) best = { monate: m, a, d: dm }; // nicht erreichbar: der Plan mit der kleinsten Abweichung
    if (dm <= AUSGLEICH_GRENZE) break;
  }
  if (!best) return res;
  return { ...res, ausgleich: { ...best, d0, plan: verteilen(best.a, S), erreicht: best.d <= AUSGLEICH_GRENZE } };
}
const eurM = x => nf0.format(x) + ' €';
function sparSumme() {
  const q = dp.l[0], U = M.UNI(), l = (q.sp || []).filter(x => U[x.s] && x.b > 0), s = l.reduce((a, x) => a + x.b, 0);
  const el = $('.dp-depot[data-i="0"] .dp-sp-summe'); if (!el) return;
  el.innerHTML = !l.length ? 'Noch kein Sparplan eingetragen.' : `${l.length} ${l.length === 1 ? 'Position' : 'Positionen'} · ${eurM(s)} im Monat`;
}
function sparZeigen(i) {
  const el = $(`.dp-depot[data-i="${i}"]`), box = el && $('.dp-spar', el); if (!box) return;
  const U = M.UNI(), q = dp.l[0];
  if (!i) {
    $('.dp-sp-pos', el).innerHTML = (q.sp || []).filter(x => U[x.s]).map(x => `<li data-sp="${esc(x.s)}">
      <span class="nm">${esc(U[x.s].n)}<small>${esc(M.TYP[U[x.s].t])}</small></span>
      <span class="ein"><input type="number" class="dp-sp-b" min="0" step="25" value="${x.b}" inputmode="decimal" aria-label="Sparrate ${esc(U[x.s].n)} in € im Monat"><i>€</i></span>
      <button type="button" data-spweg="${esc(x.s)}" aria-label="${esc(U[x.s].n)} aus dem Sparplan entfernen">${X_ICON}</button></li>`).join('');
    sparSumme(); return;
  }
  const d = dp.l[i];
  if (!gewichte(d).length) { box.hidden = true; box.innerHTML = ''; return }
  box.hidden = false;
  const p = sparPlan(d, q), A = p.ausgleich?.monate > 0 ? p.ausgleich : null;
  const rate = `<p class="dp-sp-rate-z"><label>Sparrate <input type="number" class="dp-sp-rate" min="0" step="25" value="${p.S || ''}" placeholder="z. B. 300" inputmode="numeric"> € im Monat</label>
    ${d.spRate == null ? (p.sH ? '<small>wie heute</small>' : '<small>oder beim Kundendepot den Sparplan eintragen</small>') : p.sH ? `<button type="button" class="link dp-sp-zurueck">wie heute (${eurM(p.sH)})</button>` : ''}</p>`;
  if (!(p.S > 0)) { box.innerHTML = `<p class="dp-gv-titel">Sparplan zum Vorschlag</p>${rate}`; return }
  const modus = d.spModus === 'a' ? 'a' : 'z';
  const dauer = m => m < 12 ? `${m} ${m === 1 ? 'Monat' : 'Monaten'}` : `${nf1.format(m / 12).replace(',0', '')} Jahren`;
  let text;
  if (modus === 'z') text = 'Die Sparrate verteilt sich wie der Vorschlag.';
  else if (p.hinweis) text = p.hinweis;
  else if (!p.ausgleich) text = 'Die Sparrate verteilt sich wie der Vorschlag.';
  else if (!A) text = `Das Kundendepot liegt schon nah am Vorschlag (Abweichung ${proz(p.ausgleich.d0 * 100)}). Die Sparrate verteilt sich darum wie der Vorschlag.`;
  else text = `Für den Fall, dass nichts verkauft wird (keine Verkaufskosten, keine Steuern): Die Sparrate fließt erst nur in Werte, die im Depot fehlen oder zu klein sind; Übergewichte wachsen so heraus. Heute weicht das Depot zu ${proz(A.d0 * 100)} vom Vorschlag ab. ${A.erreicht ? `Nach etwa ${dauer(A.monate)} liegt es bis auf 5 % am Vorschlag; dann auf „danach“ umstellen.` : `Ganz ausgleichen lässt es sich so nicht: am besten sinkt die Abweichung nach etwa ${dauer(A.monate)} auf ${proz(A.d * 100)}, dann auf „danach“ umstellen. Der Rest geht nur mit Umschichten, etwa bei Werten, die im Vorschlag nicht mehr vorkommen.`} Gerechnet ohne Kursänderungen.`;
  const erst = A?.plan, keys = [...new Set([...(erst ? erst.keys() : []), ...p.ziel.keys(), ...p.heute.keys()])]
    .sort((a, b) => ((erst?.get(b) || 0) + (p.ziel.get(b) || 0)) - ((erst?.get(a) || 0) + (p.ziel.get(a) || 0)) || (p.heute.get(b) || 0) - (p.heute.get(a) || 0));
  const z = x => x ? eurM(x) : '–';
  box.innerHTML = `<p class="dp-gv-titel">Sparplan zum Vorschlag</p>${rate}
    <div class="seg klein dp-sp-modus" role="group" aria-label="Verteilung der Sparrate"><button type="button" data-sm="z" class="${modus === 'z' ? 'an' : ''}">Nach Zielaufteilung</button><button type="button" data-sm="a" class="${modus === 'a' ? 'an' : ''}">Ausgleich über die Sparrate</button></div>
    <p class="dp-sp-text">${esc(text)}</p>
    <table class="dp-sp-tab"><caption>€ im Monat</caption><thead><tr><th class="l">Wert</th><th>heute</th>${erst ? `<th>erst (${dauer(A.monate)})</th><th>danach</th>` : '<th>neu</th>'}</tr></thead>
    <tbody>${keys.map(s => `<tr><td class="l">${esc(U[s]?.n || s)}</td><td class="n">${z(p.heute.get(s))}</td>${erst ? `<td class="n">${z(erst.get(s))}</td>` : ''}<td class="n">${z(p.ziel.get(s))}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td class="l">Summe</td><td class="n">${z(p.sH)}</td>${erst ? `<td class="n">${eurM(p.S)}</td>` : ''}<td class="n">${eurM(p.S)}</td></tr></tfoot></table>`;
}
function speichern(spaeter) {
  store.set('depots', dp);
  if (dpInit) dp.l.forEach((_, k) => { if (k) sparZeigen(k) });
  clearTimeout(timer);
  if (spaeter) timer = setTimeout(auswerten, 450); else auswerten();
}
function kopieListen() {
  $$('.dp-depot').forEach(el => {
    const i = +el.dataset.i;
    const gk = $('.dp-gegen', el); if (gk) gk.textContent = `Gegenvorschlag aus „${dp.l[0].name}“`;
    $('.dp-kopie', el).innerHTML = '<option value="">Übernehmen aus …</option>' + dp.l.map((d, k) => k === i ? '' : `<option value="${k}">${esc(d.name)}</option>`).join('');
  });
}
function positionen(i) {
  const el = $(`.dp-depot[data-i="${i}"]`), d = dp.l[i], U = M.UNI();
  $$('.dp-modus button', el).forEach(b => b.classList.toggle('an', b.dataset.m === d.m));
  $('.dp-pos', el).innerHTML = d.pos.filter(x => U[x.s]).map(x => { const u = U[x.s]; return `<li data-s="${esc(x.s)}">
    <span class="nm">${esc(u.n)}<small>${esc(M.TYP[u.t])}${u.g && u.g !== M.TYP[u.t] ? ' · ' + esc(u.g) : ''}</small></span>
    <span class="ein"><input type="number" min="0" step="${d.m === 'pct' ? '0.5' : '100'}" value="${x.b}" inputmode="decimal" aria-label="${d.m === 'pct' ? 'Anteil' : 'Betrag'} ${esc(u.n)}"><i>${d.m === 'pct' ? '%' : '€'}</i></span>
    <button type="button" data-weg="${esc(x.s)}" aria-label="${esc(u.n)} entfernen">${X_ICON}</button></li>` }).join('');
  summe(i);
}
function summe(i) {
  const el = $(`.dp-depot[data-i="${i}"]`), d = dp.l[i];
  const s = d.pos.reduce((a, x) => a + x.b, 0), n = d.pos.length;
  $('.dp-summe', el).innerHTML = !n ? 'Noch leer.' : d.m === 'pct'
    ? `${n} ${n === 1 ? 'Position' : 'Positionen'} · Summe ${nf1.format(s)} %${Math.abs(s - 100) > 0.5 ? ' <span class="hin">(wird auf 100 % umgerechnet)</span>' : ''}`
    : `${n} ${n === 1 ? 'Position' : 'Positionen'} · ${nf0.format(s)} €`;
}

/* ---------- Auswertung ---------- */
function verteilung(w) {
  const STB = M.STB(), kl = {}, reg = {};
  let aktien = 0;
  for (const x of w) {
    const k = klasse(x.u); kl[k] = (kl[k] || 0) + x.w * 100;
    if (k === 'Aktien' || k === 'Mischfonds') {
      const f = k === 'Mischfonds' ? 0.5 : 1; aktien += x.w * f;
      for (const [r, p] of Object.entries(regionen(x.u, STB[x.s]))) reg[r] = (reg[r] || 0) + x.w * f * p;
    }
  }
  for (const r in reg) reg[r] /= aktien || 1;
  return { kl, reg, aktien: aktien * 100 };
}
function streuung(w) {
  const einzel = w.filter(x => x.u.t === 'aktie'), breit = w.filter(x => BREIT(x.u)).reduce((a, x) => a + x.w, 0);
  const maxE = Math.max(0, ...einzel.map(x => x.w));
  const eff = 1 / w.reduce((a, x) => a + (BREIT(x.u) ? x.w * x.w / 20 : x.w * x.w), 0);
  if (maxE > 0.25 || eff < 4) return ['eng', 'Eng gestreut'];
  if (breit >= 0.5 || eff >= 15) return ['breit', 'Breit gestreut'];
  return ['mittel', 'Mittel gestreut'];
}
function feedback(d, w, st, vt, ref, refName, extra = {}) {
  const f = [], U = M.UNI();
  if (st) {
    f.push(`${st.pa != null ? `Im Rückblick ${pc(st.pa)} pro Jahr` : `Im Rückblick ${pc(st.ges)}`}; der größte Rückgang lag bei ${pc(st.dd)}.`);
    if (ref) {
      const dPa = (st.pa ?? st.ges) - (ref.pa ?? ref.ges), dVol = st.vol - ref.vol;
      const vol = Math.abs(dVol) < 1.5 ? 'ähnlicher Schwankung' : dVol > 0 ? `mehr Schwankung (${nf1.format(dVol)} Punkte)` : `weniger Schwankung (${nf1.format(-dVol)} Punkte)`;
      f.push(`Gegenüber „${refName}“: ${Math.abs(dPa) < 0.3 ? 'etwa gleiche Rendite' : `${nf1.format(Math.abs(dPa))} Punkte ${dPa > 0 ? 'mehr' : 'weniger'} Rendite${st.pa != null ? ' pro Jahr' : ''}`} bei ${vol}.`);
      if (d.regeln && dPa <= -0.3) f.push({ c: 'warn', t: `Im Rückblick schwächer als „${refName}“.${extra.gruende?.length ? ` Gründe: ${extra.gruende.join('; ')}.` : ''} Vergangene Rendite ist keine Zusage für die Zukunft; sicher wirken nur Kosten und Streuung.` });
    }
  }
  if (extra.k?.ter != null && extra.kRef?.ter != null) {
    const dk = extra.kRef.ter - extra.k.ter;
    f.push(`Laufende Kosten etwa ${nf2.format(extra.k.ter)} % im Jahr${Math.abs(dk) < 0.005 ? `, wie „${refName}“` : `, ${euroJahr(Math.abs(dk), extra.summe)} ${dk > 0 ? 'weniger' : 'mehr'} als „${refName}“`}.`);
  } else if (extra.k?.ter != null && !ref) f.push(`Laufende Kosten etwa ${nf2.format(extra.k.ter)} % im Jahr${extra.summe ? ` (${euroJahr(extra.k.ter, extra.summe).replace(' im Jahr', '')} im Jahr)` : ''}.`);
  const sort = [...w].sort((a, b) => b.w - a.w), top = sort[0];
  const einzel = sort.filter(x => x.u.t === 'aktie');
  if (einzel[0] && einzel[0].w > 0.1) f.push(`Klumpen: ${M.kurzName ? M.kurzName(einzel[0].u.n) : einzel[0].u.n} macht allein ${proz(einzel[0].w * 100)} aus, viel hängt an einer Firma.`);
  else if (top && BREIT(top.u) && top.w >= 0.4) f.push(`Breite Basis: ${proz(top.w * 100)} in ${top.u.n}.`);
  const usa = vt.reg.USA || 0, de = vt.reg.Deutschland || 0, sl = vt.reg['Schwellenländer'] || 0;
  if (vt.aktien > 0) {
    if (usa >= 60) f.push(`Rund ${proz(usa)} des Aktienanteils stecken in US-Firmen.`);
    if (de >= 40) f.push(`Starker Heimatfokus: ${proz(de)} des Aktienanteils in Deutschland.`);
    if (sl < 1 && vt.aktien >= 50) f.push('Schwellenländer wie China oder Indien sind nicht dabei.');
  }
  const puffer = (vt.kl.Anleihen || 0) + (vt.kl.Geldmarkt || 0), gold = vt.kl.Gold || 0;
  if (puffer + gold < 1 && vt.aktien >= 95) f.push('Reines Aktiendepot: kein Puffer aus Anleihen, Geldmarkt oder Gold.');
  else if (puffer + gold >= 1) f.push(`Puffer: ${[puffer >= 1 ? `${proz(puffer)} Anleihen und Geldmarkt` : '', gold >= 1 ? `${proz(gold)} Gold` : ''].filter(Boolean).join(', ')}.`);
  const thema = w.filter(x => THEMA(x.u)).reduce((a, x) => a + x.w, 0) * 100;
  if (thema >= 10) f.push(`${proz(thema)} in Themen-ETFs, Technologie-Fonds oder Krypto: der schwankungsreichere Teil.`);
  const welt = w.filter(x => x.u.t !== 'aktie' && BREIT(x.u) && (x.u.g === 'Welt' || x.u.g === 'USA' || x.u.g === 'Dividende'));
  if (welt.length >= 2) f.push(`Überschneidung: ${welt.slice(0, 2).map(x => x.u.n).join(' und ')} enthalten zu einem großen Teil dieselben Firmen.`);
  if (welt.length && einzel.some(x => /S&P 500|DAX|Euro Stoxx/.test(x.u.g))) f.push('Die Einzelaktien sind großenteils auch schon in den Welt- oder Index-ETFs enthalten.');
  const fonds = w.filter(x => x.u.t === 'fonds').reduce((a, x) => a + x.w, 0) * 100;
  if (fonds >= 1) f.push(`${proz(fonds)} in aktiven Fonds: die laufenden Kosten sind meist deutlich höher als bei ETFs.`);
  return f;
}
// Warum ein Vorschlag im Rückblick hinter dem Kundendepot liegt: weniger Aktien, und welche gut gelaufenen Werte weniger Gewicht haben
function gruende(a, ref, preise, refGes) {
  const U = M.UNI(), out = [];
  const g = s => preise[s] ? preise[s][preise[s].length - 1] / preise[s][0] - 1 : null;
  const wq = new Map(ref.w.map(x => [x.s, x.w])), wv = new Map(a.w.map(x => [x.s, x.w]));
  if (ref.vt.aktien - a.vt.aktien >= 5) out.push(`weniger Aktien (${proz(a.vt.aktien)} statt ${proz(ref.vt.aktien)})${a.d.regeln?.profil ? ` wegen Profil „${PROFIL_NAME[a.d.regeln.profil]}“` : ''}`);
  [...wq.keys()].map(s => ({ s, d: wq.get(s) - (wv.get(s) || 0), r: g(s) }))
    .filter(x => x.r != null && x.d > 0.01 && x.r * 100 > refGes).sort((p, q) => q.d * q.r - p.d * p.r).slice(0, 2)
    .forEach(x => out.push(`${U[x.s].n} lief mit ${pc(x.r * 100)} besonders gut und hat hier weniger Gewicht (${proz((wv.get(x.s) || 0) * 100)} statt ${proz(wq.get(x.s) * 100)})`));
  return out;
}
function balken(obj, reihenfolge) {
  return reihenfolge.filter(k => (obj[k] || 0) >= 0.5).map(k => `<li><span>${esc(k)}</span><b>${proz(obj[k])}</b><i style="width:${Math.min(100, obj[k]).toFixed(1)}%"></i></li>`).join('');
}
async function auswerten() {
  $$('#dp-zr button').forEach(b => b.classList.toggle('an', +b.dataset.j === dp.j));
  const aktiv = dp.l.map((d, i) => ({ d, i, w: gewichte(d) })).filter(x => x.w.length);
  const box = $('#dp-ausw');
  if (!aktiv.length) { box.hidden = true; $('#dp-hinweis').hidden = false; return }
  box.hidden = false; $('#dp-hinweis').hidden = true;
  const U = M.UNI(), syms = [...new Set(aktiv.flatMap(x => x.w.map(p => p.s)))];
  const R = Object.fromEntries(await Promise.all(syms.map(async s => [s, await M.reihe(s, dp.j)])));
  const mit = syms.filter(s => R[s].length > 1), ohne = syms.filter(s => R[s].length <= 1);
  let start = '', grund = '';
  for (const s of mit) if (R[s][0][0] > start) { start = R[s][0][0]; grund = s }
  const soll = new Date(); soll.setFullYear(soll.getFullYear() - dp.j);
  const verkuerzt = mit.length && Date.parse(start) - soll.getTime() > 60 * 864e5;
  // gemeinsames Raster: letzter Kurs je Monat (bis 1 Jahr: je Woche)
  const schluessel = iso => dp.j <= 1 ? Math.floor(Date.parse(iso) / (7 * 864e5)) : iso.slice(0, 7);
  const tage = [...new Set(mit.flatMap(s => R[s].map(x => x[0])))].filter(t => t >= start).sort();
  const raster = []; tage.forEach((t, k) => { if (k === tage.length - 1 || schluessel(tage[k + 1]) !== schluessel(t)) raster.push(t) });
  if (raster[0] !== start && start) raster.unshift(start);
  const preise = {};
  for (const s of mit) { const r = R[s]; let k = 0; preise[s] = raster.map(t => { while (k < r.length - 1 && r[k + 1][0] <= t) k++; return r[k][1] }) }
  const norm = [], stats = [];
  dp.l.forEach((d, i) => {
    const a = aktiv.find(x => x.i === i); if (!a) { norm[i] = []; return }
    const w = a.w.filter(x => preise[x.s]), sw = w.reduce((q, x) => q + x.w, 0);
    if (!w.length || raster.length < 2) { norm[i] = []; return }
    let v = 100; const r = [[Date.parse(raster[0] + 'T12:00:00Z'), 100, raster[0]]];
    for (let k = 1; k < raster.length; k++) { v *= w.reduce((q, x) => q + x.w / sw * preise[x.s][k] / preise[x.s][k - 1], 0); r.push([Date.parse(raster[k] + 'T12:00:00Z'), v, raster[k]]) }
    norm[i] = r; stats[i] = M.statistik(r);
  });
  const svg = $('#dp-fig');
  const draw = () => M.linien(svg, norm, start);
  dpRO?.disconnect(); dpRO = new ResizeObserver(draw); dpRO.observe(svg);
  const jahre = raster.length > 1 ? (Date.parse(raster[raster.length - 1]) - Date.parse(raster[0])) / 3.156e10 : 0;
  $('#dp-zeit').innerHTML = !mit.length ? 'Für diese Werte gibt es keinen Kursverlauf.'
    : `Gerechnet ab ${M.datumDE(start)} (${jahre >= 1 ? nf1.format(jahre).replace(',0', '') + ' Jahre' : Math.round(jahre * 12) + ' Monate'})${verkuerzt ? `, weil ${esc(U[grund].n)} erst seitdem Kurse hat` : ''}.${ohne.length ? ` Ohne Kursverlauf und darum nicht eingerechnet: ${ohne.map(s => esc(U[s].n)).join(', ')}.` : ''}`;
  const V = aktiv.map(a => ({ ...a, vt: verteilung(a.w), sg: streuung(a.w), k: kostenVon(a.w.map(x => [x.s, x.w])), summe: a.d.m === 'pct' ? 0 : a.d.pos.reduce((q, x) => q + x.b, 0) }));
  const zelle = (f, cls) => V.map(a => { const st = stats[a.i]; const x = st ? f(st, a) : null; return `<td class="n ${cls ? cls(x) : ''}">${x == null ? '–' : x}</td>` }).join('');
  $('#dp-tab').innerHTML = `<thead><tr><th class="l"></th>${V.map(a => `<th><span class="farbe" style="background:${FARB[a.i]}"></span>${esc(a.d.name)}</th>`).join('')}</tr></thead><tbody>
    <tr><td class="l">Entwicklung gesamt</td>${V.map(a => { const st = stats[a.i]; return `<td class="n ${st ? kl(st.ges) : ''}">${st ? pc(st.ges) : '–'}</td>` }).join('')}</tr>
    <tr><td class="l">pro Jahr</td>${V.map(a => { const st = stats[a.i]; return `<td class="n ${st?.pa != null ? kl(st.pa) : ''}">${st?.pa != null ? pc(st.pa) : '–'}</td>` }).join('')}</tr>
    <tr><td class="l">Schwankung pro Jahr</td>${zelle(st => nf1.format(st.vol) + ' %')}</tr>
    <tr><td class="l">Größter Rückgang</td>${V.map(a => { const st = stats[a.i]; return `<td class="n down">${st ? pc(st.dd) : '–'}</td>` }).join('')}</tr>
    <tr><td class="l">Laufende Kosten pro Jahr</td>${V.map(a => `<td class="n">${a.k.ter != null ? nf2.format(a.k.ter) + ' %' : '–'}</td>`).join('')}</tr>
    <tr><td class="l">Positionen</td>${V.map(a => `<td class="n">${a.w.length}</td>`).join('')}</tr>
    <tr><td class="l">Größte Position</td>${V.map(a => `<td class="n">${proz(Math.max(...a.w.map(x => x.w)) * 100)}</td>`).join('')}</tr>
    <tr><td class="l">Aktienanteil</td>${V.map(a => `<td class="n">${proz(a.vt.aktien)}</td>`).join('')}</tr>
    <tr><td class="l">Streuung</td>${V.map(a => `<td class="n"><span class="dp-marke ${a.sg[0]}">${a.sg[0][0].toUpperCase() + a.sg[0].slice(1)}</span></td>`).join('')}</tr></tbody>`;
  const ref = V[0];
  $('#dp-feedback').innerHTML = V.map((a, n) => `<article class="dp-fb">
    <h3><span class="farbe" style="background:${FARB[a.i]}"></span>${esc(a.d.name)}</h3>
    <p class="dp-marke ${a.sg[0]}">${a.sg[1]}</p>
    <ul class="dp-punkte">${feedback(a.d, a.w, stats[a.i], a.vt, n ? stats[ref.i] : null, ref.d.name, { k: a.k, kRef: n ? ref.k : null, summe: a.summe, gruende: n && stats[ref.i] ? gruende(a, ref, preise, stats[ref.i].ges) : [] }).map(t => typeof t === 'string' ? `<li>${esc(t)}</li>` : `<li class="${t.c}">${esc(t.t)}</li>`).join('')}</ul>
    <h4>Anlageklassen</h4><ul class="dp-balken">${balken(a.vt.kl, ['Aktien', 'Mischfonds', 'Anleihen', 'Geldmarkt', 'Gold', 'Krypto'])}</ul>
    ${a.vt.aktien > 0 ? `<h4>Aktienanteil nach Region <small>(ETFs geschätzt)</small></h4><ul class="dp-balken">${balken(a.vt.reg, ['USA', 'Deutschland', 'Europa', 'Schwellenländer', 'Asien-Pazifik', 'Sonstige'])}</ul>` : ''}
  </article>`).join('');
}

Object.assign(M, { depots, _gegenvorschlag: gegenvorschlag, _sparPlan: sparPlan });
if (location.hash === '#depots') M.bereit?.then(depots);
}
