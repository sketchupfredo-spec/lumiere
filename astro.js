"use strict";
/* Lumière : nuit & ciel — mode nuit (écran rouge), calendrier du ciel (bonnes nuits, étoiles filantes, ISS),
   filé d'étoiles, empilement, ciel + premier plan, pollution lumineuse, Lune (photo, taille, lever derrière un repère).
   S'appuie sur index.html (état, BODY, lentilles…) et tools.js (sunCoords, moonCoords, moonPos, moonIllum, altAz, GC…). */

/* ================= MODE NUIT ================= */
function setNight(on) {
  document.documentElement.classList.toggle('night', on);
  store.set('night', on);
  $('btn-night').textContent = on ? '☀︎' : '🌙';
  $('btn-night').setAttribute('aria-label', on ? 'Quitter le mode nuit' : 'Mode nuit (écran rouge)');
}
$('btn-night').addEventListener('click', () => setNight(!document.documentElement.classList.contains('night')));
setNight(false); // le mode nuit s'allume tout seul dans l'onglet Nuit

/* ================= INTERFACE ================= */
const TA = 'style="font:inherit;font-size:16px;color:var(--txt);background:#11131a;border:1px solid var(--line);border-radius:10px;padding:10px;width:100%;margin-top:6px"';
$('tool-astro').querySelector('.tool-body').insertAdjacentHTML('beforeend', `
    <h3>Ciel + premier plan</h3>
    <label>Distance du premier plan (m)<input type="number" id="fg-dist" min="0.3" max="500" step="0.1" value="3" inputmode="decimal"></label>
    <div class="dof" id="fg-info"></div>
    <h3>Empilement (moins de bruit)</h3>
    <label>Nombre de photos identiques<select id="st-n"><option>1</option><option>4</option><option selected>8</option><option>16</option><option>32</option></select></label>
    <div class="dof" id="st-info"></div>
    <h3>Pollution lumineuse</h3>
    <div class="small">
      <div class="row"><span>Bortle 1–3 (montagne, campagne reculée)</span><b>Voie lactée éclatante</b></div>
      <div class="row"><span>Bortle 4 (campagne)</span><b>bien visible</b></div>
      <div class="row"><span>Bortle 5–6 (périurbain)</span><b>faible</b></div>
      <div class="row"><span>Bortle 7–9 (ville)</span><b>invisible</b></div>
    </div>
    <a id="lp-link" target="_blank" rel="noopener"><button>🗺️ Voir la carte de pollution lumineuse autour de moi</button></a>
    <p class="small mut">Éloigne-toi de 30 à 40 km des grandes villes et cadre du côté opposé à leur halo.</p>`);

$('tool-astro').insertAdjacentHTML('afterend', `
  <details class="card tool" id="tool-sky"><summary>🌠 Calendrier du ciel</summary><div class="tool-body">
    <h3 style="margin-top:0">Meilleures nuits (8 prochaines semaines)</h3>
    <div id="sky-nights"><p class="mut small">Calcul…</p></div>
    <h3>Étoiles filantes</h3>
    <div id="sky-meteors"></div>
    <h3>Passages visibles de la Station spatiale (ISS)</h3>
    <div id="iss-list"><p class="mut small" style="margin:0">Charge les passages des 5 prochains jours (nécessite le réseau).</p></div>
    <button id="btn-iss">Charger les passages de l'ISS</button>
    <p class="small mut" style="margin:6px 0 0">Orbite : CelesTrak. Calcul : satellite.js.</p>
  </div></details>

  <details class="card tool" id="tool-trails"><summary>🌀 Filé d'étoiles</summary><div class="tool-body">
    <div class="f2">
      <label>Durée totale<select id="tr-dur"><option value="30">30 min</option><option value="60" selected>1 h</option><option value="90">1 h 30</option><option value="120">2 h</option><option value="180">3 h</option><option value="240">4 h</option></select></label>
      <label>Pose de chaque photo<select id="tr-exp"><option value="15">15 s</option><option value="20">20 s</option><option value="30" selected>30 s</option></select></label>
    </div>
    <div class="result" id="tr-result">—</div>
    <div class="dof" id="tr-info"></div>
    <ul id="tr-tips"></ul>
  </div></details>

  <details class="card tool" id="tool-moon"><summary>🌕 Lune : photo et lever</summary><div class="tool-body">
    <div class="f2">
      <label>Objectif<select id="mo-lens"></select></label>
      <label>Focale<select id="mo-focal"></select></label>
    </div>
    <div class="result" id="mo-result">—</div>
    <p class="center small mut" id="mo-sub"></p>
    <div class="dof" id="mo-size"></div>
    <h3>Lever de Lune derrière un repère</h3>
    <div class="f2">
      <label>Distance du repère (km)<input type="number" id="mo-dist" min="0" step="0.1" value="5" inputmode="decimal"></label>
      <label>Hauteur au-dessus de toi (m)<input type="number" id="mo-h" min="0" step="1" value="100" inputmode="numeric"></label>
    </div>
    <p class="small mut" style="margin:6px 0 0" id="mo-angle"></p>
    <div id="mo-rises"></div>
    <ul id="mo-tips"></ul>
  </div></details>`);

