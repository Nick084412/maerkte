{
/* ---------- Hilfen ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https:\/\//.test(u || '') ? u : '';
const nf = (x, d = 2) => x == null ? '–' : x.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
const pc = x => x == null ? '–' : (x > 0 ? '+' : x < 0 ? '−' : '') + nf(Math.abs(x)) + ' %';
const kl = x => x == null ? 'null' : x > 0 ? 'up' : x < 0 ? 'down' : 'null';
const CUR = { EUR: '€', USD: '$', GBp: 'p', CHF: 'CHF', SEK: 'SEK', DKK: 'DKK', HKD: 'HK$' };
const preis = (p, c) => p == null ? '–' : nf(p, p >= 1000 ? 0 : 2) + (c ? ' ' + (CUR[c] || c) : '');
const TYP = { aktie: 'Aktie', etf: 'ETF', fonds: 'Aktiver Fonds' };
const ZR = { d: 'Heute', w: 'Woche', m: 'Monat', y: 'Seit 1.1.', j: '1 Jahr' };
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('maerkte:' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('maerkte:' + k, JSON.stringify(v)) } catch { } }
};
const STERN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.2l2.4 5 5.4.7-4 3.7 1 5.4L10 14.4 5.2 17l1-5.4-4-3.7 5.4-.7z"/></svg>';
const heuteISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };
const datumDE = iso => { if (!iso) return ''; const [y, m, d] = iso.slice(0, 10).split('-'); return `${+d}.${+m}.${y}` };

/* ---------- Zustand ---------- */
let UNI = {}, LISTE = [], K = null, ERK = [], VERL = null, STB = {};
let zr = 'd', richtung = { fonds: 'auf', aktie: 'auf' };
let alle = { q: '', t: '', g: '', sort: 'd', ab: true, n: 50 };
let watch = store.get('watch', { liste: [], stand: '' });
let kanal = store.get('kanal', '');

async function json(url) { const r = await fetch(url + '?t=' + Date.now()); if (!r.ok) throw new Error(url); return r.json() }

async function laden(erstes) {
  try {
    const [u, k, e, w, sb] = await Promise.all([erstes ? json('daten/universum.json') : null, json('daten/kurse.json'),
      json('daten/erklaerungen.json').catch(() => []), json('daten/watchlist.json').catch(() => null),
      erstes ? json('daten/steckbrief.json').catch(() => ({})) : null]);
    if (sb) STB = sb;
    if (u) { LISTE = u; UNI = Object.fromEntries(u.map(x => [x.s, x])); gruppenFuellen() }
    K = k; ERK = (e || []).sort((a, b) => (b.datum + (b.zeit || '')).localeCompare(a.datum + (a.zeit || '')));
    if (kanal && w && (w.stand || '') > (watch.stand || '')) { watch = { liste: w.liste, stand: w.stand }; store.set('watch', watch) }
    alles(); pruefeAlarme();
    if (!VERL && ERK.length) verlaufLaden().then(() => alles());
  } catch (x) { $('#stand').textContent = 'Kurse konnten nicht geladen werden. Bitte später neu laden.' }
}

/* ---------- Werte ---------- */
const W = s => K?.werte[s];
const frisch = s => { const w = W(s); return w && (new Date(K.neueste) - new Date(w.dt)) / 864e5 <= 4 };
const istWatch = s => watch.liste.some(e => e.s === s);
const erkFuer = s => ERK.filter(e => e.s === s);
const bw = s => UNI[s]?.t === 'aktie' ? (window.MK?.kurzBew?.(s) || '') : '';

function spark(arr, cls) {
  const v = (arr || []).filter(x => x != null); if (v.length < 2) return '<svg class="spark"></svg>';
  const mn = Math.min(...v), mx = Math.max(...v), w = 92, h = 34, r = (mx - mn) || 1;
  const pts = v.map((x, i) => `${(i / (v.length - 1) * w).toFixed(1)},${(h - 3 - (x - mn) / r * (h - 6)).toFixed(1)}`).join(' ');
  const col = v[v.length - 1] >= v[0] ? 'var(--up)' : 'var(--down)';
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}

/* ---------- Überblick ---------- */
function movers(art) {
  const typen = art === 'aktie' ? ['aktie'] : ['etf', 'fonds'];
  const k = LISTE.filter(u => typen.includes(u.t) && W(u.s)?.[zr] != null && (zr !== 'd' || frisch(u.s)));
  k.sort((a, b) => W(b.s)[zr] - W(a.s)[zr]);
  return (richtung[art] === 'auf' ? k : k.reverse()).slice(0, 5);
}
function zeileMover(u, i) {
  const w = W(u.s), hatErk = erkFuer(u.s).length;
  return `<li class="mv" data-s="${esc(u.s)}" tabindex="0"><span class="rang">${i + 1}</span>
    <span><span class="nm">${esc(u.n)}</span><span class="sub">${esc(TYP[u.t])} · ${esc(u.g)}${hatErk ? ' · <span class="erk">erklärt</span>' : ''}</span>${bw(u.s)}</span>
    ${spark(w.sp)}<span class="rechts"><span class="preis">${preis(w.p, w.c)}</span><span class="pill ${kl(w[zr])}">${pc(w[zr])}</span></span></li>`;
}
function start() {
  if (!K) return;
  const st = new Date(K.stand);
  $('#stand').textContent = `Stand ${st.toLocaleString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} Uhr · ${LISTE.length} Werte · aktualisiert alle 15 Minuten`;
  for (const b of $$('.board')) {
    const art = b.dataset.art;
    $('.movers', b).innerHTML = movers(art).map(zeileMover).join('') || '<li class="leer">Noch keine Kurse für diesen Zeitraum.</li>';
    $$('.seg button', b).forEach(x => x.classList.toggle('an', x.dataset.r === richtung[art]));
  }
  $$('#zeitraum button').forEach(x => x.classList.toggle('an', x.dataset.k === zr));
  window.MK.wetter?.(zr);
  const neu = ERK.slice(0, 6);
  $('#warum-start').innerHTML = neu.length ? neu.map(karte).join('') : leerErk();
}
const leerErk = () => `<div class="leer">Noch keine Erklärungen. Das nächste Morgen-Update kommt werktags um 7 Uhr. Bis dahin findest du beim Anklicken eines Werts die passenden Schlagzeilen mit Quellen.</div>`;
async function verlaufLaden() { if (!VERL) { try { VERL = await json('daten/verlauf.json') } catch { } } }
/* Kleiner Kursverlauf (3 Monate) mit Markierung am Tag der Erklärung */
function miniVerlauf(s, tag) {
  if (!VERL?.v[s]) return '<div class="mini leer-mini">Kursverlauf wird geladen …</div>';
  let v = VERL.v[s].map((x, i) => [VERL.tage[i], x]).filter(x => x[1] != null).slice(-66);
  if (v.length < 2) return '';
  const W0 = 300, H0 = 70, ys = v.map(x => x[1]), mn = Math.min(...ys), mx = Math.max(...ys), r = (mx - mn) || 1;
  const X = i => i / (v.length - 1) * W0, Y = y => H0 - 4 - (y - mn) / r * (H0 - 8);
  const p = v.map((x, i) => `${X(i).toFixed(1)},${Y(x[1]).toFixed(1)}`).join(' ');
  let mi = v.findIndex(x => x[0] >= tag); if (mi < 0) mi = v.length - 1;
  const ch = ((ys[ys.length - 1] / ys[0]) - 1) * 100, col = ch >= 0 ? 'var(--up)' : 'var(--down)';
  return `<div class="mini"><svg viewBox="0 0 ${W0} ${H0}" preserveAspectRatio="none" aria-label="Kursverlauf drei Monate">
    <polyline points="${p}" fill="none" stroke="${col}" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
    <line x1="${X(mi)}" x2="${X(mi)}" y1="0" y2="${H0}" stroke="var(--ink3)" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/></svg>
    <div class="mini-leg"><span>3 Monate: <b class="${kl(ch)}">${pc(ch)}</b></span><span class="gold"><i class="strich"></i>Tag der Bewegung</span></div></div>`;
}
const newsListe = (s, n) => (K?.news?.[s] || []).filter(x => safeUrl(x.u)).slice(0, n)
  .map(x => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a><span>${esc(x.q)}${x.z ? ' · ' + datumDE(x.z) : ''}</span></li>`).join('');
function karte(e, ohneExtras) {
  const u = UNI[e.s] || { n: e.n || e.s };
  const q = (e.quellen || []).filter(x => safeUrl(x.u)).map(x => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t || x.q)}</a>${x.q ? ` <span>· ${esc(x.q)}</span>` : ''}</li>`).join('');
  const sz = ohneExtras === true ? '' : newsListe(e.s, 3);
  const nq = (e.quellen || []).filter(x => safeUrl(x.u)).length;
  const seite = ohneExtras === true ? '' : miniVerlauf(e.s, e.datum) + (sz ? `<div class="kl">Aktuelle Schlagzeilen</div><ul class="news klein">${sz}</ul>` : '');
  return `<article class="karte"><div class="k-text"><div class="kopfz"><h3>${esc(e.titel)}</h3><span class="pill ${kl(e.d)}">${pc(e.d)}</span></div>
    <span class="wer" data-s="${esc(e.s)}">${esc(u.n)} · ${datumDE(e.datum)}${e.zeit ? ', ' + esc(e.zeit) + ' Uhr' : ''}</span><p>${esc(e.text)}</p>
    ${q ? `<details class="quellen-auf"><summary>${nq} ${nq === 1 ? 'Quelle' : 'Quellen'} der Erklärung</summary><ul class="quellen">${q}</ul></details>` : ''}</div>
    ${seite ? `<div class="k-seite">${seite}</div>` : ''}</article>`;
}

