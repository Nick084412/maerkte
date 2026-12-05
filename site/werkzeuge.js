{
/* Marktwetter, Temperaturkarte, Vergleich, Sparplan-Rechner, Termine.
   Nutzt Hilfen und Daten aus app.js (window.MK) und Kennzahlen aus screener.js. */
const M = window.MK;
const { $, $$, esc, nf, pc, kl, preis, W } = M;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('maerkte:' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('maerkte:' + k, JSON.stringify(v)) } catch { } }
};
const X_ICON = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>';
const kurz = n => n.replace(/\s*\((thes|aussch)\.\)/, ' ($1.)').replace(/, Inc\.| Inc\.| Corporation| plc| SE$| AG$/g, '');

/* ---------- Wetterlage ---------- */
const FAKTOR = { d: 1, w: 2.2, m: 4, y: 9, j: 9 };
const ZR_WORT = { d: 'heute', w: 'diese Woche', m: 'im letzten Monat', y: 'seit 1. Januar', j: 'im letzten Jahr' };
const WOLKE = 'M30 64h42a14 14 0 0 0 1.5-27.9A20 20 0 0 0 35.4 31 16.5 16.5 0 0 0 30 64z';
const STR = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
const strahlen = (cx, cy, r1, r2, n) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2; return `<line x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cy + Math.sin(a) * r1).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy + Math.sin(a) * r2).toFixed(1)}"/>` }).join('');
const SYMBOL = {
  sonnig: `<svg viewBox="0 0 100 80" aria-hidden="true"><g stroke="var(--sonne)" stroke-width="2.2" ${STR}><circle cx="50" cy="40" r="15"/><g class="sonne-strahl" style="transform-origin:50px 40px">${strahlen(50, 40, 22, 30, 12)}</g></g></svg>`,
  heiter: `<svg viewBox="0 0 100 80" aria-hidden="true"><g stroke="var(--sonne)" stroke-width="2.2" ${STR}><circle cx="38" cy="30" r="12"/><g class="sonne-strahl" style="transform-origin:38px 30px">${strahlen(38, 30, 18, 24, 10)}</g></g><path class="wolke-zieh" d="${WOLKE}" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round" transform="translate(10 6) scale(.86)"/></svg>`,
  wechselhaft: `<svg viewBox="0 0 100 80" aria-hidden="true"><g stroke="var(--sonne)" stroke-width="2.2" ${STR}><circle cx="34" cy="26" r="11"/>${strahlen(34, 26, 16, 21, 8)}</g><path class="wolke-zieh" d="${WOLKE}" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
  regen: `<svg viewBox="0 0 100 80" aria-hidden="true"><path d="${WOLKE}" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round" transform="translate(0 -6)"/><g class="regen" stroke="var(--down)" stroke-width="2.2" stroke-linecap="round"><line x1="38" y1="66" x2="35" y2="74"/><line x1="54" y1="66" x2="51" y2="74"/><line x1="70" y1="66" x2="67" y2="74"/></g></svg>`,
  gewitter: `<svg viewBox="0 0 100 80" aria-hidden="true"><path d="${WOLKE}" fill="none" stroke="var(--ink2)" stroke-width="2.2" stroke-linejoin="round" transform="translate(0 -8)"/><path d="M55 50l-9 14h8l-4 12 13-17h-8l5-9z" fill="none" stroke="var(--sonne)" stroke-width="2.2" stroke-linejoin="round"/></svg>`
};
function lageBestimmen(avg, breite, zr) {
  const f = FAKTOR[zr] || 1;
  if (avg >= f && breite >= 65) return ['sonnig', 'Sonnig'];
  if (avg >= 0.3 * f) return ['heiter', 'Heiter'];
  if (avg > -0.3 * f) return ['wechselhaft', 'Wechselhaft'];
  if (avg > -f || breite > 30) return ['regen', 'Regnerisch'];
  return ['gewitter', 'Gewitter'];
}
const LAENDER_EU = ['Frankreich', 'Niederlande', 'Irland', 'Italien', 'Spanien', 'Luxemburg', 'Belgien', 'Finnland', 'Österreich', 'Dänemark', 'Schweden', 'Norwegen', 'Portugal', 'Jersey'];
const landGruppe = la => !la ? null : ['Deutschland', 'USA', 'Frankreich', 'Niederlande', 'Großbritannien', 'Schweiz'].includes(la) ? la : LAENDER_EU.includes(la) ? 'Übriges Europa' : 'Übrige Welt';
let hmArt = store.get('hmArt', 'se'), hmWahl = null, hmZr = 'd', hmZu = false;