/* ================= OUTILS COMMUNS ================= */
const astroLensList = () => (lenses.length ? lenses : [FALLBACK]);
function astroLens() { return astroLensList().find(x => x.id === as.lensId) || astroLensList()[0]; }
const nightStr = d => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const dur = ms => { const m = Math.round(ms / 60000); return (m >= 60 ? Math.floor(m / 60) + ' h ' : '') + String(m % 60).padStart(m >= 60 ? 2 : 1, '0') + ' min'; };
function crossTime(fn, start, minutes, step, h, rising) { // premier passage de fn(t) au-dessus (ou au-dessous) de h
  let prev = fn(start);
  for (let m = step; m <= minutes; m += step) {
    const t = new Date(start.getTime() + m * 60000), a = fn(t);
    if (rising ? (prev < h && a >= h) : (prev >= h && a < h)) return new Date(start.getTime() + (m - step + step * (h - prev) / (a - prev)) * 60000);
    prev = a;
  }
  return null;
}

/* ================= NUIT & ÉTOILES : compléments ================= */
const _renderAstroBase = renderAstro;
renderAstro = function () {
  _renderAstroBase();
  const l = astroLens(), f = as.focal || l.fmin, N = as.ap || apsFor(l, f)[0];
  const npf = (35 * N + 30 * BODY.sensorW / BODY.px * 1000) / f;
  const t = SPEEDS.filter(x => x[0] <= npf).sort((a, b) => b[0] - a[0])[0] || SPEEDS[SPEEDS.length - 1];
  // Lever du cœur de la Voie lactée
  if (lat != null) {
    const base = when || new Date(); const st = new Date(base); st.setHours(12, 0, 0, 0); if (base.getHours() < 6) st.setDate(st.getDate() - 1);
    const rise = crossTime(tt => altAz(tt, lat, lng, GC.ra, GC.dec).alt, st, 1440, 10, 0, true);
    if (rise) { const az = altAz(rise, lat, lng, GC.ra, GC.dec).az; $('as-night').insertAdjacentHTML('beforeend', `<br>Lever du cœur de la Voie lactée : <b>${hhmm(rise)}</b>, vers le ${cardinal(az)} (${Math.round(az)}°) <span class="small mut">— visible sur le cadran de l'onglet Soleil (✦)</span>`); }
  }
  // Ciel + premier plan
  const fd = Math.max(0.3, parseFloat(String($('fg-dist').value).replace(',', '.')) || 3);
  const H = dof(f, N, 1000, l).H;
  let fg;
  if (fd >= H) fg = `Hyperfocale à f/${fr(N)} : ${fmtM(H)}. Ton premier plan à ${fmtM(fd)} sera net avec la mise au point à l'<b>infini</b> : <b>une seule photo suffit</b>.`;
  else if (fd >= H / 2) fg = `Mets au point vers <b>${fmtM(H)}</b> (hyperfocale) : net de ${fmtM(H / 2)} à l'infini. Une seule photo, mais les étoiles seront un peu moins piquées qu'à l'infini.`;
  else {
    const aps = apsFor(l, f), N2 = aps.find(a => a >= 4) || aps[aps.length - 1];
    const t2 = t[0] * (N2 / N) * (N2 / N) * 2;
    fg = `Premier plan trop proche pour une seule photo (hyperfocale ${fmtM(H)}). Fais <b>deux photos</b> sans bouger le trépied :<br>① <b>Ciel</b> : mise au point à l'infini, f/${fr(N)} · ${t[1]}<br>② <b>Premier plan</b> : mise au point à ${fmtM(fd)}, f/${fr(N2)} · ${t2 > 30 ? fmtDur(t2) + ' (Bulb)' : snapSpeed(t2)[1]}, mêmes ISO<br><span class="small">Assemble-les ensuite avec un masque (Photoshop, Affinity, GIMP). Astuce : photographie le premier plan à l'heure bleue, puis le ciel une fois la nuit noire.</span>`;
  }
  $('fg-info').innerHTML = fg;
  // Empilement
  const n = +$('st-n').value, gain = 0.5 * Math.log2(n);
  $('st-info').innerHTML = n === 1 ? 'Une seule photo : pas de réduction du bruit.'
    : `${n} photos de ${t[1]} à la suite : le bruit baisse autant que si tu descendais les ISO de <b>${fr(Math.round(gain * 10) / 10)} cran${gain >= 2 ? 's' : ''}</b>.<br><span class="small">Mode d'entraînement continu ou intervalle de ${Math.ceil(t[0]) + 1} s. Empile avec <b>Sequator</b> (gratuit, Windows), <b>Siril</b> (gratuit) ou Starry Landscape Stacker (Mac) : ils alignent les étoiles qui ont bougé.</span>`;
  if (lat != null) $('lp-link').href = `https://www.lightpollutionmap.info/#zoom=9&lat=${lat.toFixed(4)}&lon=${lng.toFixed(4)}`;
};
$('fg-dist').addEventListener('input', () => renderAstro());
$('st-n').addEventListener('change', () => renderAstro());