/* ---------- Tabellen ---------- */
function kopf(sortierbar) {
  const c = (k, t, cls = '') => `<th class="${cls}${sortierbar && alle.sort === k ? ' sort' : ''}" ${sortierbar ? `data-k="${k}"` : ''}>${t}${sortierbar && alle.sort === k ? (alle.ab ? ' ↓' : ' ↑') : ''}</th>`;
  return `<thead><tr><th></th>${c('n', 'Name', 'l')}${c('p', 'Kurs')}${c('d', 'Heute')}${c('w', 'Woche', 'opt')}${c('m', 'Monat', 'opt2')}${c('y', 'Seit 1.1.', 'opt')}${c('j', '1 Jahr', 'opt')}${c('pot', 'Kursziel', 'opt')}</tr></thead>`;
}
function zeile(u, extra = '') {
  const w = W(u.s) || {}, f = k => `<td class="n ${kl(w[k])}${k === 'w' || k === 'y' || k === 'j' ? ' opt' : ''}">${pc(w[k])}</td>`;
  return `<tr class="z" data-s="${esc(u.s)}"><td><button class="stern${istWatch(u.s) ? ' an' : ''}" data-stern="${esc(u.s)}" aria-label="${istWatch(u.s) ? 'Von der Watchlist nehmen' : 'Auf die Watchlist'}" aria-pressed="${istWatch(u.s)}">${STERN}</button></td>
    <td class="l nmz"><span class="nm">${esc(u.n)}</span><span class="sub">${esc(TYP[u.t])} · ${esc(u.g)} · ${esc(u.s)}</span>${bw(u.s)}</td>
    <td class="n">${preis(w.p, w.c)}</td>${f('d')}${f('w')}${f('m').replace('class="n ', 'class="n opt2 ')}${f('y')}${f('j')}<td class="n opt ${kl(window.MK?.pot?.(u.s))}" title="Abstand zum durchschnittlichen Kursziel der Analysten">${u.t === 'aktie' ? pc(window.MK?.pot?.(u.s)) : ''}</td>${extra}</tr>`;
}
function gefiltert() {
  const q = alle.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let r = LISTE.filter(u => (!alle.t || u.t === alle.t) && (!alle.g || u.g === alle.g) &&
    q.every(t => (u.n + ' ' + u.s + ' ' + u.g + ' ' + (u.r || '') + ' ' + TYP[u.t]).toLowerCase().includes(t)));
  const k = alle.sort, m = alle.ab ? -1 : 1;
  r.sort((a, b) => {
    if (k === 'n') return a.n.localeCompare(b.n, 'de') * -m;
    const v = s => k === 'pot' ? window.MK?.pot?.(s) : W(s)?.[k];
    const x = v(a.s), y = v(b.s);
    if (x == null || y == null) return (x == null) - (y == null);
    return (x - y) * m;
  });
  return r;
}
function tabAlle() {
  if (!K) return;
  const r = gefiltert();
  $('#alle-zahl').textContent = `${r.length} von ${LISTE.length} Werten`;
  $('#tab-alle').innerHTML = kopf(true) + '<tbody>' + r.slice(0, alle.n).map(u => zeile(u)).join('') + '</tbody>';
  $('#mehr').hidden = r.length <= alle.n;
}
function gruppenFuellen() {
  const g = [...new Set(LISTE.map(u => u.g))].sort((a, b) => a.localeCompare(b, 'de'));
  $('#gruppe').innerHTML = '<option value="">Alle Gruppen</option>' + g.map(x => `<option>${esc(x)}</option>`).join('');
}
/* Watchlist-Gliederung: erst Art (Aktien, ETFs, Fonds), dann Region.
   Aktien nach ihrem Markt; ETFs und Fonds nach der echten Länderverteilung (daten/fonds.json):
   eine Region ab 75 % Anteil, sonst „Weltweit“. Ohne Länderdaten zählt die Gruppe. */