function aktienMit(zr) {
  const STB = M.STB();
  return M.LISTE().filter(u => u.t === 'aktie' && W(u.s)?.[zr] != null && (zr !== 'd' || M.frisch(u.s)))
    .map(u => ({ u, v: W(u.s)[zr], se: STB[u.s]?.se, la: landGruppe(STB[u.s]?.la) }));
}
function wetter(zr) {
  hmZr = zr;
  const a = aktienMit(zr);
  if (!a.length) return;
  const avg = a.reduce((x, y) => x + y.v, 0) / a.length, breite = a.filter(x => x.v > 0).length / a.length * 100;
  const [sym, wort] = lageBestimmen(avg, breite, zr);
  const gruppen = gruppieren(a, 'se').sort((x, y) => y.avg - x.avg);
  const warm = gruppen[0], kalt = gruppen[gruppen.length - 1];
  $('#lage-symbol').innerHTML = SYMBOL[sym];
  const satz = sym === 'wechselhaft' ? `Gewinner und Verlierer halten sich ${ZR_WORT[zr]} fast die Waage`
    : `${nf(breite, 0)} % der Aktien ${breite >= 50 ? 'steigen' : 'steigen, die übrigen fallen'} ${ZR_WORT[zr]}`;
  $('#lage-titel').textContent = wort;
  $('#lage-satz').textContent = satz + '.';
  $('#lage-zahlen').innerHTML = `<div><dt>im Plus</dt><dd>${nf(breite, 0)} %</dd></div>
    <div><dt>im Schnitt</dt><dd class="${kl(avg)}">${pc(avg)}</dd></div>
    <div><dt>${warm.avg >= 0 ? 'wärmste' : 'am wenigsten kalt'}: ${esc(warm.name)}</dt><dd class="${kl(warm.avg)}">${pc(warm.avg)}</dd></div>`;
  document.title = `${wort} · Märkte`;
  karteZeichnen(a);
  if (kalt) $('#hm').dataset.kalt = kalt.name;
}
function gruppieren(a, art) {
  const g = {};
  for (const x of a) { const k = x[art]; if (!k) continue; (g[k] ||= []).push(x) }
  return Object.entries(g).map(([name, l]) => ({ name, l, n: l.length, avg: l.reduce((s, x) => s + x.v, 0) / l.length }));
}
/* Farbe auf der Temperaturskala */
const STUFEN = ['--t-3', '--t-2', '--t-1', '--t0', '--t1', '--t2', '--t3'];
let FARBEN;
function farbe(v, zr) {
  FARBEN ||= STUFEN.map(k => getComputedStyle(document.documentElement).getPropertyValue(k).trim());
  const t0 = Math.max(-1, Math.min(1, v / (1.6 * (FAKTOR[zr] || 1)))), t = Math.sign(t0) * Math.abs(t0) ** 0.55;
  const p = (t + 1) / 2 * 6, i = Math.min(5, Math.floor(p)), f = p - i;
  const h = c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16));
  const a = h(FARBEN[i]), b = h(FARBEN[i + 1]);
  const m = a.map((x, j) => Math.round(x + (b[j] - x) * f));
  const L = m.map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }).reduce((s, x, j) => s + x * [0.2126, 0.7152, 0.0722][j], 0);
  return { bg: `rgb(${m})`, hell: 1.05 / (L + 0.05) >= (L + 0.05) / 0.056 };
}
/* Squarified Treemap: Flächen nach Anzahl der Aktien */
function treemap(items, x, y, w, h) {
  const out = [], total = items.reduce((s, i) => s + i.n, 0), scale = w * h / total;
  let rest = items.map(i => ({ ...i, a: i.n * scale }));
  while (rest.length) {
    const kurz = Math.min(w, h); let reihe = [rest[0]], i = 1;
    const schlecht = r => { const s = r.reduce((q, z) => q + z.a, 0), mx = Math.max(...r.map(z => z.a)), mn = Math.min(...r.map(z => z.a)); return Math.max(kurz * kurz * mx / (s * s), s * s / (kurz * kurz * mn)) };
    while (i < rest.length && schlecht([...reihe, rest[i]]) <= schlecht(reihe)) reihe.push(rest[i++]);
    const s = reihe.reduce((q, z) => q + z.a, 0), dicke = s / kurz;
    let pos = 0;
    for (const z of reihe) {
      const len = z.a / dicke;
      out.push(w >= h ? { ...z, x, y: y + pos, w: dicke, h: len } : { ...z, x: x + pos, y, w: len, h: dicke });
      pos += len;
    }
    if (w >= h) { x += dicke; w -= dicke } else { y += dicke; h -= dicke }
    rest = rest.slice(i);
  }
  return out;
}
const KURZNAME = { 'Kommunikation & Medien': 'Medien', 'Konsum (Grundbedarf)': 'Grundbedarf', 'Konsum (zyklisch)': 'Konsum', 'Rohstoffe & Chemie': 'Rohstoffe', 'Übriges Europa': 'Europa', 'Großbritannien': 'GB' };
let hmRO;
function karteZeichnen(a) {
  const box = $('#hm'); if (!box) return;
  const gruppen = gruppieren(a, hmArt).sort((x, y) => y.n - x.n);
  $$('#hm-art button').forEach(b => b.classList.toggle('an', b.dataset.a === hmArt));
  const draw = () => {
    const W0 = box.clientWidth, H0 = box.clientHeight; if (!W0) return;
    const r = treemap(gruppen, 0, 0, W0, H0);
    box.innerHTML = r.map(z => {
      const c = farbe(z.avg, hmZr), gr = z.w * z.h, cls = ((gr < 6500 || z.w < 64) ? ' mini' : gr < 22000 ? ' klein' : '') + (z.w < 230 ? ' ohne-z' : '') + (z.w < 120 ? ' schmal' : '') + (z.w < 90 ? ' eng' : '');
      return `<button class="hm-k${c.hell ? ' hell' : ''}${cls}${hmWahl === z.name ? ' an' : ''}" role="listitem" data-g="${esc(z.name)}"
        style="left:${z.x}px;top:${z.y}px;width:${z.w}px;height:${z.h}px;background:${c.bg}"
        aria-label="${esc(z.name)}: ${pc(z.avg)} im Schnitt, ${z.n} Aktien" title="${esc(z.name)}"><span class="t">${esc(z.w < 190 ? (KURZNAME[z.name] || z.name) : z.name)}</span><span><span class="w">${pc(z.avg)}</span><span class="z"> · ${z.n} Aktien</span></span></button>`;
    }).join('') + isobaren(W0, H0, r);
    // zu kleine Felder zusätzlich als beschriftete Liste unter der Karte
    const klein = r.filter(z => z.w * z.h < 6500 || z.w < 64);
    $('#hm-rest').innerHTML = klein.map(z => { const c = farbe(z.avg, hmZr); return `<li><button type="button" class="${c.hell ? 'hell' : ''}${hmWahl === z.name ? ' an' : ''}" data-hm="${esc(z.name)}" style="background:${c.bg}">${esc(z.name)} ${pc(z.avg)}</button></li>` }).join('');
  };
  hmRO?.disconnect(); hmRO = new ResizeObserver(draw); hmRO.observe(box);
  // Am großen Bildschirm ist die wärmste Gruppe gleich aufgeklappt
  if (!hmWahl && !hmZu && innerWidth > 1060) hmWahl = [...gruppen].sort((x, y) => y.avg - x.avg)[0]?.name || null;
  if (hmWahl) gruppeZeigen(hmWahl, gruppen); else $('#hm-detail').hidden = true;
}
/* Isobaren: Ringe um Hoch (wärmste Gruppe) und Tief (kälteste), je Tag gleich */
function isobaren(w, h, felder) {
  let seed = [...M.heuteISO()].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const ring = (cx, cy, r) => {
    const n = 7, p = [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2, q = r * (0.86 + rnd() * 0.28); return [cx + Math.cos(a) * q * 1.25, cy + Math.sin(a) * q] });
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  };
  const gross = (felder || []).filter(z => z.w >= 120 && z.h >= 90);
  const zentren = [];
  if (gross.length > 1) {
    const s = [...gross].sort((x, y) => y.avg - x.avg);
    zentren.push(['H', s[0]], ['T', s[s.length - 1]]);
  }
  let out = '';
  for (const [buchst, z] of zentren) {
    const c = farbe(z.avg, hmZr), col = c.hell ? '#f2efe8' : '#07111f';
    const cx = z.x + z.w - 34, cy = z.y + 32;
    out += `<g stroke="${col}" stroke-opacity=".42" fill="none" stroke-width="1">${[15, 30, 50].map(r => `<path d="${ring(cx, cy, r)}"/>`).join('')}</g>
      <text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="${col}" class="hm-druck">${buchst}</text>`;
  }
  const linien = [0.3, 0.68].map(f => {
    const y0 = h * f, amp = h * 0.06;
    const p = [...Array(5)].map((_, i) => [w * i / 4, y0 + (rnd() - 0.5) * 2 * amp]);
    let d = `M${-10},${p[0][1]}`;
    for (let i = 1; i < p.length; i++) { const [x0, ya] = p[i - 1], [x1, yb] = p[i], mx = (x0 + x1) / 2; d += ` C${mx},${ya} ${mx},${yb} ${x1 + (i === 4 ? 10 : 0)},${yb}` }
    return `<path d="${d}" fill="none" stroke="#f2efe8" stroke-opacity=".22" stroke-width="1"/>`;
  });
  return `<svg class="hm-iso" viewBox="0 0 ${w} ${h}" aria-hidden="true">${linien.join('')}${out}</svg>`;
}
function gruppeZeigen(name, gruppen) {
  const g = (gruppen || gruppieren(aktienMit(hmZr), hmArt)).find(x => x.name === name);
  const d = $('#hm-detail');
  if (!g) { d.hidden = true; hmWahl = null; return }
  const l = [...g.l].sort((x, y) => y.v - x.v), auf = l.slice(0, 5), ab = l.slice(-5).reverse().filter(x => !auf.includes(x));
  const li = x => `<li data-s="${esc(x.u.s)}" tabindex="0"><span class="nm">${esc(x.u.n)}</span><b class="${kl(x.v)}">${pc(x.v)}</b></li>`;
  d.innerHTML = `<h3><span>${esc(name)} <span class="${kl(g.avg)}">${pc(g.avg)}</span></span><button type="button" data-hm-zu>Schließen</button></h3>
    <p class="stand">${g.n} Aktien, davon ${g.l.filter(x => x.v > 0).length} im Plus. Im Schnitt ${pc(g.avg)} ${ZR_WORT[hmZr]}.</p>
    <div class="spalten"><div><h4>Am wärmsten</h4><ul>${auf.map(li).join('')}</ul></div>${ab.length ? `<div><h4>Am kältesten</h4><ul>${ab.map(li).join('')}</ul></div>` : ''}</div>`;
  d.hidden = false;
}
document.addEventListener('click', e => {
  const k = e.target.closest('.hm-k,[data-hm]');
  if (k) { const g = k.dataset.g || k.dataset.hm; hmWahl = hmWahl === g ? null : g; hmZu = !hmWahl; $$('.hm-k').forEach(b => b.classList.toggle('an', b.dataset.g === hmWahl)); $$('[data-hm]').forEach(b => b.classList.toggle('an', b.dataset.hm === hmWahl)); if (hmWahl) gruppeZeigen(hmWahl); else $('#hm-detail').hidden = true; return }
  if (e.target.closest('[data-hm-zu]')) { hmWahl = null; hmZu = true; $('#hm-detail').hidden = true; $$('.hm-k').forEach(b => b.classList.remove('an')); return }
  const li = e.target.closest('.hm-detail li[data-s]'); if (li) return M.detail(li.dataset.s);
  const ab = e.target.closest('#hm-art button');
  if (ab) { hmArt = ab.dataset.a; hmWahl = null; hmZu = false; store.set('hmArt', hmArt); wetter(hmZr) }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.hm-detail li[data-s]')) M.detail(e.target.dataset.s) });

/* ---------- Vorschlagsliste für Eingabefelder ---------- */
function vorschlag(inp, ul, wahl, filter = () => true) {
  let akt = 0;
  const treffer = () => {
    const q = inp.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const r = q.length ? M.LISTE().filter(u => filter(u) && q.every(t => (u.n + ' ' + u.s + ' ' + u.g).toLowerCase().includes(t))).slice(0, 8) : [];
    akt = 0;
    ul.innerHTML = r.map((u, i) => `<li data-s="${esc(u.s)}" class="${i ? '' : 'an'}"><span><span class="nm">${esc(u.n)}</span><span class="sub">${esc(M.TYP[u.t])} · ${esc(u.g)}</span></span></li>`).join('');
  };
  inp.addEventListener('input', treffer);
  inp.addEventListener('keydown', e => {
    const li = $$('li', ul); if (!li.length) return;
    if (e.key === 'Enter') { e.preventDefault(); nimm(li[akt].dataset.s) }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); akt = (akt + (e.key === 'ArrowDown' ? 1 : -1) + li.length) % li.length; li.forEach((x, i) => x.classList.toggle('an', i === akt)) }
    if (e.key === 'Escape') ul.innerHTML = '';
  });
  ul.addEventListener('click', e => { const li = e.target.closest('li'); if (li) nimm(li.dataset.s) });
  inp.addEventListener('blur', () => setTimeout(() => ul.innerHTML = '', 200));
  const nimm = s => { ul.innerHTML = ''; inp.value = ''; wahl(s) };
}