/* ================= CALENDRIER DU CIEL ================= */
function renderSkyNights() {
  if (lat == null) { $('sky-nights').innerHTML = '<p class="mut small">Active la position (ou choisis un spot).</p>'; return; }
  const out = [];
  for (let k = 0; k < 56; k++) {
    const d = new Date(); d.setDate(d.getDate() + k); d.setHours(22, 0, 0, 0);
    const w = darkWindow(d, lat, lng);
    const ill = moonIllum(d).fraction;
    if (w.mw && w.mw.to - w.mw.from >= 45 * 60000) out.push({ d, kind: '🌌 Voie lactée', txt: `${hhmm(w.mw.from)} – ${hhmm(w.mw.to)}, vers le ${cardinal(w.mw.az)}`, ill, score: 2 });
    else if (w.dark && w.dark.to - w.dark.from >= 4 * 3600000) out.push({ d, kind: '✨ Nuit noire', txt: `${hhmm(w.dark.from)} – ${hhmm(w.dark.to)} (${dur(w.dark.to - w.dark.from)})`, ill, score: 1 });
  }
  const best = out.slice(0, 12);
  $('sky-nights').innerHTML = best.length ? best.map(o => `<div class="row"><span>${nightStr(o.d)}<br><span class="small mut">Lune ${Math.round(o.ill * 100)} %</span></span><span style="text-align:right">${o.kind}<br><span class="small mut">${o.txt}</span></span></div>`).join('')
    + (out.some(o => o.score === 2) ? '' : '<p class="small mut">Le cœur de la Voie lactée ne se voit pas la nuit à cette saison (surtout de mars à octobre) : ces nuits sans Lune restent idéales pour les étoiles et les filés.</p>')
    : '<p class="mut small">Pas de nuit vraiment noire dans les 8 semaines (Lune ou nuits trop courtes).</p>';
}
const METEORS = [
  [1, 3, 'Quadrantides', 110, 'radiant au nord-est, surtout après minuit'],
  [4, 22, 'Lyrides', 18, 'deuxième moitié de nuit'],
  [5, 6, 'Êta Aquarides', 50, 'basses sur l\'horizon en France, juste avant l\'aube'],
  [8, 12, 'Perséides', 100, 'les plus populaires : nuits douces, après minuit'],
  [10, 21, 'Orionides', 20, 'après minuit'],
  [11, 17, 'Léonides', 15, 'après minuit'],
  [12, 14, 'Géminides', 150, 'la plus riche de l\'année, dès 22 h'],
  [12, 22, 'Ursides', 10, 'radiant près de la Petite Ourse, toute la nuit']
];
function renderMeteors() {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const list = METEORS.map(m => {
    let d = new Date(now.getFullYear(), m[0] - 1, m[1], 2, 0);
    if (d < now - 86400000) d = new Date(now.getFullYear() + 1, m[0] - 1, m[1], 2, 0);
    return { d, m, ill: moonIllum(d).fraction };
  }).sort((a, b) => a.d - b.d);
  $('sky-meteors').innerHTML = list.map(o => {
    const v = o.ill < 0.3 ? '<span class="okc">Lune discrète : excellente</span>' : o.ill < 0.65 ? 'Lune moyenne' : '<span class="warn">gênée par la Lune</span>';
    const nightOf = new Date(o.d.getTime() - 86400000);
    return `<div class="row"><span><b>${o.m[2]}</b><br><span class="small mut">nuit du ${nightOf.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} au ${o.d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} · jusqu'à ~${o.m[3]}/h</span></span><span style="text-align:right" class="small">${v}<br><span class="mut">${o.m[4]}</span></span></div>`;
  }).join('') + '<p class="small mut">Photo : objectif le plus large (ton fisheye !), f/2–2,8, ISO 3200, poses de 15–20 s en rafale pendant 1 à 2 h, cadré à 45° du radiant.</p>';
}