const WL_ART = [['Aktien', u => u.t === 'aktie'], ['ETFs', u => u.t === 'etf' || u.g === 'Aktiv-ETF'], ['Fonds', u => u.t === 'fonds' && u.g !== 'Aktiv-ETF']];
const WL_REGION = ['USA', 'Europa', 'Asien', 'Schwellenländer', 'Weltweit', 'Übrige Länder', 'Gold & Rohstoffe', 'Krypto'];
const WL_ANTEIL = 0.75;
const LAND_EUROPA = new Set(['Europa', 'Euroland', 'Deutschland', 'Frankreich', 'Großbritannien', 'Niederlande', 'Schweiz', 'Irland', 'Italien', 'Spanien', 'Polen', 'Schweden', 'Dänemark', 'Finnland', 'Luxemburg', 'Belgien', 'Norwegen', 'Österreich', 'Portugal', 'Griechenland', 'Jersey', 'Guernsey', 'Ungarn', 'Rumänien', 'Slowakei', 'Tschechien', 'Zypern', 'Slowenien', 'Litauen', 'Lettland', 'Estland', 'Bulgarien', 'Kroatien', 'Island', 'Malta', 'San Marino']);
const LAND_ASIEN = new Set(['Japan', 'Hongkong', 'Singapur', 'Australien', 'Neuseeland', 'Macao']); // entwickelte Märkte
const LAND_ASIEN_SL = new Set(['China', 'Taiwan', 'Südkorea', 'Indien', 'Indonesien', 'Thailand', 'Malaysia', 'Philippinen', 'Vietnam', 'Pakistan', 'Bangladesch']);
const LAND_SL = new Set([...LAND_ASIEN_SL, 'Brasilien', 'Mexiko', 'Chile', 'Peru', 'Kolumbien', 'Argentinien', 'Uruguay', 'Südafrika', 'Saudi-Arabien', 'Ver. Arab. Emirate', 'Katar', 'Kuwait', 'Türkei', 'Ägypten', 'Kasachstan', 'Nigeria', 'Kenia', 'Panama', 'Polen', 'Ungarn', 'Tschechien', 'Griechenland', 'Rumänien', 'Slowenien']); // Osteuropa zählt nur, wenn ein Fonds nicht schon zu Europa gehört
let fondsLaender = null, fondsLaden = null;
function wlRegion(u) {
  if (u.g === 'Krypto') return 'Krypto';
  if (u.g === 'Rohstoffe') return 'Gold & Rohstoffe';
  if (u.t === 'aktie') {
    const la = STB[u.s]?.la;
    if (u.r === 'USA') return 'USA';
    if (u.r === 'Deutschland' || u.r === 'Europa') return 'Europa';
    if (u.r === 'Asien') return !la || LAND_ASIEN.has(la) ? 'Asien' : 'Schwellenländer';
    return LAND_SL.has(la) ? 'Schwellenländer' : 'Übrige Länder';
  }
  const l = fondsLaender?.[u.s]?.l;
  if (!l) return ['USA', 'Europa', 'Asien', 'Schwellenländer'].includes(u.g) ? u.g : 'Weltweit';
  const summe = m => Object.entries(l).reduce((a, [k, v]) => a + (m.has(k) ? v : 0), 0);
  if ((l.USA || 0) >= WL_ANTEIL) return 'USA';
  if (summe(LAND_EUROPA) >= WL_ANTEIL) return 'Europa';
  if (summe(LAND_SL) >= WL_ANTEIL) return 'Schwellenländer';
  if (summe(LAND_ASIEN) + summe(LAND_ASIEN_SL) >= WL_ANTEIL) return 'Asien';
  return 'Weltweit';
}
function tabWatch() {
  const l = watch.liste.filter(e => UNI[e.s]);
  $('#wl-zahl').textContent = l.length || '';
  $('#wl-leer').hidden = !!l.length;
  if (!fondsLaden && l.some(e => UNI[e.s].t !== 'aktie')) fondsLaden = json('daten/fonds.json').then(d => { fondsLaender = d.w; tabWatch() }).catch(() => { });
  const zl = e => zeile(UNI[e.s], `<td class="n"><input class="grenze" type="number" min="0.5" max="50" step="0.5" value="${esc(e.g)}" data-g="${esc(e.s)}" aria-label="Alarm-Grenze in Prozent"> %</td>`);
  const nachName = (a, b) => UNI[a.s].n.localeCompare(UNI[b.s].n, 'de');
  $('#tab-wl').innerHTML = l.length ? kopf(false).replace('</tr></thead>', '<th>Alarm ab ±</th></tr></thead>') + WL_ART.map(([art, passt]) => {
    const a = l.filter(e => passt(UNI[e.s])); if (!a.length) return '';
    return `<tbody class="wl-art"><tr><th colspan="10" scope="rowgroup"><span>${art}<small>${a.length}</small></span></th></tr></tbody>` + WL_REGION.map(r => {
      const x = a.filter(e => wlRegion(UNI[e.s]) === r).sort(nachName);
      return x.length ? `<tbody class="wl-region"><tr><th colspan="10" scope="rowgroup"><span>${esc(r)}<small>${x.length}</small></span></th></tr>${x.map(zl).join('')}</tbody>` : '';
    }).join('');
  }).join('') : '';
  window.MK.termine?.();
  $('#kanal').value = kanal;
  $('#kanal-status').textContent = kanal ? `Abgleich aktiv${watch.stand ? ', zuletzt ' + new Date(watch.stand).toLocaleString('de-DE', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' Uhr' : ''}.` : 'Noch kein Kanal: Alarme kommen nur, solange die Seite offen ist.';
}

