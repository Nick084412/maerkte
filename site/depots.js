{
/* Depots vergleichen: das Depot des Kunden und Nicks Vorschlag. Eingabe in zwei Reitern, darunter der Vergleich:
   Wertentwicklung, Vor- und Nachteile des Vorschlags, Kennzahlen und Aufteilung.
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
const PLUS = '<svg class="vn-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9"/></svg>';
const MINUS = '<svg class="vn-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9"/></svg>';
const NAMEN = ['Kundendepot', 'Vorschlag'];
const FARB = ['var(--v0)', 'var(--v1)'];
const leer = () => [{ name: NAMEN[0], m: 'eur', pos: [], sp: [] }, { name: NAMEN[1], m: 'pct', pos: [] }];
let dp = store.get('depots', null);
if (!dp || !Array.isArray(dp.l) || !dp.l.length) dp = { l: leer(), j: 5 };
// frühere Fassung hatte drei Spalten, Regel-Vorschlag und Profile: nur Kundendepot und Vorschlag bleiben
dp.l = dp.l.slice(0, 2); if (dp.l.length < 2) dp.l.push(leer()[1]);
dp.l.forEach((d, i) => { d.name = NAMEN[i]; delete d.regeln; delete d.profil; delete d.tend });
delete dp.profile; dp.tab = dp.tab === 1 ? 1 : 0;
let dpInit = false, dpRO, timer;
const imp = [];

/* ---------- Einordnung der Werte ---------- */
const EUROPA = ['Frankreich', 'Niederlande', 'Irland', 'Italien', 'Spanien', 'Luxemburg', 'Belgien', 'Finnland', 'Österreich', 'Dänemark', 'Schweden', 'Norwegen', 'Portugal', 'Jersey', 'Großbritannien', 'Schweiz'];
const WELT = { USA: 72, Europa: 13, Deutschland: 2, 'Asien-Pazifik': 9, Sonstige: 4 };
const ALLWELT = { USA: 63, Europa: 11, Deutschland: 2, 'Schwellenländer': 11, 'Asien-Pazifik': 8, Sonstige: 5 };
const MISCH = /Kaldemorgen|Value Event/i;
function klasse(u) {
  if (u.t === 'aktie') return 'Aktien';
  if (u.g === 'Geldmarkt' || /Geldmarkt|Overnight|Money Market/i.test(u.n)) return 'Geldmarkt';
  if (u.g === 'Anleihen') return 'Anleihen';
  if (u.g === 'Rohstoffe') return 'Gold';
  if (u.g === 'Krypto') return 'Krypto';
  if (u.g === 'Mischfonds' || MISCH.test(u.n)) return 'Mischfonds';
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

/* ---------- Laufende Kosten ---------- */
// % pro Jahr: Einzelaktien 0, ETFs und Fonds laut Steckbrief, sonst unbekannt (null)
function terVon(s) { const u = M.UNI()[s]; if (!u) return null; if (u.t === 'aktie') return 0; const t = M.STB()[s]?.ter; return t == null ? null : t }
// gewichteter Schnitt über die Positionen mit bekannten Kosten; unb = Positionen ohne Angabe
function kostenVon(paare) {
  let k = 0, bek = 0; const unb = [];
  for (const [s, w] of paare) { const t = terVon(s); if (t == null) { if (w > 0.0005) unb.push(s) } else { k += w * t; bek += w } }
  return { ter: bek ? k / bek : null, unb };
}
const euroJahr = (pkt, summe) => summe ? `${nf0.format(Math.round(summe * pkt / 100))} € im Jahr` : `${nf0.format(Math.round(100 * pkt))} € je 10.000 € im Jahr`;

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
    $('#dp-reiter').innerHTML = NAMEN.map((n, i) => `<button type="button" role="tab" id="dp-r${i}" aria-controls="dp-p${i}" data-tab="${i}"><span class="t"><i class="farbe" style="background:${FARB[i]}"></i>${n}</span><span class="z"></span></button>`).join('');
    $('#dp-liste').innerHTML = dp.l.map((d, i) => `<div class="dp-depot" data-i="${i}" id="dp-p${i}" role="tabpanel" aria-labelledby="dp-r${i}">
      <p class="dp-intro">${i ? 'Deine Empfehlung für den Kunden: ETFs, Fonds oder Aktien, als Anteil in % oder als Betrag. Bleibt gespeichert, du kannst sie für den nächsten Kunden weiterverwenden.' : 'Das heutige Depot des Kunden: Bestand je Position und, falls vorhanden, die Sparrate im Monat.'}</p>
      <div class="dp-werkzeug"><div class="seg klein dp-modus" role="group" aria-label="Eingabe als"><button type="button" data-m="eur">Betrag in €</button><button type="button" data-m="pct">Anteil in %</button></div>
        <span class="dp-werkzeug-rechts">${i ? '<button type="button" class="link dp-uebernehmen">Aus Kundendepot übernehmen</button>' : ''}<button type="button" class="link dp-leeren">Leeren</button></span></div>
      <ul class="dp-pos${i ? '' : ' mit-spar'}"></ul>
      <div class="vg-add"><input type="search" class="dp-q" autocomplete="off" placeholder="Wert hinzufügen, z. B. „MSCI World“" aria-label="Wert zu ${esc(d.name)} hinzufügen"><ul class="vorschlag"></ul></div>
      <p class="dp-summe"></p>
      ${i ? '<div class="dp-spar" hidden></div>' : `<label class="dp-ablage">
        <input type="file" class="dp-datei" multiple accept=".pdf,application/pdf,image/*">
        <svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 13V3M6 7l4-4 4 4M3.5 13.5v3h13v-3"/></svg>
        <span><b>Depotauszüge hierher ziehen</b> oder auswählen<small>PDF oder Bild, auch mehrere. Wird nur in diesem Browser gelesen.</small></span>
      </label>
      <div class="dp-import" hidden></div>`}
    </div>`).join('');
    $$('.dp-depot').forEach(el => {
      const i = +el.dataset.i;
      M.vorschlag($('.dp-q', el), $('.vorschlag', el), s => {
        const d = dp.l[i];
        if (!d.pos.some(x => x.s === s)) d.pos.push({ s, b: d.m === 'pct' ? 10 : 1000 });
        speichern(); positionen(i); setTimeout(() => $(`.dp-pos li[data-s="${CSS.escape(s)}"] input`, el)?.select(), 0);
      });
    });
    $('#dp-reiter').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { dp.tab = +b.dataset.tab; store.set('depots', dp); reiter() } });
    $('#dp-reiter').addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); dp.tab = 1 - dp.tab; store.set('depots', dp); reiter(); $(`#dp-r${dp.tab}`).focus();
    });
    const liste = $('#dp-liste');
    liste.addEventListener('input', e => {
      const el = e.target.closest('.dp-depot'); if (!el) return; const i = +el.dataset.i, d = dp.l[i];
      if (e.target.classList.contains('dp-sp-b')) {
        const q = dp.l[0], s = e.target.closest('li').dataset.s, b = Math.max(0, Math.round(+e.target.value || 0));
        q.sp = (q.sp || []).filter(x => x.s !== s); if (b) q.sp.push({ s, b });
        summe(0); speichern(true); return;
      }
      if (e.target.classList.contains('dp-imp-b')) { const k = +e.target.closest('li').dataset.k; imp[i].pos[k].betrag = Math.max(0, +e.target.value || 0); return }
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
      const sm = e.target.closest('[data-sm]');
      if (sm) { d.spModus = sm.dataset.sm; speichern(true); sparZeigen(); return }
      if (e.target.closest('.dp-sp-zurueck')) { d.spRate = null; speichern(true); sparZeigen(); return }
      const weg = e.target.closest('[data-weg]');
      if (weg) { d.pos = d.pos.filter(x => x.s !== weg.dataset.weg); if (!i) d.sp = (d.sp || []).filter(x => x.s !== weg.dataset.weg); speichern(); positionen(i); return }
      if (e.target.closest('.dp-imp-weg')) { imp[i] = null; importZeigen(i); return }
      if (e.target.closest('.dp-imp-ok')) { importUebernehmen(i, $('.dp-imp-ersetzen', el).checked); return }
      if (e.target.closest('.dp-leeren') && d.pos.length && confirm(`Alle Positionen aus „${d.name}“ entfernen?`)) { d.pos = []; if (!i) d.sp = []; speichern(); positionen(i); return }
      if (e.target.closest('.dp-uebernehmen')) {
        const q = dp.l[0];
        if (!q.pos.length) { M.toast?.('Das Kundendepot ist noch leer.'); return }
        if (d.pos.length && !confirm('Den Vorschlag durch die Positionen aus dem Kundendepot ersetzen?')) return;
        d.pos = q.pos.filter(x => x.b > 0).map(x => ({ s: x.s, b: x.b })); d.m = q.m; speichern(); positionen(i);
      }
    });
    liste.addEventListener('change', e => {
      const de = e.target.closest('.dp-depot'); if (!de) return;
      if (e.target.classList.contains('dp-datei')) { const f = [...e.target.files]; e.target.value = ''; if (f.length) dateienLesen(+de.dataset.i, f); return }
      if (e.target.classList.contains('dp-sp-rate')) {
        const v = e.target.value.trim();
        dp.l[1].spRate = v === '' ? null : Math.max(0, Math.round(+v || 0)); speichern(true); sparZeigen(); return;
      }
      if (e.target.matches('.dp-imp-liste input[type=checkbox]')) { imp[+de.dataset.i].pos[+e.target.closest('li').dataset.k].on = e.target.checked }
    });
    // Depotauszüge per Ziehen und Ablegen (nur beim Kundendepot)
    liste.addEventListener('dragover', e => { const el = e.target.closest('.dp-depot[data-i="0"]'); if (!el || !e.dataTransfer?.types?.includes('Files')) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; el.classList.add('zieh') });
    liste.addEventListener('dragleave', e => { const el = e.target.closest('.dp-depot'); if (el && !el.contains(e.relatedTarget)) el.classList.remove('zieh') });
    liste.addEventListener('drop', e => { const el = e.target.closest('.dp-depot[data-i="0"]'); if (!el) return; e.preventDefault(); el.classList.remove('zieh'); const f = [...(e.dataTransfer?.files || [])]; if (f.length) dateienLesen(0, f) });
    // daneben abgelegte Dateien nicht im Browser öffnen
    window.addEventListener('dragover', e => { if (document.body.dataset.v === 'depots' && e.dataTransfer?.types?.includes('Files')) e.preventDefault() });
    window.addEventListener('drop', e => { if (document.body.dataset.v === 'depots') e.preventDefault() });
    $('#dp-zr').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { dp.j = +b.dataset.j; speichern() } });
  }
  dp.l.forEach((_, i) => positionen(i));
  reiter(); sparZeigen();
  auswerten();
}
function reiter() {
  $$('#dp-reiter [data-tab]').forEach(b => { const an = +b.dataset.tab === dp.tab; b.classList.toggle('an', an); b.setAttribute('aria-selected', an); b.tabIndex = an ? 0 : -1 });
  $$('.dp-depot').forEach(el => el.hidden = +el.dataset.i !== dp.tab);
}
function reiterZahlen() {
  dp.l.forEach((d, i) => {
    const z = $(`#dp-r${i} .z`); if (!z) return;
    const n = d.pos.filter(x => x.b > 0).length, s = d.pos.reduce((a, x) => a + x.b, 0);
    z.textContent = !n ? 'leer' : d.m === 'eur' ? `${nf0.format(s)} €` : `${n} ${n === 1 ? 'Wert' : 'Werte'}`;
  });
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
  if (!box) return;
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
  if (ersetzen) d.pos = [];
  else if (d.m === 'pct') { const ges = [...neu.values()].reduce((a, b) => a + b, 0); d.pos.forEach(x => x.b = Math.round(x.b / 100 * ges)) }
  d.m = 'eur';
  for (const [s, b] of neu) { const alt = d.pos.find(x => x.s === s); if (alt) alt.b = Math.round(alt.b + b); else d.pos.push({ s, b: Math.round(b) }) }
  imp[i] = null; importZeigen(i); speichern(); positionen(i);
  M.toast?.(`${neu.size} ${neu.size === 1 ? 'Position' : 'Positionen'} in „${d.name}“ übernommen`);
}
/* ---------- Sparplan ----------
   Kundendepot: Sparrate je Position. Vorschlag: dieselbe Rate (änderbar), verteilt wie der Vorschlag oder,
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
function sparZeigen() {
  const box = $('.dp-depot[data-i="1"] .dp-spar'); if (!box) return;
  const U = M.UNI(), q = dp.l[0], d = dp.l[1];
  if (!gewichte(d).length) { box.hidden = true; box.innerHTML = ''; return }
  box.hidden = false;
  const p = sparPlan(d, q), A = p.ausgleich?.monate > 0 ? p.ausgleich : null;
  const rate = `<p class="dp-sp-rate-z"><label>Sparrate <input type="number" class="dp-sp-rate" min="0" step="25" value="${p.S || ''}" placeholder="z. B. 300" inputmode="numeric"> € im Monat</label>
    ${d.spRate == null ? (p.sH ? '<small>wie heute beim Kunden</small>' : '<small>oder beim Kundendepot die Sparraten eintragen</small>') : p.sH ? `<button type="button" class="link dp-sp-zurueck">wie heute (${eurM(p.sH)})</button>` : ''}</p>`;
  if (!(p.S > 0)) { box.innerHTML = `<h3 class="dp-sp-titel">Sparplan zum Vorschlag</h3>${rate}`; return }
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
  box.innerHTML = `<h3 class="dp-sp-titel">Sparplan zum Vorschlag</h3>${rate}
    <div class="seg klein dp-sp-modus" role="group" aria-label="Verteilung der Sparrate"><button type="button" data-sm="z" class="${modus === 'z' ? 'an' : ''}">Nach Zielaufteilung</button><button type="button" data-sm="a" class="${modus === 'a' ? 'an' : ''}">Ausgleich über die Sparrate</button></div>
    <p class="dp-sp-text">${esc(text)}</p>
    <table class="dp-sp-tab"><caption>€ im Monat</caption><thead><tr><th class="l">Wert</th><th>heute</th>${erst ? `<th>erst (${dauer(A.monate)})</th><th>danach</th>` : '<th>neu</th>'}</tr></thead>
    <tbody>${keys.map(s => `<tr><td class="l">${esc(U[s]?.n || s)}</td><td class="n">${z(p.heute.get(s))}</td>${erst ? `<td class="n">${z(erst.get(s))}</td>` : ''}<td class="n">${z(p.ziel.get(s))}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td class="l">Summe</td><td class="n">${z(p.sH)}</td>${erst ? `<td class="n">${eurM(p.S)}</td>` : ''}<td class="n">${eurM(p.S)}</td></tr></tfoot></table>`;
}
function speichern(spaeter) {
  store.set('depots', dp);
  if (dpInit) { sparZeigen(); reiterZahlen() }
  clearTimeout(timer);
  if (spaeter) timer = setTimeout(auswerten, 450); else auswerten();
}
function positionen(i) {
  const el = $(`.dp-depot[data-i="${i}"]`), d = dp.l[i], U = M.UNI();
  $$('.dp-modus button', el).forEach(b => b.classList.toggle('an', b.dataset.m === d.m));
  if (!i) for (const x of d.sp || []) if (U[x.s] && !d.pos.some(p => p.s === x.s)) d.pos.push({ s: x.s, b: 0 }); // Sparplan ohne Bestand
  const sp = new Map((i ? [] : d.sp || []).map(x => [x.s, x.b]));
  $('.dp-pos', el).innerHTML = d.pos.filter(x => U[x.s]).map(x => { const u = U[x.s]; return `<li data-s="${esc(x.s)}">
    <span class="nm">${esc(u.n)}<small>${esc(M.TYP[u.t])}${u.g && u.g !== M.TYP[u.t] ? ' · ' + esc(u.g) : ''}</small></span>
    <span class="ein"><input type="number" min="0" step="${d.m === 'pct' ? '0.5' : '100'}" value="${x.b}" inputmode="decimal" aria-label="${d.m === 'pct' ? 'Anteil' : 'Betrag'} ${esc(u.n)}"><i>${d.m === 'pct' ? '%' : '€'}</i></span>
    ${i ? '' : `<span class="ein sp"><input type="number" class="dp-sp-b" min="0" step="25" value="${sp.get(x.s) || ''}" placeholder="–" inputmode="decimal" aria-label="Sparrate ${esc(u.n)} in € im Monat"><i>€</i></span>`}
    <button type="button" data-weg="${esc(x.s)}" aria-label="${esc(u.n)} entfernen">${X_ICON}</button></li>` }).join('');
  summe(i); reiterZahlen();
}
function summe(i) {
  const el = $(`.dp-depot[data-i="${i}"]`), d = dp.l[i];
  const s = d.pos.reduce((a, x) => a + x.b, 0), n = d.pos.length;
  let t = !n ? 'Noch leer.' : d.m === 'pct'
    ? `${n} ${n === 1 ? 'Position' : 'Positionen'} · Summe ${nf1.format(s)} %${Math.abs(s - 100) > 0.5 ? ' <span class="hin">(wird auf 100 % umgerechnet)</span>' : ''}`
    : `${n} ${n === 1 ? 'Position' : 'Positionen'} · ${nf0.format(s)} €`;
  const spS = i ? 0 : (d.sp || []).reduce((a, x) => a + x.b, 0);
  if (spS) t += ` · Sparrate ${nf0.format(spS)} € im Monat`;
  $('.dp-summe', el).innerHTML = t;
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
  if (maxE > 0.25 || eff < 4) return ['eng', 'Eng gestreut', 0];
  if (breit >= 0.5 || eff >= 15) return ['breit', 'Breit gestreut', 2];
  return ['mittel', 'Mittel gestreut', 1];
}
// Warum der Vorschlag im Rückblick hinter dem Kundendepot liegt (weniger Aktien steht als eigener Punkt): welche gut gelaufenen Werte weniger Gewicht haben
function gruende(V, K, preise, kGes) {
  const U = M.UNI(), out = [];
  const g = s => preise[s] ? preise[s][preise[s].length - 1] / preise[s][0] - 1 : null;
  const wk = new Map(K.w.map(x => [x.s, x.w])), wv = new Map(V.w.map(x => [x.s, x.w]));
  [...wk.keys()].map(s => ({ s, d: wk.get(s) - (wv.get(s) || 0), r: g(s) }))
    .filter(x => x.r != null && x.d > 0.01 && x.r * 100 > kGes).sort((p, q) => q.d * q.r - p.d * p.r).slice(0, 2)
    .forEach(x => out.push(`${U[x.s].n} lief mit ${pc(x.r * 100)} besonders gut und ${wv.get(x.s) ? `hat im Vorschlag weniger Gewicht (${proz(wv.get(x.s) * 100)} statt ${proz(wk.get(x.s) * 100)})` : `ist im Vorschlag nicht enthalten (heute ${proz(wk.get(x.s) * 100)})`}`));
  return out;
}
// Kennzahlen eines Depots für den Vergleich
function merkmale(a) {
  const w = a.w, sum = k => w.filter(k).reduce((q, x) => q + x.w, 0) * 100;
  const einzel = [...w].filter(x => x.u.t === 'aktie').sort((p, q) => q.w - p.w)[0];
  const welt = w.filter(x => x.u.t !== 'aktie' && BREIT(x.u) && (x.u.g === 'Welt' || x.u.g === 'USA' || x.u.g === 'Dividende'));
  return {
    usa: a.vt.aktien ? a.vt.reg.USA || 0 : 0, de: a.vt.aktien ? a.vt.reg.Deutschland || 0 : 0, sl: a.vt.aktien ? a.vt.reg['Schwellenländer'] || 0 : 0,
    puffer: (a.vt.kl.Anleihen || 0) + (a.vt.kl.Geldmarkt || 0) + (a.vt.kl.Gold || 0),
    thema: sum(x => THEMA(x.u)), fonds: sum(x => x.u.t === 'fonds'), einzel, doppelt: welt.length >= 2 ? welt.slice(0, 2) : null, n: w.length
  };
}
// Vor- und Nachteile des Vorschlags gegenüber dem Kundendepot, nur aus Zahlen der beiden Depots
function vorNach(K, V, sK, sV, preise) {
  const gut = [], schlecht = [], add = (ja, t, x) => (ja ? gut : schlecht).push({ t, x });
  const U = M.UNI(), mK = merkmale(K), mV = merkmale(V);
  if (sK && sV) {
    const z = s => s.pa ?? s.ges, je = sV.pa != null ? ' pro Jahr' : ' im Zeitraum', d = z(sV) - z(sK);
    if (Math.abs(d) >= 0.3) {
      const gr = d < 0 ? gruende(V, K, preise, sK.ges) : [];
      add(d > 0, d > 0 ? 'Mehr Rendite im Rückblick' : 'Weniger Rendite im Rückblick', `${pc(z(sV))} statt ${pc(z(sK))}${je}.${gr.length ? ` Grund: ${gr.join('; ')}.` : ''}`);
    }
    const dv = sV.vol - sK.vol;
    if (Math.abs(dv) >= 1.5) add(dv < 0, dv < 0 ? 'Ruhigerer Verlauf' : 'Stärkere Schwankungen', `Schwankung ${nf1.format(sV.vol)} % statt ${nf1.format(sK.vol)} % pro Jahr.`);
    const dd = sV.dd - sK.dd;
    if (Math.abs(dd) >= 2) add(dd > 0, dd > 0 ? 'Kleinere Verluste in schlechten Phasen' : 'Größere Verluste in schlechten Phasen', `Größter Rückgang ${pc(sV.dd)} statt ${pc(sK.dd)}.`);
  }
  if (K.k.ter != null && V.k.ter != null) {
    const dk = K.k.ter - V.k.ter;
    if (Math.abs(dk) >= 0.005) add(dk > 0, dk > 0 ? 'Günstiger' : 'Teurer', `${dk > 0 ? 'Spart' : 'Kostet'} etwa ${euroJahr(Math.abs(dk), K.summe)}${dk > 0 ? '' : ' mehr'} an laufenden Kosten (${nf2.format(V.k.ter)} % statt ${nf2.format(K.k.ter)} %).`);
  }
  if (V.sg[2] !== K.sg[2]) add(V.sg[2] > K.sg[2], V.sg[2] > K.sg[2] ? 'Breiter gestreut' : 'Enger gestreut', `${V.sg[1]}, das Kundendepot ist ${K.sg[1].toLowerCase()}.`);
  const eK = mK.einzel?.w || 0, eV = mV.einzel?.w || 0;
  if (eK > 0.1 && eV <= eK - 0.05) add(true, 'Weniger abhängig von einer Firma', (() => { const v = V.w.find(x => x.s === mK.einzel.s)?.w || 0; return `${U[mK.einzel.s].n} macht heute ${proz(eK * 100)} aus, im Vorschlag ${v ? proz(v * 100) : 'ist sie nicht mehr enthalten'}.` })());
  else if (eV > 0.1 && eV >= eK + 0.05) add(false, 'Abhängiger von einer Firma', `${U[mV.einzel.s].n} macht im Vorschlag ${proz(eV * 100)} aus.`);
  if (K.vt.aktien && V.vt.aktien) {
    if (mK.usa > 75 && mV.usa <= mK.usa - 8) add(true, 'Weniger abhängig von den USA', `${proz(mV.usa)} statt ${proz(mK.usa)} des Aktienanteils in US-Firmen.`);
    else if (mV.usa > 75 && mV.usa >= mK.usa + 8) add(false, 'Stärker von den USA abhängig', `${proz(mV.usa)} statt ${proz(mK.usa)} des Aktienanteils in US-Firmen.`);
    if (mK.de > 30 && mV.de <= mK.de - 10) add(true, 'Weniger Heimatfokus', `${proz(mV.de)} statt ${proz(mK.de)} des Aktienanteils in Deutschland, das selbst nur rund 2 % des Weltmarkts ausmacht.`);
    else if (mV.de > 30 && mV.de >= mK.de + 10) add(false, 'Stärkerer Heimatfokus', `${proz(mV.de)} statt ${proz(mK.de)} des Aktienanteils in Deutschland.`);
    if (mK.sl < 1 && mV.sl >= 3) add(true, 'Schwellenländer dabei', `${proz(mV.sl)} des Aktienanteils in Ländern wie China, Indien oder Taiwan.`);
    else if (mK.sl >= 3 && mV.sl < 1) add(false, 'Ohne Schwellenländer', `Das Kundendepot hat ${proz(mK.sl)} des Aktienanteils in Ländern wie China, Indien oder Taiwan.`);
  }
  const dp_ = mV.puffer - mK.puffer, da = V.vt.aktien - K.vt.aktien;
  if (dp_ >= 5) add(true, 'Mehr Puffer', `${proz(mV.puffer)} statt ${proz(mK.puffer)} in Anleihen, Geldmarkt oder Gold; das dämpft Rückgänge.`);
  else if (dp_ <= -5) add(false, 'Weniger Puffer', `${proz(mV.puffer)} statt ${proz(mK.puffer)} in Anleihen, Geldmarkt oder Gold.`);
  if (da <= -5) add(false, 'Weniger Aktien', `Aktienanteil ${proz(V.vt.aktien)} statt ${proz(K.vt.aktien)}: in starken Börsenjahren weniger Zuwachs.`);
  else if (da >= 5) add(true, 'Mehr Aktien', `Aktienanteil ${proz(V.vt.aktien)} statt ${proz(K.vt.aktien)}: langfristig meist mehr Zuwachs, dafür mehr Schwankung.`);
  if (mV.thema - mK.thema >= 5) add(false, 'Mehr schwankungsreiche Themen', `${proz(mV.thema)} statt ${proz(mK.thema)} in Themen-ETFs, Technologie-Fonds oder Krypto.`);
  else if (mK.thema - mV.thema >= 5) add(true, 'Weniger Themen-Wetten', `${proz(mV.thema)} statt ${proz(mK.thema)} in Themen-ETFs, Technologie-Fonds oder Krypto.`);
  if (mK.fonds - mV.fonds >= 10) add(true, 'ETFs statt aktiver Fonds', mV.fonds < 0.5 ? `Statt ${proz(mK.fonds)} in aktiven Fonds nur noch ETFs: einfacher nachvollziehbar, meist günstiger.` : `Nur noch ${proz(mV.fonds)} statt ${proz(mK.fonds)} in aktiven Fonds: einfacher nachvollziehbar, meist günstiger.`);
  if (mK.doppelt && !mV.doppelt) add(true, 'Keine Doppelungen', `Im Kundendepot enthalten ${mK.doppelt.map(x => x.u.n).join(' und ')} großenteils dieselben Firmen.`);
  else if (mV.doppelt && !mK.doppelt) add(false, 'Doppelungen', `${mV.doppelt.map(x => x.u.n).join(' und ')} enthalten großenteils dieselben Firmen.`);
  if (mV.n <= mK.n - 3 && V.sg[2] >= K.sg[2]) add(true, 'Übersichtlicher', `${mV.n} statt ${mK.n} Positionen, bei mindestens gleicher Streuung.`);
  else if (mV.n >= mK.n + 4) add(false, 'Mehr Positionen', `${mV.n} statt ${mK.n} Positionen zu verwalten.`);
  const wk = new Map(K.w.map(x => [x.s, x.w])), wv = new Map(V.w.map(x => [x.s, x.w]));
  const umbau = [...new Set([...wk.keys(), ...wv.keys()])].reduce((a, s) => a + Math.abs((wk.get(s) || 0) - (wv.get(s) || 0)), 0) / 2;
  if (umbau >= 0.1) add(false, 'Umbau nötig', `Rund ${proz(umbau * 100)} des Depots würden umgeschichtet. Verkäufe mit Gewinn können Steuern kosten; alternativ über die Sparrate umstellen (Reiter „Vorschlag“).`);
  return { gut, schlecht };
}
function vnListe(l, gut) {
  if (!l.length) return `<p class="dp-vn-leer">${gut ? 'In diesen Punkten keine Vorteile.' : 'In diesen Punkten keine Nachteile.'}</p>`;
  return `<ul>${l.map(p => `<li>${gut ? PLUS : MINUS}<span><b>${esc(p.t)}</b> ${esc(p.x)}</span></li>`).join('')}</ul>`;
}
function vergleichsBalken(V, titel, schluessel, wert) {
  const zeilen = schluessel.filter(k => V.some(a => (wert(a)[k] || 0) >= 0.5));
  if (!zeilen.length) return '';
  return `<section class="dp-auft-block"><h3>${titel}</h3><ul class="dp-vbalken">${zeilen.map(k => `<li><span class="k">${esc(k)}</span>${V.map(a => { const x = wert(a)[k] || 0; return `<span class="b" title="${esc(a.d.name)}"><i style="width:${Math.min(100, x).toFixed(1)}%;background:${FARB[a.i]}"></i><em>${proz(x)}</em></span>` }).join('')}</li>`).join('')}</ul></section>`;
}
async function auswerten() {
  $$('#dp-zr button').forEach(b => b.classList.toggle('an', +b.dataset.j === dp.j));
  reiterZahlen();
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
    : `Start bei 100, gerechnet ab ${M.datumDE(start)} (${jahre >= 1 ? nf1.format(jahre).replace(',0', '') + ' Jahre' : Math.round(jahre * 12) + ' Monate'})${verkuerzt ? `, weil ${esc(U[grund].n)} erst seitdem Kurse hat` : ''}.${ohne.length ? ` Ohne Kursverlauf und darum nicht eingerechnet: ${ohne.map(s => esc(U[s].n)).join(', ')}.` : ''}`;
  const V = aktiv.map(a => ({ ...a, vt: verteilung(a.w), sg: streuung(a.w), k: kostenVon(a.w.map(x => [x.s, x.w])), summe: a.d.m === 'pct' ? 0 : a.d.pos.reduce((q, x) => q + x.b, 0) }));
  $('#dp-legende').innerHTML = V.map(a => { const st = stats[a.i]; return `<span><i class="farbe" style="background:${FARB[a.i]}"></i>${esc(a.d.name)}${st ? ` <b class="${kl(st.ges)}">${pc(st.ges)}</b>` : ''}</span>` }).join('');
  // Vor- und Nachteile
  const K = V.find(a => a.i === 0), P = V.find(a => a.i === 1), vn = $('#dp-vn');
  if (K && P) {
    const { gut, schlecht } = vorNach(K, P, stats[0], stats[1], preise);
    vn.innerHTML = `<h2>Was der Vorschlag ändert</h2>
      <div class="dp-vn-spalten"><section class="dp-vn-sp gut"><h3>Vorteile</h3>${vnListe(gut, true)}</section>
      <section class="dp-vn-sp schlecht"><h3>Nachteile</h3>${vnListe(schlecht, false)}</section></div>
      <p class="dp-vn-fuss">Rendite, Schwankung und Rückgang sind ein Rückblick über den gewählten Zeitraum und keine Zusage für die Zukunft.</p>`;
  } else vn.innerHTML = `<p class="dp-vn-hinweis">${K ? 'Trage im Reiter „Vorschlag“ deine Empfehlung ein. Dann stehen hier die Vor- und Nachteile gegenüber dem Kundendepot.' : 'Trage im Reiter „Kundendepot“ das heutige Depot ein. Dann stehen hier die Vor- und Nachteile deines Vorschlags.'}</p>`;
  // Kennzahlen, das bessere Ergebnis hervorgehoben
  const beide = K && P && stats[0] && stats[1];
  const zeile = (titel, f, besser, fmt, cls) => {
    const x = V.map(a => f(a)), ok = x.filter(v => v != null);
    const top = beide && besser && ok.length === 2 && Math.abs(ok[0] - ok[1]) > 1e-9 ? (besser === 'hoch' ? Math.max(...ok) : Math.min(...ok)) : null;
    return `<tr><td class="l">${titel}</td>${x.map(v => `<td class="n${cls ? ' ' + cls(v) : ''}${top != null && v === top ? ' besser' : ''}">${v == null ? '–' : fmt(v)}</td>`).join('')}</tr>`;
  };
  $('#dp-tab').innerHTML = `<thead><tr><th class="l"></th>${V.map(a => `<th><span class="farbe" style="background:${FARB[a.i]}"></span>${esc(a.d.name)}</th>`).join('')}</tr></thead><tbody>
    ${zeile('Entwicklung gesamt', a => stats[a.i]?.ges ?? null, 'hoch', pc, v => v == null ? '' : kl(v))}
    ${zeile('pro Jahr', a => stats[a.i]?.pa ?? null, 'hoch', pc, v => v == null ? '' : kl(v))}
    ${zeile('Schwankung pro Jahr', a => stats[a.i]?.vol ?? null, 'tief', v => nf1.format(v) + ' %')}
    ${zeile('Größter Rückgang', a => stats[a.i]?.dd ?? null, 'hoch', pc, () => 'down')}
    ${zeile('Laufende Kosten pro Jahr', a => a.k.ter, 'tief', v => nf2.format(v) + ' %')}
    ${zeile('Aktienanteil', a => a.vt.aktien, null, proz)}
    ${zeile('Positionen', a => a.w.length, null, v => nf0.format(v))}
    <tr><td class="l">Streuung</td>${V.map(a => `<td class="n"><span class="dp-marke ${a.sg[0]}">${a.sg[1].replace(' gestreut', '')}</span></td>`).join('')}</tr></tbody>`;
  $('#dp-auft').innerHTML = vergleichsBalken(V, 'Anlageklassen', ['Aktien', 'Mischfonds', 'Anleihen', 'Geldmarkt', 'Gold', 'Krypto'], a => a.vt.kl)
    + vergleichsBalken(V.filter(a => a.vt.aktien > 0), 'Aktienanteil nach Region <small>(ETFs geschätzt)</small>', ['USA', 'Deutschland', 'Europa', 'Schwellenländer', 'Asien-Pazifik', 'Sonstige'], a => a.vt.reg);
}

Object.assign(M, { depots, _sparPlan: sparPlan, _vorNach: vorNach });
if (location.hash === '#depots') M.bereit?.then(depots);
}