/* ---------- ISS ---------- */
let issTle = store.get('issTle', null);
async function fetchTle() {
  try {
    const r = await fetch('https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE');
    if (r.ok) { const L = (await r.text()).trim().split(/\r?\n/).map(s => s.trim()); const i = L.findIndex(s => s.startsWith('1 ')); if (i >= 0 && L[i + 1] && L[i + 1].startsWith('2 ')) return [L[i], L[i + 1]]; }
  } catch (e) {}
  const r2 = await fetch('https://tle.ivanstanojevic.me/api/tle/25544');
  if (!r2.ok) throw new Error('tle');
  const j = await r2.json();
  return [j.line1, j.line2];
}
function sunlit(posKm, t) { // la station est-elle éclairée par le Soleil (ombre cylindrique de la Terre) ?
  const s = sunCoords(toDays(t));
  const u = [Math.cos(s.dec) * Math.cos(s.ra), Math.cos(s.dec) * Math.sin(s.ra), Math.sin(s.dec)];
  const p = [posKm.x, posKm.y, posKm.z];
  const dot = p[0] * u[0] + p[1] * u[1] + p[2] * u[2];
  if (dot > 0) return true;
  const perp = Math.hypot(p[0] - dot * u[0], p[1] - dot * u[1], p[2] - dot * u[2]);
  return perp > 6371;
}
function issPasses(tle, la, lo, days) {
  const rec = satellite.twoline2satrec(tle[0], tle[1]);
  const obs = { longitude: lo * RAD, latitude: la * RAD, height: 0.1 };
  const start = Date.now(), step = 20000, passes = [];
  let cur = null;
  for (let ms = 0; ms <= days * 86400000; ms += step) {
    const t = new Date(start + ms);
    const pv = satellite.propagate(rec, t);
    if (!pv || !pv.position) continue;
    const look = satellite.ecfToLookAngles(obs, satellite.eciToEcf(pv.position, satellite.gstime(t)));
    const el = look.elevation / RAD, az = look.azimuth / RAD;
    const vis = el >= 10 && sunPos(t, la, lo).alt < -6 && sunlit(pv.position, t);
    if (vis) {
      if (!cur) cur = { from: t, azFrom: az, max: el, azMax: az, to: t, azTo: az };
      else { cur.to = t; cur.azTo = az; if (el > cur.max) { cur.max = el; cur.azMax = az; } }
    } else if (cur) { if (cur.to - cur.from >= 60000) passes.push(cur); cur = null; }
  }
  if (cur && cur.to - cur.from >= 60000) passes.push(cur);
  return passes;
}
function renderIss() {
  if (!issTle) return;
  if (lat == null) { $('iss-list').innerHTML = '<p class="mut small">Active la position.</p>'; return; }
  const age = (Date.now() - issTle.t) / 86400000;
  let ps;
  try { ps = issPasses(issTle.lines, lat, lng, 5); } catch (e) { $('iss-list').innerHTML = '<p class="warn">Calcul impossible.</p>'; return; }
  $('iss-list').innerHTML = (ps.length ? ps.slice(0, 10).map(p => `<div class="row"><span>${nightStr(p.from)}<br><b>${hhmm(p.from)} → ${hhmm(p.to)}</b></span><span style="text-align:right">du ${cardinal(p.azFrom)} vers le ${cardinal(p.azTo)}<br><span class="small mut">max ${Math.round(p.max)}° de haut${p.max > 50 ? ' · très brillante' : ''}</span></span></div>`).join('')
    : '<p class="mut small">Aucun passage visible dans les 5 prochains jours (elle passe alors de jour ou dans l\'ombre de la Terre).</p>')
    + `<p class="small mut">Photo : trépied, f/4, ISO 400, poses de 20–30 s à la suite en visant la direction d'apparition : la station dessine un trait lumineux.${age > 7 ? ' <span class="warn">Orbite vieille de ' + Math.round(age) + ' jours : recharge-la pour plus de précision.</span>' : ''}</p>`;
}
$('btn-iss').addEventListener('click', async () => {
  if (lat == null) return alert('Active d\'abord la position (ou choisis un spot).');
  $('btn-iss').textContent = 'Chargement…';
  try { issTle = { lines: await fetchTle(), t: Date.now() }; store.set('issTle', issTle); renderIss(); }
  catch (e) { $('iss-list').innerHTML = '<p class="warn">Impossible de charger l\'orbite de l\'ISS (pas de réseau ?).</p>' + (issTle ? '' : ''); if (issTle) renderIss(); }
  $('btn-iss').textContent = 'Mettre à jour les passages';
});