/* ---------- Watchlist ---------- */
function standardGrenze(s) { return UNI[s]?.t === 'aktie' ? 5 : 3 }
function umschalten(s) {
  watch.liste = istWatch(s) ? watch.liste.filter(e => e.s !== s) : [...watch.liste, { s, g: standardGrenze(s) }];
  speichernWatch(); pruefeAlarme(); toast(istWatch(s) ? `${UNI[s]?.n} beobachtet: Alarm ab ±${standardGrenze(s)} % am Tag` : `${UNI[s]?.n} von der Watchlist entfernt`);
}
let syncT;
function speichernWatch() {
  watch.stand = new Date().toISOString(); store.set('watch', watch); alles();
  clearTimeout(syncT); syncT = setTimeout(sync, 1500);
}
async function sync() {
  if (!kanal) return;
  const body = JSON.stringify({ t: watch.stand, l: watch.liste.slice(0, 150).map(e => [e.s, e.g]) });
  try { await fetch('https://ntfy.sh/' + encodeURIComponent(kanal + '-liste'), { method: 'POST', body, headers: { Cache: 'yes' } }); $('#kanal-status').textContent = 'Watchlist übertragen. Der Alarm gilt ab dem nächsten Abruf (spätestens 15 Minuten).' }
  catch { $('#kanal-status').textContent = 'Übertragung fehlgeschlagen. Bitte Internetverbindung prüfen.' }
}
function pruefeAlarme() {
  if (!K) return;
  const ges = store.get('gemeldet', {}), tag = heuteISO(); const heute = ges[tag] || {};
  for (const e of watch.liste) {
    const w = W(e.s); if (!w || w.d == null || w.dt !== tag) continue;
    const stufe = Math.floor(Math.abs(w.d) / e.g);
    if (stufe >= 1 && stufe > (heute[e.s] || 0)) {
      heute[e.s] = stufe;
      const t = `${UNI[e.s].n} ${w.d > 0 ? 'steigt' : 'fällt'} ${pc(w.d)}`;
      toast(t, e.s);
      try { if (Notification?.permission === 'granted') new Notification(t, { body: 'Kurs ' + preis(w.p, w.c) }) } catch { }
    }
  }
  store.set('gemeldet', { [tag]: heute });
}