/* ---------- Kursreihen ---------- */
async function reihe(s, jahre) {
  let v;
  if (jahre <= 1) {
    await M.verlaufLaden(); const V = M.VERL();
    v = V?.v[s] ? V.v[s].map((x, i) => [V.tage[i], x]).filter(x => x[1] != null) : [];
  } else {
    const h = await M.histLaden(s); v = h ? h.t.map((t, i) => [t, h.v[i]]) : [];
    if (!v.length) { await M.verlaufLaden(); const V = M.VERL(); v = V?.v[s] ? V.v[s].map((x, i) => [V.tage[i], x]).filter(x => x[1] != null) : [] }
  }
  const w = W(s); if (w?.p && v.length && w.dt > v[v.length - 1][0]) v.push([w.dt, w.p]);
  if (jahre < 99) { const ab = new Date(); ab.setFullYear(ab.getFullYear() - jahre); const g = ab.toISOString().slice(0, 10); v = v.filter(x => x[0] >= g) }
  return v;
}
const tagMs = iso => Date.parse(iso + 'T12:00:00Z');
const FARB = ['#f2efe8', '#7fb3e6', '#c9a7ff', '#5fc4a8'];

/* ---------- Vergleich ---------- */
let vg = store.get('vergleich', { l: ['EUNL.DE', 'SXR8.DE'], j: 3 }), vgInit = false, vgRO;
function vergleich() {
  if (!vgInit) {
    vgInit = true;
    vorschlag($('#vg-q'), $('#vg-sl'), s => { if (!vg.l.includes(s)) { vg.l = [...vg.l, s].slice(-4); vgSpeichern() } });
    $('#vg-zr').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { vg.j = +b.dataset.j; vgSpeichern() } });
    $('#vg-chips').addEventListener('click', e => { const b = e.target.closest('[data-weg]'); if (b) { vg.l = vg.l.filter(x => x !== b.dataset.weg); vgSpeichern() } });
  }
  const v = M.vorwahl?.vergleich; if (v) { M.vorwahl = null; if (!vg.l.includes(v)) vg.l = [v, ...vg.l].slice(0, 4); store.set('vergleich', vg) }
  vgZeichnen();
}
function vgSpeichern() { store.set('vergleich', vg); vgZeichnen() }
async function vgZeichnen() {
  const U = M.UNI(); vg.l = vg.l.filter(s => U[s]);
  $('#vg-chips').innerHTML = vg.l.map((s, i) => `<li><i style="background:${FARB[i]}"></i>${esc(kurz(U[s].n))}<button type="button" data-weg="${esc(s)}" aria-label="${esc(U[s].n)} entfernen">${X_ICON}</button></li>`).join('');
  $('#vg-q').placeholder = vg.l.length >= 4 ? 'Höchstens vier Werte. Entferne einen, um zu tauschen.' : 'Wert hinzufügen, z. B. „SAP“ oder „MSCI World“';
  $('#vg-q').disabled = vg.l.length >= 4;
  $$('#vg-zr button').forEach(b => b.classList.toggle('an', +b.dataset.j === vg.j));
  const svg = $('#vg-fig');
  if (!vg.l.length) { svg.innerHTML = ''; $('#vg-tab').innerHTML = ''; return }
  const reihen = await Promise.all(vg.l.map(s => reihe(s, vg.j)));
  // gemeinsamer Start: der späteste erste Tag aller Reihen
  const start = reihen.filter(r => r.length).map(r => r[0][0]).sort().pop();
  const norm = reihen.map(r => { const v = r.filter(x => x[0] >= start); const b = v[0]?.[1]; return b ? v.map(x => [tagMs(x[0]), x[1] / b * 100, x[0]]) : [] });
  $('#vg-tab').innerHTML = `<thead><tr><th class="l">Wert</th><th>Entwicklung</th><th>pro Jahr</th><th class="opt">Schwankung</th><th>Größter Rückgang</th><th class="opt">Kurs</th></tr></thead><tbody>${vg.l.map((s, i) => {
    const r = norm[i]; if (r.length < 2) return `<tr><td class="l"><span class="farbe" style="background:${FARB[i]}"></span>${esc(U[s].n)}</td><td colspan="5">Kein Verlauf verfügbar</td></tr>`;
    const st = statistik(r);
    return `<tr class="z" data-s="${esc(s)}"><td class="l"><span class="farbe" style="background:${FARB[i]}"></span>${esc(U[s].n)}</td><td class="n ${kl(st.ges)}">${pc(st.ges)}</td><td class="n ${kl(st.pa)}">${st.pa == null ? '–' : pc(st.pa)}</td><td class="n opt">${nf(st.vol, 1)} %</td><td class="n down">${pc(st.dd)}</td><td class="n opt">${preis(W(s)?.p, W(s)?.c)}</td></tr>`;
  }).join('')}</tbody>`;
  const draw = () => linien(svg, norm, start);
  vgRO?.disconnect(); vgRO = new ResizeObserver(draw); vgRO.observe(svg);
}
function statistik(r) {
  const ges = (r[r.length - 1][1] / r[0][1] - 1) * 100, jahre = (r[r.length - 1][0] - r[0][0]) / 3.156e10;
  const pa = jahre >= 0.9 ? (Math.pow(r[r.length - 1][1] / r[0][1], 1 / jahre) - 1) * 100 : null;
  const ret = [], gaps = [];
  for (let i = 1; i < r.length; i++) { ret.push(Math.log(r[i][1] / r[i - 1][1])); gaps.push((r[i][0] - r[i - 1][0]) / 864e5) }
  const m = ret.reduce((a, b) => a + b, 0) / ret.length, sd = Math.sqrt(ret.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, ret.length - 1));
  const gap = gaps.reduce((a, b) => a + b, 0) / gaps.length, vol = sd * Math.sqrt(365 / gap) * 100;
  let hoch = -Infinity, dd = 0; for (const x of r) { hoch = Math.max(hoch, x[1]); dd = Math.min(dd, (x[1] / hoch - 1) * 100) }
  return { ges, pa, vol, dd };
}
function linien(svg, norm, start) {
  const Wd = svg.clientWidth, H = svg.clientHeight, L = 14, R = Wd - 56, T = 18, B = H - 30;
  const alle = norm.flat(); if (!alle.length) return;
  const t0 = Math.min(...alle.map(x => x[0])), t1 = Math.max(...alle.map(x => x[0]));
  let mn = Math.min(...alle.map(x => x[1])), mx = Math.max(...alle.map(x => x[1])); const pad = (mx - mn) * 0.06 || 5; mn -= pad; mx += pad;
  const X = t => L + (t - t0) / ((t1 - t0) || 1) * (R - L), Y = y => B - (y - mn) / (mx - mn) * (B - T);
  const schritt = [10, 20, 25, 50, 100, 200, 500, 1000].find(s => (mx - mn) / s <= 6) || 2000;
  let ticks = ''; for (let y = Math.ceil(mn / schritt) * schritt; y <= mx; y += schritt) ticks += `<line x1="${L}" x2="${R}" y1="${Y(y)}" y2="${Y(y)}" stroke="${y === 100 ? 'var(--line2)' : 'var(--line)'}" ${y === 100 ? '' : 'stroke-dasharray="2 4"'}/><text x="${R + 8}" y="${Y(y) + 4}" fill="var(--ink3)" font-size="12">${nf(y, 0)}</text>`;
  const j0 = new Date(t0).getFullYear(), j1 = new Date(t1).getFullYear(), jSchritt = Math.max(1, Math.ceil((j1 - j0) / (Wd < 500 ? 3 : 7)));
  let jahre = '';
  if (j1 - j0 >= 2) for (let j = j0 + 1; j <= j1; j += jSchritt) { const x = X(Date.UTC(j, 0, 1)); jahre += `<text x="${x}" y="${H - 8}" fill="var(--ink3)" font-size="12" text-anchor="middle">${j}</text>` }
  else jahre = [t0, (t0 + t1) / 2, t1].map((t, i) => `<text x="${X(t)}" y="${H - 8}" fill="var(--ink3)" font-size="12" text-anchor="${['start', 'middle', 'end'][i]}">${M.datumDE(new Date(t).toISOString())}</text>`).join('');
  const pfade = norm.map((r, i) => r.length > 1 ? `<polyline points="${r.map(x => `${X(x[0]).toFixed(1)},${Y(x[1]).toFixed(1)}`).join(' ')}" fill="none" stroke="${FARB[i]}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>` : '').join('');
  const enden = norm.map((r, i) => r.length > 1 ? `<circle cx="${X(r[r.length - 1][0]).toFixed(1)}" cy="${Y(r[r.length - 1][1]).toFixed(1)}" r="4" fill="${FARB[i]}" stroke="var(--bg2)" stroke-width="2"/>` : '').join('');
  svg.innerHTML = `${ticks}${jahre}${pfade}${enden}<line id="vg-hl" y1="${T}" y2="${B}" stroke="var(--ink3)" stroke-dasharray="3 3" visibility="hidden"/><g id="vg-tip" visibility="hidden"></g>`;
  svg.onpointermove = ev => {
    const b = svg.getBoundingClientRect(), t = t0 + (ev.clientX - b.left - L) / (R - L) * (t1 - t0);
    const hl = $('#vg-hl', svg), tip = $('#vg-tip', svg); if (!hl) return;
    const werte = norm.map((r, i) => { if (!r.length) return null; let k = 0; while (k < r.length - 1 && r[k + 1][0] <= t) k++; return [i, r[k]] }).filter(Boolean);
    if (!werte.length) return;
    const x = X(werte[0][1][0]); hl.setAttribute('x1', x); hl.setAttribute('x2', x); hl.setAttribute('visibility', 'visible');
    const bx = Math.min(Math.max(x + 10, L), R - 170), zeilen = werte.map(([i, p], n) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" fill="${FARB[i]}" stroke="var(--bg2)" stroke-width="2"/><text x="${bx + 12}" y="${T + 40 + n * 18}" fill="${FARB[i]}" font-size="13" font-weight="600">${nf(p[1], 1)}  (${pc(p[1] - 100)})</text>`).join('');
    tip.innerHTML = `<rect x="${bx}" y="${T + 4}" width="160" height="${30 + werte.length * 18}" rx="8" fill="var(--bg3)" stroke="var(--line2)"/><text x="${bx + 12}" y="${T + 22}" fill="var(--ink2)" font-size="12">${M.datumDE(werte[0][1][2])}</text>${zeilen}`;
    tip.setAttribute('visibility', 'visible');
  };
  svg.onpointerleave = () => { $('#vg-hl', svg)?.setAttribute('visibility', 'hidden'); $('#vg-tip', svg)?.setAttribute('visibility', 'hidden') };
}

/* ---------- Sparplan ---------- */
let sp = store.get('sparplan', { s: 'EUNL.DE', rate: 100, einmal: 0, start: '' }), spInit = false, spRO;
function sparplan() {
  if (!spInit) {
    spInit = true;
    vorschlag($('#sp-q'), $('#sp-sl'), s => { sp.s = s; sp.start = ''; spRechnen() });
    $('#sp-form').addEventListener('input', e => {
      if (e.target.id === 'sp-rate') sp.rate = Math.max(0, +e.target.value || 0);
      if (e.target.id === 'sp-einmal') sp.einmal = Math.max(0, +e.target.value || 0);
      if (e.target.id !== 'sp-q') spRechnen(true);
    });
    $('#sp-start').addEventListener('change', e => { sp.start = e.target.value; spRechnen() });
    $('#sp-form').addEventListener('submit', e => e.preventDefault());
  }
  const v = M.vorwahl?.sparplan; if (v) { M.vorwahl = null; sp.s = v; sp.start = '' }
  $('#sp-rate').value = sp.rate; $('#sp-einmal').value = sp.einmal;
  spRechnen();
}
async function spRechnen(nurZahlen) {
  const U = M.UNI(); if (!U[sp.s]) sp.s = 'EUNL.DE';
  const u = U[sp.s]; if (!u) return;
  $('#sp-q').placeholder = u.n;
  if (!nurZahlen) $('#sp-q').value = '';
  const r = await reihe(sp.s, 99);
  if (r.length < 3) { $('#sp-erg').innerHTML = '<p class="leer sp-satz">Für diesen Wert gibt es noch keinen langen Kursverlauf.</p>'; $('#sp-fig').innerHTML = ''; return }
  const j0 = +r[0][0].slice(0, 4) + (r[0][0].slice(5, 7) === '01' ? 0 : 1), jNow = new Date().getFullYear();
  const jahre = []; for (let j = j0; j <= jNow - 1; j++) jahre.push(j);
  if (!jahre.length) jahre.push(+r[0][0].slice(0, 4));
  if (!sp.start || !jahre.includes(+sp.start)) sp.start = String(jahre.includes(2015) ? 2015 : jahre[0]);
  $('#sp-start').innerHTML = jahre.map(j => `<option value="${j}"${String(j) === sp.start ? ' selected' : ''}>Januar ${j}</option>`).join('');
  store.set('sparplan', sp);
  // monatlich zum ersten Kurs des Monats kaufen
  const ab = sp.start + '-01-01', v = r.filter(x => x[0] >= ab);
  const kaeufe = [], verlauf = []; let anteile = 0, gezahlt = 0, monat = '';
  for (const [t, p] of v) {
    const m = t.slice(0, 7);
    if (m !== monat) {
      monat = m; const betrag = sp.rate + (kaeufe.length ? 0 : sp.einmal);
      if (betrag > 0) { anteile += betrag / p; gezahlt += betrag; kaeufe.push([t, betrag]) }
    }
    verlauf.push([tagMs(t), anteile * p, gezahlt]);
  }
  const letzter = v[v.length - 1][1], wert = anteile * letzter, gewinn = wert - gezahlt;
  const irr = zinsfuss(kaeufe, wert, v[v.length - 1][0]);
  const cur = M.CUR[W(sp.s)?.c] || '€', geld = x => nf(x, 0) + ' ' + cur;
  const monate = kaeufe.length;
  $('#sp-erg').innerHTML = `<p class="sp-satz">Wer ab Januar ${esc(sp.start)} jeden Monat ${geld(sp.rate)} in <b>${esc(u.n)}</b> gesteckt hat${sp.einmal ? ` (plus ${geld(sp.einmal)} zu Beginn)` : ''}, hätte heute</p>
    <p class="sp-gross">${geld(wert)}</p>
    <dl class="sp-neben"><div><dt>Eingezahlt in ${monate} Monaten</dt><dd>${geld(gezahlt)}</dd></div><div><dt>${gewinn >= 0 ? 'Gewinn' : 'Verlust'}</dt><dd class="${kl(gewinn)}">${gewinn >= 0 ? '+' : '−'}${geld(Math.abs(gewinn))} <span>(${pc(gewinn / gezahlt * 100)})</span></dd></div><div><dt>Rendite pro Jahr</dt><dd class="${kl(irr)}">${irr == null ? '–' : pc(irr)}</dd></div></dl>`;
  const svg = $('#sp-fig');
  const draw = () => spZeichnen(svg, verlauf, cur);
  spRO?.disconnect(); spRO = new ResizeObserver(draw); spRO.observe(svg);
}
/* Rendite pro Jahr (interner Zinsfuß) per Intervallhalbierung */
function zinsfuss(kaeufe, endwert, endTag) {
  if (!kaeufe.length) return null;
  const tE = tagMs(endTag), npv = r => kaeufe.reduce((s, [t, b]) => s + b * Math.pow(1 + r, (tE - tagMs(t)) / 3.156e10), 0) - endwert;
  let lo = -0.95, hi = 2;
  if (npv(lo) * npv(hi) > 0) return null;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (npv(lo) * npv(m) <= 0) hi = m; else lo = m }
  return (lo + hi) / 2 * 100;
}
function spZeichnen(svg, v, cur) {
  const Wd = svg.clientWidth, H = svg.clientHeight, L = 14, R = Wd - 70, T = 18, B = H - 30;
  if (v.length < 2) return;
  const t0 = v[0][0], t1 = v[v.length - 1][0], mx = Math.max(...v.map(x => Math.max(x[1], x[2]))) * 1.06;
  const X = t => L + (t - t0) / ((t1 - t0) || 1) * (R - L), Y = y => B - y / mx * (B - T);
  const schritt = [100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1e6].find(s => mx / s <= 5) || 2.5e6;
  let ticks = ''; for (let y = 0; y <= mx; y += schritt) ticks += `<line x1="${L}" x2="${R}" y1="${Y(y)}" y2="${Y(y)}" stroke="var(--line)" ${y ? 'stroke-dasharray="2 4"' : ''}/><text x="${R + 8}" y="${Y(y) + 4}" fill="var(--ink3)" font-size="12">${nf(y, 0)}</text>`;
  const j0 = new Date(t0).getFullYear(), j1 = new Date(t1).getFullYear(), js = Math.max(1, Math.ceil((j1 - j0) / (Wd < 500 ? 3 : 8)));
  let jahre = ''; for (let j = j0 + 1; j <= j1; j += js) jahre += `<text x="${X(Date.UTC(j, 0, 1))}" y="${H - 8}" fill="var(--ink3)" font-size="12" text-anchor="middle">${j}</text>`;
  const wert = v.map(x => `${X(x[0]).toFixed(1)},${Y(x[1]).toFixed(1)}`).join(' ');
  const gez = v.map(x => `${X(x[0]).toFixed(1)},${Y(x[2]).toFixed(1)}`).join(' ');
  svg.innerHTML = `<defs><linearGradient id="sp-verl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sonne)" stop-opacity=".13"/><stop offset=".85" stop-color="var(--sonne)" stop-opacity="0"/></linearGradient></defs>${ticks}${jahre}<polygon points="${X(t0)},${B} ${wert} ${X(t1)},${B}" fill="url(#sp-verl)"/>
    <polyline points="${wert}" fill="none" stroke="var(--sonne)" stroke-width="2.2" stroke-linejoin="round"/>
    <polyline points="${gez}" fill="none" stroke="var(--ink2)" stroke-width="1.6" stroke-dasharray="5 4"/>
    <g font-size="13" font-weight="600"><rect x="${L + 6}" y="${T}" width="12" height="3" fill="var(--sonne)"/><text x="${L + 24}" y="${T + 5}" fill="var(--ink)">Wert des Depots</text>
    <rect x="${L + 150}" y="${T}" width="12" height="3" fill="var(--ink2)"/><text x="${L + 168}" y="${T + 5}" fill="var(--ink2)">Eingezahlt</text></g>
    <line id="sp-hl" y1="${T + 12}" y2="${B}" stroke="var(--ink3)" stroke-dasharray="3 3" visibility="hidden"/><g id="sp-tip" visibility="hidden"></g>`;
  svg.onpointermove = ev => {
    const b = svg.getBoundingClientRect(), t = t0 + (ev.clientX - b.left - L) / (R - L) * (t1 - t0);
    let k = 0; while (k < v.length - 1 && v[k + 1][0] <= t) k++;
    const p = v[k], x = X(p[0]), hl = $('#sp-hl', svg), tip = $('#sp-tip', svg); if (!hl) return;
    hl.setAttribute('x1', x); hl.setAttribute('x2', x); hl.setAttribute('visibility', 'visible');
    const bx = Math.min(Math.max(x + 10, L), R - 180);
    tip.innerHTML = `<circle cx="${x}" cy="${Y(p[1])}" r="4.5" fill="var(--sonne)" stroke="var(--bg2)" stroke-width="2"/><rect x="${bx}" y="${T + 22}" width="170" height="64" rx="8" fill="var(--bg3)" stroke="var(--line2)"/>
      <text x="${bx + 12}" y="${T + 40}" fill="var(--ink2)" font-size="12">${M.datumDE(new Date(p[0]).toISOString())}</text>
      <text x="${bx + 12}" y="${T + 58}" fill="var(--sonne)" font-size="13" font-weight="600">Wert ${nf(p[1], 0)} ${cur}</text>
      <text x="${bx + 12}" y="${T + 76}" fill="var(--ink2)" font-size="13">Eingezahlt ${nf(p[2], 0)} ${cur}</text>`;
    tip.setAttribute('visibility', 'visible');
  };
  svg.onpointerleave = () => { $('#sp-hl', svg)?.setAttribute('visibility', 'hidden'); $('#sp-tip', svg)?.setAttribute('visibility', 'hidden') };
}