/* ================= FILÉ D'ÉTOILES ================= */
function renderTrails() {
  const l = astroLens(), f = as.focal || l.fmin, aps = apsFor(l, f);
  const N = aps.find(a => a >= 2.8) || aps[0];
  const D = +$('tr-dur').value, te = +$('tr-exp').value;
  const n = Math.round(D * 60 / (te + 1));
  const isoRaw = 16000 * N * N / te / 2;
  const iso = ISOS.filter(i => i >= 200 && i <= 3200).reduce((a, b) => Math.abs(Math.log(b / isoRaw)) < Math.abs(Math.log(a / isoRaw)) ? b : a);
  const deg = 15 * D / 60;
  $('tr-result').innerHTML = `<em>${n}</em> photos · f/${fr(N)} · ${te} s · ISO ${iso}`;
  $('tr-info').innerHTML = `Les étoiles tournent de <b>${fr(Math.round(deg * 10) / 10)}°</b> autour de l'étoile Polaire (≈ ${Math.round(deg / 3.6)} % d'un cercle).` +
    (lat != null ? `<br>Pour des cercles : vise <b>plein Nord</b> (0° sur le cadran), environ <b>${Math.round(lat)}°</b> au-dessus de l'horizon (= ta latitude).` : '') +
    `<br>Intervalle : <b>${te + 1} s</b> · carte : ≈ ${fr((n * 25 / 1024).toFixed(1))} Go en RAW`;
  const tips = [
    BODY.interval === false ? `Ton ${CAM} n'a pas d'intervallomètre intégré : utilise une télécommande intervallomètre (${n} vues, ${te + 1} s).` : `Prise de vue par intervalle : ${n} vues, intervalle ${te + 1} s, pose ${te} s en mode M.`,
    'Désactive la réduction du bruit en pose longue (' + menuPath('nr') + '), sinon un trou apparaît entre chaque photo.',
    'Assemble avec <b>StarStaX</b> (gratuit, Windows/Mac) ou Sequator (mode « star trails »).',
    n > 300 ? 'Plus de 300 photos : batterie pleine, et une 2ᵉ batterie ou l\'alimentation USB.' : 'Batterie bien chargée : le froid la vide vite la nuit.',
    'Grand-angle ou fisheye recommandé. Un premier plan (arbre, maison) donne de l\'échelle.'
  ];
  $('tr-tips').innerHTML = tips.map(x => '<li>' + x + '</li>').join('');
}
$('tr-dur').addEventListener('change', renderTrails);
$('tr-exp').addEventListener('change', renderTrails);