/* ---------- Detail ---------- */
async function detail(s) {
  const u = UNI[s]; if (!u || !K) return;
  const w = W(s) || {};
  $('#detail').hidden = false; document.body.style.overflow = 'hidden';
  const news = (K.news?.[s] || []).filter(n => safeUrl(n.u));
  const erk = erkFuer(s);
  const q = encodeURIComponent(u.n.replace(/\(.*?\)/g, '').trim());
  $('#d-inhalt').innerHTML = `<h1 id="d-name">${esc(u.n)}</h1>
    <p class="d-art">${esc(TYP[u.t])} · ${esc(u.g)}${u.r ? ' · ' + esc(u.r) : ''} · ${esc(s)}</p>
    <div class="d-preis"><b>${preis(w.p, w.c)}</b><span class="pill ${kl(w.d)}">${pc(w.d)} heute</span><span class="stand">Stand ${datumDE(w.dt)}</span></div>
    ${steckbrief(s, u)}
    <div class="perf">${['d', 'w', 'm', 'y', 'j'].map(k => `<div><span>${ZR[k]}</span><b class="${kl(w[k])}">${pc(w[k])}</b></div>`).join('')}</div>
    <div class="seg klein" id="d-zr"><button data-t="22">1 M</button><button data-t="66">3 M</button><button data-t="130">6 M</button><button data-t="0" class="an">1 Jahr</button><button data-t="-5">5 J</button><button data-t="-10">10 J</button><button data-t="-15">15 J</button><button data-t="-20">20 J</button><button data-t="-99">Max</button></div>
    <div class="fig"><svg id="d-fig" role="img" aria-label="Kursverlauf"></svg></div>
    <div class="d-akt"><button class="knopf${istWatch(s) ? ' aus an' : ''}" data-stern="${esc(s)}">${STERN}${istWatch(s) ? 'Auf der Watchlist' : 'Zur Watchlist'}</button>
      <a class="knopf aus" href="#vergleich" data-vergleich="${esc(s)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 15l5-6 4 3 7-8"/><path d="M2 17h16"/></svg>Vergleichen</a>
      <a class="knopf aus" href="#sparplan" data-sparplan="${esc(s)}"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="5" width="15" height="11" rx="2"/><path d="M2.5 9h15M6 13h3"/></svg>Sparplan rechnen</a></div>
    ${window.MK.termineDetail?.(s) || ''}
    ${u.t === 'aktie' ? '<div id="d-bew"></div>' : ''}
    <section class="d-sek"><h3>Warum bewegt sich ${esc(u.t === 'aktie' ? 'die Aktie' : 'der Wert')}?</h3>
      ${erk.length ? `<div class="karten">${erk.slice(0, 3).map(x => karte(x, true)).join('')}</div>` : '<p class="stand">Für diesen Wert gibt es noch keine Erklärung. Claude erklärt automatisch die größten Bewegungen und alle Alarme deiner Watchlist.</p>'}</section>
    ${news.length ? `<section class="d-sek"><h3>Aktuelle Schlagzeilen</h3><ul class="news">${news.map(n => `<li><a href="${esc(n.u)}" target="_blank" rel="noopener">${esc(n.t)}</a><span>${esc(n.q)}${n.z ? ' · ' + datumDE(n.z) : ''}</span></li>`).join('')}</ul></section>` : ''}
    <section class="d-sek"><h3>Mehr dazu</h3><div class="links">
      <a href="https://news.google.com/search?q=${q}&hl=de&gl=DE&ceid=DE:de" target="_blank" rel="noopener">Nachrichten (Google News)</a>
      <a href="https://finance.yahoo.com/quote/${encodeURIComponent(s)}" target="_blank" rel="noopener">Yahoo Finance</a>
      ${u.t !== 'aktie' ? `<a href="https://www.justetf.com/de/search.html?search=ETFS&query=${q}" target="_blank" rel="noopener">justETF</a>` : `<a href="https://www.onvista.de/suche/?searchValue=${q}" target="_blank" rel="noopener">onvista</a>`}
    </div></section>`;
  if (location.hash !== '#wert-' + s) history.replaceState(null, '', '#wert-' + s);
  zeichne(s, 0);
  if (u.t === 'aktie') window.MK.bewertung?.(s);
  histLaden(s).then(h => {
    const jahre = h ? (Date.now() - new Date(h.t[0])) / 3.156e10 : 0;
    $$('#d-zr button').forEach(b => { const t = +b.dataset.t; if (t < 0) b.hidden = t === -99 ? jahre < 1.5 : jahre < -t - 0.5 });
  });
  await verlaufLaden();
  zeichne(s, 0);
}
const zahlDE = x => x >= 1e12 ? nf(x / 1e12, 1) + ' Billionen' : x >= 1e9 ? nf(x / 1e9, 1) + ' Mrd.' : x >= 1e6 ? nf(x / 1e6, 0) + ' Mio.' : nf(x, 0);
function steckbrief(s, u) {
  const b = STB[s] || {}, w = W(s) || {}, f = [];
  if (b.se) f.push(['Branche', b.se]);
  if (b.la) f.push(['Sitz', (b.ci ? b.ci + ', ' : '') + b.la]);
  if (b.ma) f.push(['Mitarbeiter', nf(b.ma, 0)]);
  if (b.mc) f.push(['Börsenwert', zahlDE(b.mc) + ' ' + (CUR[w.c === 'GBp' ? 'GBP' : w.c] || w.c || '')]);
  if (b.ter != null) f.push(['Laufende Kosten', nf(b.ter, 2) + ' % pro Jahr']);
  if (b.vol) f.push(['Fondsvolumen', zahlDE(b.vol)]);
  if (b.fa) f.push(['Anbieter', b.fa.replace(/ - ETF$/, '')]);
  const web = safeUrl(b.web);
  if (!b.b && !f.length) return '';
  const titel = u.t === 'aktie' ? `Das macht ${u.n.replace(/\s*\(Class [A-Z]\)|, Inc\.| Inc\.| Corporation| plc/g, '')}` : 'Das steckt drin';
  return `<section class="d-sek steck"><h3>${esc(titel)}</h3>${b.b ? `<p class="steck-text">${esc(b.b)}</p>` : ''}
    ${f.length ? `<dl class="fakten">${f.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    ${u.t !== 'aktie' && (b.ter != null || b.vol) ? '<p class="hinweis">Kosten und Volumen laut Yahoo Finance bzw. Anbieter, ohne Gewähr. Verbindlich ist das Basisinformationsblatt des Anbieters.</p>' : ''}
    ${web ? `<a class="web" href="${esc(web)}" target="_blank" rel="noopener">Website des Unternehmens</a>` : ''}</section>`;
}
/* Lange Kursreihen (6 Jahre Wochen-, davor Monatskurse) in 16 Bündeln, Nummer wie bundle() in historie.py */
const HIST = {};
function histLaden(s) {
  const n = [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 16;
  if (!(n in HIST)) HIST[n] = json(`daten/hist/${n}.json`).catch(() => ({}));
  return HIST[n].then(b => {
    const h = b[s]; if (!h || !h.t.length) return null;
    if (!h.d) h.d = h.t.map(x => new Date(x * 864e5).toISOString().slice(0, 10));
    return { t: h.d, v: h.v };
  });
}
const ZR_NAME = { 22: '1 Monat', 66: '3 Monate', 130: '6 Monate', 0: '1 Jahr', '-5': '5 Jahre', '-10': '10 Jahre', '-15': '15 Jahre', '-20': '20 Jahre', '-99': 'Seit Beginn' };
let figRO;
function zeichne(s, n) {
  if (n < 0) {
    const svg = $('#d-fig');
    $$('#d-zr button').forEach(b => b.classList.toggle('an', +b.dataset.t === n));
    histLaden(s).then(h => {
      if (!h || $('#d-fig') !== svg) return;
      let v = h.t.map((t, i) => [t, h.v[i]]);
      const w = W(s); if (w?.p && w.dt > v[v.length - 1][0]) v.push([w.dt, w.p]);
      if (n !== -99) { const ab = new Date(); ab.setFullYear(ab.getFullYear() + n); const g = ab.toISOString().slice(0, 10); v = v.filter(x => x[0] >= g) }
      else if (v.length) ZR_NAME['-99'] = 'Seit ' + v[0][0].slice(0, 4);
      zeichneReihe(s, n, v);
    });
    return;
  }
  zeichneReihe(s, n, null);
}
function zeichneReihe(s, n, reihe) {
  const svg = $('#d-fig'); if (!svg) return;
  const draw = () => {
    const Wd = svg.clientWidth, H = svg.clientHeight;
    if (!VERL) { svg.innerHTML = `<text x="${Wd / 2}" y="${H / 2}" text-anchor="middle" fill="var(--ink3)" font-size="14">Verlauf wird geladen …</text>`; return }
    let v = reihe || (VERL.v[s] || []).map((x, i) => [VERL.tage[i], x]).filter(x => x[1] != null);
    if (!reihe && n) v = v.slice(-n);
    if (v.length < 2) { svg.innerHTML = `<text x="${Wd / 2}" y="${H / 2}" text-anchor="middle" fill="var(--ink3)" font-size="14">Kein Verlauf verfügbar</text>`; return }
    const ys = v.map(x => x[1]), mn = Math.min(...ys), mx = Math.max(...ys), r = (mx - mn) || 1, L = 8, R = Wd - 62, T = 12, B = H - 26;
    const X = i => L + i / (v.length - 1) * (R - L), Y = y => B - (y - mn) / r * (B - T);
    const up = ys[ys.length - 1] >= ys[0], col = up ? 'var(--up)' : 'var(--down)';
    const p = v.map((x, i) => `${X(i).toFixed(1)},${Y(x[1]).toFixed(1)}`).join(' ');
    const ticks = [mn, mn + r / 2, mx].map(y => `<line x1="${L}" x2="${R}" y1="${Y(y)}" y2="${Y(y)}" stroke="var(--line)"/><text x="${R + 8}" y="${Y(y) + 4}" fill="var(--ink3)" font-size="12">${nf(y, y >= 1000 ? 0 : 2)}</text>`).join('');
    const dt = Wd < 420 ? [0, v.length - 1] : [0, Math.floor((v.length - 1) / 2), v.length - 1];
    const dl = dt.map(i => `<text x="${X(i)}" y="${H - 6}" fill="var(--ink3)" font-size="12" text-anchor="${i === 0 ? 'start' : i === v.length - 1 ? 'end' : 'middle'}">${datumDE(v[i][0])}</text>`).join('');
    svg.innerHTML = `${ticks}
      <polygon points="${X(0)},${B} ${p} ${X(v.length - 1)},${B}" fill="${col}" fill-opacity=".07"/><polyline points="${p}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>${dl}
      <text x="${L + 2}" y="${T + 4}" fill="var(--ink2)" font-size="13">${esc(ZR_NAME[n] || '')}: <tspan fill="${col}" font-weight="600">${pc((ys[ys.length - 1] / ys[0] - 1) * 100)}</tspan></text>
      <line id="hl" y1="${T}" y2="${B}" stroke="var(--line2)" visibility="hidden"/><text id="ht" y="${T + 2}" fill="var(--ink)" font-size="13" visibility="hidden"></text>`;
    svg.onpointermove = ev => {
      const b = svg.getBoundingClientRect(), i = Math.max(0, Math.min(v.length - 1, Math.round((ev.clientX - b.left - L) / (R - L) * (v.length - 1))));
      const hl = $('#hl', svg), ht = $('#ht', svg); hl.setAttribute('x1', X(i)); hl.setAttribute('x2', X(i)); hl.setAttribute('visibility', 'visible');
      ht.textContent = `${datumDE(v[i][0])}: ${nf(v[i][1], v[i][1] >= 1000 ? 0 : 2)}`; ht.setAttribute('x', Math.min(X(i) + 6, R - 130)); ht.setAttribute('visibility', 'visible');
    };
    svg.onpointerleave = () => { $('#hl', svg)?.setAttribute('visibility', 'hidden'); $('#ht', svg)?.setAttribute('visibility', 'hidden') };
  };
  figRO?.disconnect(); figRO = new ResizeObserver(draw); figRO.observe(svg);
  $$('#d-zr button').forEach(b => { b.classList.toggle('an', +b.dataset.t === n); b.onclick = () => zeichne(s, +b.dataset.t) });
}
function detailZu() {
  $('#detail').hidden = true; document.body.style.overflow = ''; figRO?.disconnect();
  if (location.hash.startsWith('#wert-')) history.replaceState(null, '', '#' + (store.get('view', 'start')));
}

/* ---------- Suche (Schnellsuche) ---------- */
let sAkt = 0;
function sucheAuf() { $('#suche').hidden = false; $('#sq').value = ''; $('#sl').innerHTML = ''; $('#sq').focus() }
function sucheZu() { $('#suche').hidden = true }
function sucheTreffer() {
  const q = $('#sq').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const r = q.length ? LISTE.filter(u => q.every(t => (u.n + ' ' + u.s + ' ' + u.g).toLowerCase().includes(t))).slice(0, 12) : [];
  sAkt = 0;
  $('#sl').innerHTML = r.map((u, i) => { const w = W(u.s) || {}; return `<li data-s="${esc(u.s)}" class="${i ? '' : 'an'}"><span><span class="nm">${esc(u.n)}</span><span class="sub">${esc(TYP[u.t])} · ${esc(u.g)}</span>${bw(u.s)}</span><span class="pill ${kl(w.d)}">${pc(w.d)}</span></li>` }).join('');
}

/* ---------- Ansichten ---------- */
function ansicht() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('wert-')) { detail(h.slice(5)); return }
  const v = ['start', 'alle', 'unterbewertet', 'screener', 'vergleich', 'sparplan', 'depots', 'watchlist', 'erklaerungen', 'wissen'].includes(h) ? h : 'start';
  store.set('view', v);
  $$('.view').forEach(x => x.hidden = x.id !== 'v-' + v);
  document.body.dataset.v = v;
  $$('.nav a').forEach(a => a.classList.toggle('an', a.dataset.v === v));
  if (!$('#detail').hidden) { $('#detail').hidden = true; document.body.style.overflow = '' }
  if (v === 'screener') window.MK.screener?.();
  if (v === 'unterbewertet') window.MK.unterbewertet?.();
  if (v === 'vergleich') window.MK.vergleich?.();
  if (v === 'sparplan') window.MK.sparplan?.();
  if (v === 'depots') window.MK.depots?.();
  window.scrollTo({ top: 0 });
}
function alles() {
  if (!K) return;
  $('#band').innerHTML = [0, 1].map(() => K.indizes.map(i => `<span><b>${esc(i.n)}</b>${preis(i.p, i.c)} <span class="${kl(i.d)}">${pc(i.d)}</span></span>`).join('')).join('');
  start(); tabAlle(); tabWatch();
  $('#warum-alle').innerHTML = ERK.length ? ERK.map(karte).join('') : leerErk();
}
function toast(t, s) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t;
  if (s) d.onclick = () => detail(s);
  $('#toasts').append(d); setTimeout(() => d.remove(), 7000);
}

/* ---------- Ereignisse ---------- */
document.addEventListener('click', e => {
  const vg = e.target.closest('[data-vergleich],[data-sparplan]');
  if (vg) { window.MK.vorwahl = vg.dataset.vergleich ? { vergleich: vg.dataset.vergleich } : { sparplan: vg.dataset.sparplan }; detailZu(); return }
  const st = e.target.closest('[data-stern]');
  if (st) { e.stopPropagation(); const s = st.dataset.stern; umschalten(s); if (!$('#detail').hidden) detail(s); return }
  if (e.target.closest('[data-zu]')) return detailZu();
  if (e.target.closest('[data-szu]')) return sucheZu();
  const li = e.target.closest('#sl li'); if (li) { sucheZu(); return detail(li.dataset.s) }
  const z = e.target.closest('.mv,.tab tr.z,.wer'); if (z && !e.target.closest('input')) return detail(z.dataset.s);
  const zb = e.target.closest('#zeitraum button'); if (zb) { zr = zb.dataset.k; return start() }
  const rb = e.target.closest('.board .seg button'); if (rb) { richtung[rb.closest('.board').dataset.art] = rb.dataset.r; return start() }
  const tb = e.target.closest('#typ button'); if (tb) { alle.t = tb.dataset.t; alle.n = 50; $$('#typ button').forEach(b => b.classList.toggle('an', b === tb)); return tabAlle() }
  const th = e.target.closest('#tab-alle th[data-k]'); if (th) { const k = th.dataset.k; alle.ab = alle.sort === k ? !alle.ab : k !== 'n'; alle.sort = k; return tabAlle() }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#suche').hidden) sucheZu(); else if (!$('#detail').hidden) detailZu() }
  if (e.key === 'Enter' && e.target.matches('.mv')) detail(e.target.dataset.s);
  if (e.key === '/' && !e.target.matches('input,select,textarea')) { e.preventDefault(); sucheAuf() }
  if (!$('#suche').hidden && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key) && e.target.id === 'sq') {
    const li = $$('#sl li'); if (!li.length) return; e.preventDefault();
    if (e.key === 'Enter') { sucheZu(); return detail(li[sAkt].dataset.s) }
    sAkt = (sAkt + (e.key === 'ArrowDown' ? 1 : -1) + li.length) % li.length; li.forEach((x, i) => x.classList.toggle('an', i === sAkt));
  }
});
$('#suche-auf').onclick = sucheAuf;
$('#sq').oninput = sucheTreffer;
$('#q').oninput = e => { alle.q = e.target.value; alle.n = 50; tabAlle() };
$('#gruppe').onchange = e => { alle.g = e.target.value; alle.n = 50; tabAlle() };
$('#mehr').onclick = () => { alle.n += 100; tabAlle() };
document.addEventListener('change', e => {
  if (e.target.matches('[data-g]')) {
    const v = Math.min(50, Math.max(0.5, parseFloat(String(e.target.value).replace(',', '.')) || 5));
    const it = watch.liste.find(x => x.s === e.target.dataset.g); if (it) { it.g = v; speichernWatch() }
  }
});
$('#kanal-form').onsubmit = e => {
  e.preventDefault();
  kanal = $('#kanal').value.trim().replace(/[^A-Za-z0-9_-]/g, '');
  store.set('kanal', kanal); tabWatch();
  if (kanal) { watch.stand = new Date().toISOString(); store.set('watch', watch); sync() }
};
$('#browser-alarm').onclick = async () => {
  try { const p = await Notification.requestPermission(); toast(p === 'granted' ? 'Browser-Benachrichtigungen sind an, solange die Seite offen ist.' : 'Benachrichtigungen wurden nicht erlaubt.') }
  catch { toast('Dieser Browser unterstützt keine Benachrichtigungen.') }
};
window.MK = { wlRegion, $, $$, esc, nf, pc, kl, preis, W, UNI: () => UNI, STB: () => STB, LISTE: () => LISTE, VERL: () => VERL, verlaufLaden, histLaden, frisch, istWatch, watchListe: () => watch.liste, TYP, CUR, detail, json, datumDE, heuteISO, alles, toast };
window.addEventListener('hashchange', ansicht);
ansicht();
window.MK.bereit = laden(true).then(() => { if (location.hash.startsWith('#wert-')) ansicht() });
setInterval(() => { if (!document.hidden) laden(false) }, 5 * 60 * 1000);
}