/* ---------- Termine & Dividenden ---------- */
const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
function ereignisse(syms, von, bis) {
  const KZ = M.kz?.(); if (!KZ) return null;
  const U = M.UNI(), out = [];
  for (const s of syms) {
    const k = KZ.werte[s]; if (!k) continue;
    const c = M.CUR[k.cur] || k.cur || '';
    if (k.zt) out.push({ s, t: k.zt, art: 'zahlen', txt: 'Quartalszahlen', info: '' });
    if (k.ex) out.push({ s, t: k.ex, art: 'div', txt: 'Ex-Dividende', info: k.dr ? `${nf(k.dr, 2)} ${c} je Aktie pro Jahr` : '' });
    if (k.dz) out.push({ s, t: k.dz, art: 'zahl', txt: 'Dividende wird gezahlt', info: k.dr ? `Jahresdividende ${nf(k.dr, 2)} ${c} je Aktie` : '' });
  }
  return out.filter(e => e.t >= von && e.t <= bis && U[e.s]).sort((a, b) => a.t.localeCompare(b.t));
}
function plusTage(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
async function termine() {
  const ul = $('#tm-liste'); if (!ul) return;
  if (!M.kz?.()) { ul.innerHTML = '<li class="leer">Termine werden geladen …</li>'; await M.kzLaden?.(); if (!M.kz?.()) { ul.innerHTML = '<li class="leer">Termine konnten nicht geladen werden.</li>'; return } }
  const U = M.UNI(), heute = M.heuteISO();
  const eigene = M.watchListe().map(e => e.s).filter(s => U[s]?.t === 'aktie');
  let l = ereignisse(eigene, plusTage(-14), plusTage(120)), titel = '';
  if (!eigene.length) {
    l = ereignisse(M.LISTE().filter(u => u.g === 'DAX').map(u => u.s), heute, plusTage(90));
    titel = 'Deine Watchlist hat noch keine Aktien. Hier die nächsten Termine im DAX.';
  } else titel = `${eigene.length} Aktien deiner Watchlist · letzte 2 Wochen und nächste 4 Monate`;
  $('#tm-stand').textContent = titel;
  ul.innerHTML = l.length ? l.slice(0, 40).map(e => {
    const [y, m, d] = e.t.split('-');
    return `<li class="tm${e.t < heute ? ' vorbei' : ''}" data-s="${esc(e.s)}" tabindex="0"><time class="tm-tag" datetime="${e.t}">${+d}. ${MON[+m - 1]}${y !== heute.slice(0, 4) ? ' ' + y : ''}</time>
      <span><span class="nm">${esc(U[e.s].n)}</span>${e.info ? `<span class="sub">${esc(e.info)}</span>` : ''}</span><span class="tm-art ${e.art}">${esc(e.txt)}</span></li>`;
  }).join('') : '<li class="leer">In diesem Zeitraum stehen keine Termine an.</li>';
}
document.addEventListener('click', e => { const t = e.target.closest('.tm[data-s]'); if (t) M.detail(t.dataset.s) });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.tm[data-s]')) M.detail(e.target.dataset.s) });
function termineDetail(s) {
  const k = M.kz?.()?.werte[s]; if (!k || !(k.zt || k.ex || k.dr)) return '';
  const heute = M.heuteISO(), c = M.CUR[k.cur] || k.cur || '', f = [];
  if (k.zt) f.push([k.zt >= heute ? 'Nächste Quartalszahlen' : 'Letzte Quartalszahlen', M.datumDE(k.zt)]);
  if (k.ex) f.push([k.ex >= heute ? 'Nächster Ex-Dividenden-Tag' : 'Letzter Ex-Dividenden-Tag', M.datumDE(k.ex)]);
  if (k.dr) f.push(['Dividende pro Jahr', `${nf(k.dr, 2)} ${c} je Aktie`]);
  if (k.div) f.push(['Dividendenrendite', nf(k.div, 2) + ' %']);
  return `<section class="d-sek"><h3>Termine &amp; Dividende</h3><dl class="fakten">${f.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>`;
}

Object.assign(M, { wetter, vergleich, sparplan, termine, termineDetail });
M.bereit?.then(() => { M.kzLaden?.().then(() => { termine() }); });
if (location.hash === '#vergleich') M.bereit?.then(vergleich);
if (location.hash === '#sparplan') M.bereit?.then(sparplan);
}