/* ================= LUNE ================= */
let mo = Object.assign({ lensId: null, focal: null, dist: 5, h: 100 }, store.get('moonTool', {}));
function moonLens() { const L = astroLensList(); return L.find(x => x.id === mo.lensId) || L.reduce((a, b) => (b.fmax > a.fmax ? b : a)); }
function renderMoonTool() {
  const L = astroLensList(), l = moonLens();
  mo.lensId = l.id;
  const fs = l.fmax > l.fmin ? [...new Set([l.fmin, 35, 50, 70, 100, 135, 150, 200, 210, 250, 300, 350, 400, 600, l.fmax].filter(x => x >= l.fmin && x <= l.fmax))].sort((a, b) => a - b) : [l.fmin];
  if (!mo.focal || mo.focal < l.fmin || mo.focal > l.fmax) mo.focal = l.fmax;
  store.set('moonTool', mo);
  $('mo-lens').innerHTML = L.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join(''); $('mo-lens').value = l.id;
  $('mo-focal').innerHTML = fs.map(x => `<option value="${x}">${x} mm</option>`).join(''); $('mo-focal').value = String(fs.includes(mo.focal) ? mo.focal : fs[fs.length - 1]);
  const f = +$('mo-focal').value;
  const date = when || new Date();
  const ill = moonIllum(date).fraction;
  // Règle « Looney 11 » : pleine Lune = f/11 et 1/ISO ; +1 cran par phase plus fine
  const extra = ill >= 0.9 ? 0 : ill >= 0.6 ? 1 : ill >= 0.4 ? 2 : ill >= 0.15 ? 3 : 4;
  const EV = Math.log2(11 * 11 * 100) - extra; // à ISO 100
  const aps = apsFor(l, f), N = aps[nearestIdx(aps, 8, a => a)];
  let iso = 100, t = N * N / Math.pow(2, EV);
  while (t > 1 / 125 && iso < 3200) { iso *= 2; t /= 2; }
  $('mo-result').innerHTML = `f/${fr(N)} · <em>${snapSpeed(t)[1]}</em> · ISO ${iso}`;
  $('mo-sub').textContent = `Lune éclairée à ${Math.round(ill * 100)} % · point de départ (règle « Looney 11 »), à affiner avec l'histogramme`;
  // Taille dans l'image
  const ang = 2 * Math.atan(1737.4 / moonCoords(toDays(date)).dist);
  const ec = effCrop(l), sensorH = BODY.crop === 1 && ec > 1 ? 24 / ec : BODY.sensorW * (BODY.aspect || 2 / 3), pxH = BODY.px * (BODY.aspect || 2 / 3) / (BODY.crop === 1 && ec > 1 ? BODY.apsCrop : 1);
  const mm = f * ang, frac = mm / sensorH, px = Math.round(frac * pxH);
  const fFill = Math.round(sensorH / 3 / ang);
  $('mo-size').innerHTML = `À ${f} mm, la Lune mesure <b>≈ ${px} pixels</b> de diamètre, soit <b>${fr(Math.round(frac * 1000) / 10)} %</b> de la hauteur de l'image.<br><span class="small">Pour qu'elle remplisse un tiers de la hauteur, il faudrait ≈ ${fFill} mm : ${f < fFill ? 'recadre ensuite, ou' : ''} compose-la avec un paysage pour lui donner de l'importance.</span>`;
  // Lever derrière un repère
  const dist = Math.max(0.05, +mo.dist || 5), h = Math.max(0, +mo.h || 0);
  const angH = Math.atan(h / (dist * 1000)) / RAD;
  $('mo-dist').value = mo.dist; $('mo-h').value = mo.h;
  $('mo-angle').textContent = `Le sommet du repère est à ${fr(angH.toFixed(1))}° au-dessus de l'horizon : la Lune y apparaît un peu après son lever astronomique.`;
  if (lat == null) { $('mo-rises').innerHTML = '<p class="mut small">Active la position (ou choisis un spot) pour les heures de lever.</p>'; }
  else {
    const rows = [];
    for (let k = 0; k < 10; k++) {
      const d0 = new Date(date); d0.setDate(d0.getDate() + k); d0.setHours(0, 0, 0, 0);
      const tr = crossTime(tt => moonPos(tt, lat, lng).alt, d0, 1440, 5, angH, true);
      if (!tr) continue;
      const az = moonPos(tr, lat, lng).az, il = moonIllum(tr).fraction, sa = sunPos(tr, lat, lng).alt;
      const ideal = il > 0.85 && sa < 4 && sa > -8;
      rows.push(`<div class="row"><span>${nightStr(tr)}<br><b>${hhmm(tr)}</b></span><span style="text-align:right">vers ${Math.round(az)}° (${cardinal(az)})<br><span class="small mut">Lune ${Math.round(il * 100)} %${ideal ? ' · <span class="okc">🌅 idéal : au crépuscule</span>' : ''}</span></span></div>`);
    }
    $('mo-rises').innerHTML = rows.join('') + '<p class="small mut">Avec la boussole de l\'onglet Soleil, aligne ton repère sur cette direction. Les meilleurs levers : pleine Lune au crépuscule, quand le paysage est encore éclairé.</p>';
  }
  $('mo-tips').innerHTML = [
    'Trépied, mise au point manuelle sur le bord de la Lune (loupe), retardateur 2 s.',
    'Même sur trépied, reste à 1/125 s ou plus rapide : la Lune bouge vite au téléobjectif.',
    'Mesure spot ou expose « à droite » sans brûler : la Lune est un sujet très lumineux sur fond noir.',
    'Juste après son lever, elle est orange et paraît énorme à côté d\'un repère : c\'est le moment à viser.'
  ].map(x => '<li>' + x + '</li>').join('');
}
$('mo-lens').addEventListener('change', e => { mo.lensId = e.target.value; mo.focal = null; renderMoonTool(); });
$('mo-focal').addEventListener('change', e => { mo.focal = +e.target.value; renderMoonTool(); });
$('mo-dist').addEventListener('input', e => { mo.dist = parseFloat(String(e.target.value).replace(',', '.')) || 0; renderMoonTool(); });
$('mo-h').addEventListener('input', e => { mo.h = parseFloat(String(e.target.value).replace(',', '.')) || 0; renderMoonTool(); });

/* ================= DÉMARRAGE (calculs à l'ouverture des sections) ================= */
/* Tout regrouper dans un seul outil « Nuit & étoiles » avec 4 onglets */
(function mergeNightTools() {
  const body = $('tool-astro').querySelector('.tool-body');
  const set = document.createElement('div'); set.id = 'pane-set';
  while (body.firstChild) set.appendChild(body.firstChild);
  body.insertAdjacentHTML('afterbegin', `<div class="seg" id="astro-seg" style="margin-bottom:12px"><button data-p="set">Réglages</button><button data-p="cal">Calendrier</button><button data-p="trails">Filé</button><button data-p="moon">Lune</button></div>
    <button id="btn-night2" hidden style="margin:0 0 12px">🌙 Mode nuit (écran rouge)</button>`);
  body.appendChild(set);
  [['tool-sky', 'cal'], ['tool-trails', 'trails'], ['tool-moon', 'moon']].forEach(([id, p]) => {
    const d = $(id), tb = d.querySelector('.tool-body');
    tb.id = 'pane-' + p; tb.classList.remove('tool-body'); tb.hidden = true;
    body.appendChild(tb); d.remove();
  });
  $('tool-astro').querySelector('summary').textContent = '🌌 Nuit & étoiles';
})();
function showAstroPane(p) {
  store.set('astroPane', p);
  document.querySelectorAll('#astro-seg button').forEach(b => b.classList.toggle('on', b.dataset.p === p));
  ['set', 'cal', 'trails', 'moon'].forEach(k => { $('pane-' + k).hidden = k !== p; });
  if (p === 'set') renderAstro();
  if (p === 'cal') { renderSkyNights(); renderMeteors(); renderIss(); }
  if (p === 'trails') renderTrails();
  if (p === 'moon') renderMoonTool();
}
document.querySelectorAll('#astro-seg button').forEach(b => b.addEventListener('click', () => showAstroPane(b.dataset.p)));
$('btn-night2').addEventListener('click', () => setNight(!document.documentElement.classList.contains('night')));
const _setNightBase = setNight;
setNight = function (on) { _setNightBase(on); $('btn-night2').textContent = on ? '☀︎ Quitter le mode nuit' : '🌙 Mode nuit (écran rouge)'; };
setNight(false); // le mode nuit s'allume tout seul dans l'onglet Nuit
$('tool-astro').addEventListener('toggle', e => { if (e.target.open) showAstroPane(store.get('astroPane', 'set')); });
showAstroPane(store.get('astroPane', 'set'));
renderAstro();
