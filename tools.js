"use strict";
/* Lumière : outils complémentaires (Lune, météo, spots, nuit & étoiles, pose longue, timelapse,
   balance des blancs, carnet, aide-mémoire). S'appuie sur les fonctions et l'état de index.html. */

/* ================= ASTRONOMIE : LUNE ET VOIE LACTÉE ================= */
const OBL = RAD * 23.4397;
const toDays = date => date.valueOf() / DAY - 0.5 + 2440588 - 2451545;
function raDec(l, b) {
  return {
    ra: Math.atan2(Math.sin(l) * Math.cos(OBL) - Math.tan(b) * Math.sin(OBL), Math.cos(l)),
    dec: Math.asin(Math.sin(b) * Math.cos(OBL) + Math.cos(b) * Math.sin(OBL) * Math.sin(l))
  };
}
function sunCoords(d) {
  const M = RAD * (357.5291 + 0.98560028 * d);
  const C = RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  return raDec(M + C + RAD * 102.9372 + Math.PI, 0);
}
function moonCoords(d) {
  const L = RAD * (218.316 + 13.176396 * d), M = RAD * (134.963 + 13.064993 * d), F = RAD * (93.272 + 13.229350 * d);
  const c = raDec(L + RAD * 6.289 * Math.sin(M), RAD * 5.128 * Math.sin(F));
  c.dist = 385001 - 20905 * Math.cos(M);
  return c;
}
function altAz(date, la, lo, ra, dec) {
  const phi = RAD * la, H = RAD * (280.16 + 360.9856235 * toDays(date)) + RAD * lo - ra;
  const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi));
  return { alt: alt / RAD, az: ((az / RAD + 180) % 360 + 360) % 360 };
}
function moonPos(date, la, lo) { const c = moonCoords(toDays(date)); return altAz(date, la, lo, c.ra, c.dec); }
function moonIllum(date) {
  const d = toDays(date), s = sunCoords(d), m = moonCoords(d), sdist = 149598000;
  const phi = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra));
  const inc = Math.atan2(sdist * Math.sin(phi), m.dist - sdist * Math.cos(phi));
  const angle = Math.atan2(Math.cos(s.dec) * Math.sin(s.ra - m.ra), Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra));
  return { fraction: (1 + Math.cos(inc)) / 2, phase: 0.5 + 0.5 * inc * (angle < 0 ? -1 : 1) / Math.PI };
}
function phaseName(p) {
  if (p < 0.03 || p > 0.97) return ['🌑', 'Nouvelle lune'];
  if (p < 0.22) return ['🌒', 'Premier croissant'];
  if (p < 0.28) return ['🌓', 'Premier quartier'];
  if (p < 0.47) return ['🌔', 'Gibbeuse croissante'];
  if (p < 0.53) return ['🌕', 'Pleine lune'];
  if (p < 0.72) return ['🌖', 'Gibbeuse décroissante'];
  if (p < 0.78) return ['🌗', 'Dernier quartier'];
  return ['🌘', 'Dernier croissant'];
}
// Lever / coucher de la Lune pour la journée (balayage par pas de 10 min)
function moonRiseSet(date, la, lo) {
  const start = new Date(date); start.setHours(0, 0, 0, 0);
  const h = 0.133, out = {};
  let prev = moonPos(start, la, lo).alt;
  for (let m = 10; m <= 1440; m += 10) {
    const t = new Date(start.getTime() + m * 60000), a = moonPos(t, la, lo).alt;
    if ((prev < h) !== (a < h)) {
      const k = a > prev ? 'rise' : 'set';
      if (!out[k]) out[k] = new Date(start.getTime() + (m - 10 + 10 * (h - prev) / (a - prev)) * 60000);
    }
    prev = a;
  }
  return out;
}
// Prochaines pleine et nouvelle lunes
function nextPhases(date) {
  let prev = moonIllum(date).phase, full = null, nw = null;
  for (let hh = 1; hh <= 24 * 31 && !(full && nw); hh++) {
    const t = new Date(date.getTime() + hh * 3600000), p = moonIllum(t).phase;
    if (!full && prev < 0.5 && p >= 0.5) full = t;
    if (!nw && prev > 0.9 && p < 0.1) nw = t;
    prev = p;
  }
  return { full, nw };
}
// Fenêtre de nuit noire (soleil < −18°) sans Lune gênante, et Voie lactée (centre galactique)
const GC = { ra: 266.405 * RAD, dec: -29.008 * RAD };
function darkWindow(date, la, lo) {
  const start = new Date(date); start.setHours(12, 0, 0, 0);
  if (date.getHours() < 6) start.setDate(start.getDate() - 1); // en pleine nuit : la nuit en cours ; sinon : la nuit qui vient
  let dark = null, mw = null, astroDark = null;
  for (let m = 0; m <= 1440; m += 5) {
    const t = new Date(start.getTime() + m * 60000);
    const sAlt = sunPos(t, la, lo).alt;
    if (sAlt >= -18) continue;
    if (!astroDark) astroDark = { from: t, to: t }; else astroDark.to = t;
    const mAlt = moonPos(t, la, lo).alt, fr_ = moonIllum(t).fraction;
    const ok = mAlt < 0 || fr_ < 0.15;
    if (ok) { if (!dark) dark = { from: t, to: t }; else if (t - dark.to <= 5 * 60000) dark.to = t; }
    const g = altAz(t, la, lo, GC.ra, GC.dec);
    if (ok && g.alt > 10) { if (!mw) mw = { from: t, to: t, az: g.az, alt: g.alt }; else if (t - mw.to <= 5 * 60000) { mw.to = t; if (g.alt > mw.alt) { mw.alt = g.alt; mw.az = g.az; } } }
  }
  return { astroDark, dark, mw };
}
const dayLbl = d => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

function renderMoon() {
  if (lat == null) return;
  const date = when || new Date();
  const il = moonIllum(date), ph = phaseName(il.phase), mp = moonPos(date, lat, lng);
  const rs = moonRiseSet(date, lat, lng), np = nextPhases(date);
  $('moon-info').innerHTML = `
    <div class="row"><span style="font-size:30px">${ph[0]}</span><div style="text-align:right"><b>${ph[1]}</b><br><span class="small mut">éclairée à ${Math.round(il.fraction * 100)} %</span></div></div>
    <div class="row"><span>Position</span><b>${mp.alt >= 0 ? Math.round(mp.alt) + '° de haut · ' + Math.round(mp.az) + '° ' + cardinal(mp.az) : 'sous l\'horizon'}</b></div>
    <div class="row"><span>Lever · coucher</span><b>${hhmm(rs.rise)} · ${hhmm(rs.set)}</b></div>
    <div class="row"><span>Prochaine pleine lune</span><b>${np.full ? dayLbl(np.full) : '—'}</b></div>
    <div class="row"><span>Prochaine nouvelle lune</span><b>${np.nw ? dayLbl(np.nw) : '—'}</b></div>
    <p class="small mut" style="margin:6px 0 0">${il.fraction > 0.6 ? 'Lune brillante : idéale pour photographier la Lune ou des paysages nocturnes éclairés, mauvaise pour les étoiles.' : il.fraction < 0.2 ? 'Lune discrète : bonne période pour les étoiles et la Voie lactée.' : 'Lune moyenne : pour les étoiles, sors quand elle est couchée.'}</p>`;
}

/* ================= MES SPOTS ================= */
let spots = store.get('spots', []);
function useSpot(sp) {
  activeSpot = sp;
  if (sp) { lat = sp.lat; lng = sp.lng; }
  else { const s = store.get('loc', null); if (s) { lat = s.lat; lng = s.lng; } }
  eventsCache.key = ''; dirty = true;
  $('spot-banner').hidden = !sp;
  if (sp) $('spot-banner-name').textContent = sp.name;
  renderMoon(); renderAstro(); renderWeather();
  window.scrollTo(0, 0);
}
function renderSpots() {
  $('spot-list').innerHTML = spots.length ? spots.map((sp, i) => `
    <div class="row"><div><b>${esc(sp.name)}</b><br><span class="small mut">${sp.lat.toFixed(4)}, ${sp.lng.toFixed(4)}${sp.note ? ' · ' + esc(sp.note) : ''}</span>
      <br><a class="small" style="color:var(--acc)" href="https://maps.apple.com/?ll=${sp.lat},${sp.lng}&q=${encodeURIComponent(sp.name)}" target="_blank" rel="noopener">Ouvrir dans Plans</a></div>
      <div style="display:flex;flex-direction:column;gap:6px"><button class="del" style="background:#2f3340;color:var(--acc)" data-use="${i}">Utiliser</button><button class="del" data-del="${i}">Suppr.</button></div></div>`).join('')
    : '<p class="mut small" style="margin:0">Aucun spot enregistré.</p>';
  document.querySelectorAll('[data-use]').forEach(b => b.addEventListener('click', () => useSpot(spots[+b.dataset.use])));
  document.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
    const sp = spots[+b.dataset.del];
    if (confirm('Supprimer le spot « ' + sp.name + ' » ?')) { spots.splice(+b.dataset.del, 1); store.set('spots', spots); if (activeSpot === sp) useSpot(null); renderSpots(); }
  }));
}
function addSpot(la, lo) {
  const name = (prompt('Nom du spot ?', 'Spot ' + (spots.length + 1)) || '').trim();
  if (!name) return;
  const note = (prompt('Une note (facultatif) : orientation, accès, meilleure heure…', '') || '').trim();
  spots.push({ name, note, lat: la, lng: lo }); store.set('spots', spots); renderSpots();
}
$('btn-spot-here').addEventListener('click', () => {
  if (!('geolocation' in navigator)) return alert('Géolocalisation indisponible.');
  navigator.geolocation.getCurrentPosition(p => addSpot(p.coords.latitude, p.coords.longitude),
    () => alert('Position indisponible : active la localisation pour l\'app.'), { enableHighAccuracy: true, timeout: 15000 });
});
$('btn-spot-coords').addEventListener('click', () => {
  const m = $('spot-coords').value.replace(/[^\d.,\-\s]/g, ' ').match(/(-?\d+(?:\.\d+)?)[\s,;]+(-?\d+(?:\.\d+)?)/);
  if (!m) return alert('Format attendu : 48.8584, 2.2945');
  const la = +m[1], lo = +m[2];
  if (Math.abs(la) > 90 || Math.abs(lo) > 180) return alert('Coordonnées invalides.');
  addSpot(la, lo); $('spot-coords').value = '';
});
$('spot-back').addEventListener('click', () => useSpot(null));
window.onLocationUpdate = () => { renderMoon(); renderAstro(); };

/* ================= MÉTÉO (Open-Meteo) ================= */
let wx = store.get('wx', null);
function wxVerdict(h) {
  if (!h) return ['—', ''];
  if (h.pp >= 60) return ['🌧️', 'Pluie probable'];
  if (h.low >= 70) return ['☁️', 'Ciel bouché par des nuages bas : peu de couleurs'];
  if ((h.high + h.mid) >= 25 && h.low < 40 && h.total < 85) return ['🔥', 'Prometteur : nuages hauts qui peuvent s\'embraser'];
  if (h.total < 15) return ['☀️', 'Dégagé : belle lumière, ciel sans nuages'];
  return ['⛅', 'Mitigé'];
}
function wxAt(t) {
  if (!wx || !t) return null;
  const k = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0') + 'T' + String(t.getHours() + (t.getMinutes() >= 30 ? 1 : 0)).padStart(2, '0') + ':00';
  const i = wx.hourly.time.indexOf(k);
  if (i < 0) return null;
  const H = wx.hourly;
  return { total: H.cloud_cover[i], low: H.cloud_cover_low[i], mid: H.cloud_cover_mid[i], high: H.cloud_cover_high[i], pp: H.precipitation_probability ? (H.precipitation_probability[i] || 0) : 0 };
}
function renderWeather() {
  if (!wx) return;
  if (lat == null || Math.abs(wx.lat - lat) > 0.1 || Math.abs(wx.lng - lng) > 0.1) {
    $('wx-info').innerHTML = '<p class="mut small" style="margin:0">Prévisions pour un autre lieu : recharge-les.</p>'; return;
  }
  const line = (lbl, t) => { const h = wxAt(t); const v = wxVerdict(h); return h ? `<div class="row" style="align-items:flex-start"><span>${lbl} <span class="small mut">${hhmm(t)}</span></span><span style="text-align:right">${v[0]} ${v[1]}<br><span class="small mut">bas ${h.low} % · moyens ${h.mid} % · hauts ${h.high} %${h.pp ? ' · pluie ' + h.pp + ' %' : ''}</span></span></div>` : ''; };
  let html = '';
  for (let k = 0; k < 3; k++) {
    const day = new Date(); day.setDate(day.getDate() + k); day.setHours(12, 0, 0, 0);
    const ev = dayEvents(day, lat, lng);
    const night = new Date(day); night.setHours(23, 0, 0, 0);
    const hn = wxAt(night);
    html += `<div class="wx-day"><b>${k === 0 ? 'Aujourd\'hui' : k === 1 ? 'Demain' : dayLbl(day)}</b>` +
      line('🌅 Lever', ev['up-0.833']) + line('🌇 Coucher', ev['down-0.833']) +
      (hn ? `<div class="row"><span>🌌 Nuit <span class="small mut">23:00</span></span><span>${hn.total < 20 ? '✨ Ciel dégagé pour les étoiles' : hn.total < 50 ? '⛅ Partiellement couvert' : '☁️ Couvert'} <span class="small mut">(${hn.total} %)</span></span></div>` : '') + '</div>';
  }
  const age = Math.round((Date.now() - wx.t) / 60000);
  $('wx-info').innerHTML = html + `<p class="small mut" style="margin:6px 0 0">Mis à jour il y a ${age < 60 ? age + ' min' : Math.round(age / 60) + ' h'}.</p>`;
}
const WX_FIELDS = 'cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,precipitation_probability,precipitation,weather_code,shortwave_radiation,wind_speed_10m,wind_gusts_10m,snow_depth,visibility';
async function fetchWx() {
  if (lat == null) return false;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&hourly=${WX_FIELDS}&timezone=auto&forecast_days=3`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status);
  const j = await r.json();
  wx = { lat, lng, t: Date.now(), hourly: j.hourly };
  store.set('wx', wx);
  renderWeather();
  if (window.syncAutoLight) window.syncAutoLight();
  return true;
}
$('btn-wx').addEventListener('click', async () => {
  if (lat == null) return alert('Active d\'abord la position (ou choisis un spot).');
  $('btn-wx').textContent = 'Chargement…';
  try { await fetchWx(); } catch (e) {
    $('wx-info').innerHTML = '<p class="warn">Impossible de charger la météo (pas de réseau ?).</p>';
  }
  $('btn-wx').textContent = 'Mettre à jour les prévisions';
});

/* ================= NUIT & ÉTOILES ================= */
const PITCH = BODY.sensorW / BODY.px * 1000; // taille d'un pixel du boîtier, en µm
let as = Object.assign({ lensId: 'my-7a6', ap: null, focal: null }, store.get('astro', {}));
function renderAstro() {
  const list = lenses.length ? lenses : [FALLBACK];
  const l = list.find(x => x.id === as.lensId) || list.reduce((a, b) => (b.fmin < a.fmin ? b : a));
  as.lensId = l.id;
  if (as.focal == null || as.focal < l.fmin || as.focal > l.fmax) as.focal = l.fmin;
  const f = as.focal, aps = apsFor(l, f);
  if (as.ap == null || !aps.some(a => Math.abs(a - as.ap) < 0.01)) as.ap = aps[0];
  store.set('astro', as);
  $('as-lens').innerHTML = list.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join(''); $('as-lens').value = l.id;
  $('as-ap').innerHTML = aps.filter(a => a <= 5.6).map(a => `<option value="${a}">f/${fr(a)}</option>`).join('') || `<option value="${aps[0]}">f/${fr(aps[0])}</option>`;
  $('as-ap').value = String(as.ap);
  $('as-focal-box').hidden = l.fmax <= l.fmin;
  const fr_ = $('as-focal'); fr_.min = l.fmin; fr_.max = l.fmax; fr_.value = f;
  $('as-focal-val').textContent = f + ' mm (≈ ' + Math.round(f * effCrop(l)) + ' mm équiv.)';
  const N = as.ap;
  const npf = (35 * N + 30 * PITCH) / f;      // règle NPF : étoiles ponctuelles
  const r500 = 500 / (f * effCrop(l));               // ancienne règle des 500, pour comparaison
  const t = SPEEDS.filter(x => x[0] <= npf).sort((a, b) => b[0] - a[0])[0] || SPEEDS[SPEEDS.length - 1];
  const isoRaw = 16000 * N * N / t[0];        // point de départ pour un ciel noir
  const iso = ISOS.filter(i => i >= 800 && i <= 12800).reduce((a, b) => Math.abs(Math.log(b / isoRaw)) < Math.abs(Math.log(a / isoRaw)) ? b : a);
  $('as-result').innerHTML = `f/${fr(N)} · <em>${t[1]}</em> · ISO ${iso}`;
  $('as-sub').textContent = `Pose max sans traînée d'étoiles : ${fr(npf.toFixed(1))} s (règle NPF) · règle des 500 : ${Math.round(r500)} s`;
  let night = '<p class="mut small" style="margin:0">Active la position pour connaître la meilleure fenêtre de nuit.</p>';
  if (lat != null) {
    const w = darkWindow(when || new Date(), lat, lng);
    const ill = moonIllum(when || new Date());
    night = w.astroDark ? `Nuit noire : <b>${hhmm(w.astroDark.from)} – ${hhmm(w.astroDark.to)}</b>` : 'Pas de nuit noire complète (été ou haute latitude).';
    night += `<br>Sans Lune gênante : <b>${w.dark ? hhmm(w.dark.from) + ' – ' + hhmm(w.dark.to) : 'aucune fenêtre cette nuit'}</b> <span class="small mut">(Lune à ${Math.round(ill.fraction * 100)} %)</span>`;
    night += `<br>Cœur de la Voie lactée : <b>${w.mw ? hhmm(w.mw.from) + ' – ' + hhmm(w.mw.to) + ', vers le ' + cardinal(w.mw.az) + ' (' + Math.round(w.mw.alt) + '° max)' : 'pas visible cette nuit'}</b>`;
    if (!w.mw) night += '<br><span class="small mut">Sous nos latitudes, il se voit surtout de mars à octobre.</span>';
  }
  $('as-night').innerHTML = night;
  const tips = [];
  if (l.mf) tips.push('Mise au point manuelle : grossis l\'image (loupe MF) sur une étoile brillante et tourne la bague jusqu\'à ce qu\'elle soit un point minuscule. Le repère ∞ n\'est pas toujours exact.');
  else tips.push('Passe en <b>MF</b>, grossis l\'image sur une étoile brillante et règle-la au plus net ; l\'AF ne fonctionne pas dans le noir.');
  if (l.fmax <= 8) tips.push('Fisheye : idéal pour la Voie lactée en arche et un premier plan (arbre, rocher) éclairé doucement à la lampe.');
  tips.push('Trépied + retardateur 2 s' + (l.oss || BODY.ibis ? ', et coupe le SteadyShot.' : '.'));
  tips.push('RAW, balance des blancs vers 3800–4200 K pour un ciel bleu nuit.');
  tips.push('Commence avec ces réglages, puis vérifie l\'histogramme : la bosse doit être au premier tiers. Trop sombre → monte les ISO.');
  tips.push('La réduction du bruit en pose longue (' + menuPath('nr') + ') double le temps d\'attente : désactive-la si tu enchaînes les photos.');
  $('as-tips').innerHTML = tips.map(x => '<li>' + x + '</li>').join('');
}
$('as-lens').addEventListener('change', e => { as.lensId = e.target.value; as.focal = null; as.ap = null; renderAstro(); });
$('as-ap').addEventListener('change', e => { as.ap = +e.target.value; renderAstro(); });
$('as-focal').addEventListener('input', e => { as.focal = +e.target.value; renderAstro(); });

/* ================= POSE LONGUE ND + CHRONO ================= */
const NDS = [[0, 'Aucun'], [1, 'ND2 (1 cran)'], [2, 'ND4 (2 crans)'], [3, 'ND8 (3 crans)'], [4, 'ND16 (4 crans)'], [5, 'ND32 (5 crans)'], [6, 'ND64 (6 crans)'], [8.64, 'ND400 (8⅔ crans)'], [10, 'ND1000 (10 crans)']];
let nd = Object.assign({ base: 1 / 125, a: myFilters.vnd ? 'v3' : 3, b: 0 }, store.get('nd', {}));
$('nd-base').innerHTML = SPEEDS.map((x, i) => `<option value="${i}">${x[1]}</option>`).join('');
// Valeurs : nombre = ND fixe (crans) ; « v3 » = mon ND variable à 3 crans ; « c » = mon polariseur
const ndStops = v => v === 'c' ? myFilters.cplLoss : String(v).charAt(0) === 'v' ? +String(v).slice(1) : +v;
function buildNDOptions() {
  const mine = (myFilters.vnd ? `<optgroup label="Mon ND variable 2–400">${VND_POS.map(p => `<option value="v${p[0]}">ND variable sur ${p[1]} (${fr(Math.round(p[0] * 10) / 10)} cran${p[0] > 1 ? 's' : ''})</option>`).join('')}</optgroup>` : '')
    + (myFilters.cpl ? `<optgroup label="Mon polariseur"><option value="c">Polariseur CPL (≈ ${fr(myFilters.cplLoss)} cran)</option></optgroup>` : '');
  const fixed = NDS.filter(x => x[0] > 0).map(x => `<option value="${x[0]}">${x[1]}</option>`).join('');
  const html = '<option value="0">Aucun</option>' + mine + (mine ? `<optgroup label="ND fixes">${fixed}</optgroup>` : fixed);
  $('nd-1').innerHTML = $('nd-2').innerHTML = html;
  const ok = v => [...$('nd-1').options].some(o => o.value === String(v));
  if (!ok(nd.a)) nd.a = myFilters.vnd ? 'v3' : 3;
  if (!ok(nd.b)) nd.b = 0;
  renderND();
}
// (buildNDOptions est une fonction globale : l'onglet Matériel l'appelle quand les filtres changent)
const fmtDur = sec => sec < 60 ? fr(sec < 10 ? Math.round(sec * 10) / 10 : Math.round(sec)) + ' s' : Math.floor(sec / 60) + ' min' + (Math.round(sec % 60) ? ' ' + Math.round(sec % 60) + ' s' : '');
let ndTotal = 0;
function renderND() {
  store.set('nd', nd);
  $('nd-base').value = String(nearestIdx(SPEEDS, nd.base, x => x[0]));
  $('nd-1').value = String(nd.a); $('nd-2').value = String(nd.b);
  const stops = ndStops(nd.a) + ndStops(nd.b), t = nd.base * Math.pow(2, stops);
  ndTotal = t;
  let sub;
  if (t <= 30 * 1.1) { const sp = snapSpeed(t); $('nd-result').innerHTML = `<em>${sp[1]}</em>` + (Math.abs(Math.log2(sp[0] / t)) > 0.15 ? ` <span class="small mut">(exact : ${fmtDur(t)})</span>` : ''); sub = 'Réglable directement sur ton ' + CAM + ' (mode M).'; }
  else { $('nd-result').innerHTML = `<em>${fmtDur(t)}</em>`; sub = 'Plus de 30 s : mode M, vitesse sur « BULB », et chronomètre ci-dessous.'; }
  $('nd-sub').textContent = `${fr(Math.round(stops * 10) / 10)} crans de filtre · ` + sub;
  if (!ndTimer) $('nd-timer').textContent = fmtClock(t);
  const isV = v => String(v).charAt(0) === 'v', isC = v => v === 'c';
  const extraTips = [];
  if ((isV(nd.a) || isV(nd.b)) && (isC(nd.a) || isC(nd.b))) extraTips.push('<b>N\'empile pas</b> le ND variable et le polariseur : un ND variable est déjà fait de deux polariseurs, le résultat devient imprévisible (taches, croix). Utilise le ND variable seul.');
  if ((isV(nd.a) && ndStops(nd.a) >= 7) || (isV(nd.b) && ndStops(nd.b) >= 7)) extraTips.push('ND variable vers le maximum : une <b>croix sombre en « X »</b> peut apparaître, surtout au grand-angle. Si tu la vois, reviens d\'un ou deux crans ou zoome un peu.');
  if (isV(nd.a) || isV(nd.b)) extraTips.push('Les valeurs gravées d\'un ND variable sont approximatives : vérifie l\'histogramme et ajuste la pose.');
  if (isC(nd.a) || isC(nd.b)) extraTips.push('Polariseur : tourne-le avant de déclencher pour enlever les reflets sur l\'eau ou foncer le ciel.');
  $('nd-tips').innerHTML = extraTips.map(x => '<li>' + x + '</li>').join('') + [
    'Fais la mise au point et le cadrage <b>avant</b> de visser le filtre, puis passe en MF : l\'AF peine à travers un ND foncé.',
    'Trépied, retardateur 2 s ou télécommande, et SteadyShot coupé.',
    'En BULB, il faut garder le déclencheur enfoncé : une télécommande avec verrouillage est bien plus pratique.',
    'Le temps réel peut varier un peu selon la qualité du filtre : vérifie l\'histogramme et ajuste.'
  ].map(x => '<li>' + x + '</li>').join('');
}
const fmtClock = sec => { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
let ndTimer = null, ndEnd = 0, wakeLock = null, actx = null;
function beep(freq, dur) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = freq; o.connect(g); g.connect(actx.destination);
    g.gain.setValueAtTime(0.25, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
    o.start(); o.stop(actx.currentTime + dur);
  } catch (e) {}
}
let lastBeep = -1;
function stopTimer(done) {
  clearInterval(ndTimer); ndTimer = null;
  if (wakeLock) { try { wakeLock.release(); } catch (e) {} wakeLock = null; }
  $('nd-start').textContent = '▶︎ Démarrer le chrono';
  if (done) { $('nd-timer').textContent = '✓ Relâche !'; beep(1320, 0.6); setTimeout(() => beep(1320, 0.6), 700); }
  else renderND();
}
$('nd-start').addEventListener('click', async () => {
  if (ndTimer) return;
  beep(880, 0.15); // débloque le son sur iPhone (geste utilisateur)
  try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) {}
  ndEnd = Date.now() + ndTotal * 1000; lastBeep = -1;
  $('nd-start').textContent = '⏱ En cours…';
  ndTimer = setInterval(() => {
    const left = (ndEnd - Date.now()) / 1000;
    if (left <= 0) return stopTimer(true);
    $('nd-timer').textContent = fmtClock(left);
    const s = Math.ceil(left);
    if (s <= 3 && s !== lastBeep) { lastBeep = s; beep(660, 0.12); }
  }, 200);
});
$('nd-stop').addEventListener('click', () => stopTimer(false));
$('nd-base').addEventListener('change', e => { nd.base = SPEEDS[+e.target.value][0]; renderND(); });
$('nd-1').addEventListener('change', e => { const v = e.target.value; nd.a = /^[vc]/.test(v) ? v : +v; renderND(); });
$('nd-2').addEventListener('change', e => { const v = e.target.value; nd.b = /^[vc]/.test(v) ? v : +v; renderND(); });

/* ================= TIMELAPSE ================= */
function renderTL() {
  const ev = Math.max(1, +$('tl-event').value || 60), vid = Math.max(1, +$('tl-video').value || 10), fps = +$('tl-fps').value;
  let shots = Math.round(vid * fps);
  let iv = ev * 60 / shots;
  const warns = [];
  const internal = BODY.interval !== false;
  if (iv < 1) { warns.push('Intervalle minimal : 1 s. La vidéo sera plus courte, ou allonge la durée de la scène.'); iv = 1; shots = Math.round(ev * 60); }
  if (iv > 60 && internal && BODY.brand === 'Sony') { warns.push('La fonction intervalle des Sony va jusqu\'à 60 s : fais une vidéo plus longue ou une scène plus courte.'); iv = 60; shots = Math.round(ev); }
  if (shots > 9999 && internal) { warns.push('Maximum 9999 photos par série.'); shots = 9999; }
  const ivR = Math.round(iv);
  const realVid = shots / fps;
  $('tl-result').innerHTML = `<em>${ivR} s</em> · ${shots} photos`;
  const gbRaw = shots * 25 / 1024, gbJpg = shots * 8 / 1024;
  $('tl-info').innerHTML = `Vidéo obtenue : <b>${fmtDur(realVid)}</b> à ${fps} i/s<br>Espace sur la carte : ≈ <b>${fr(gbJpg.toFixed(1))} Go</b> en JPEG, ≈ <b>${fr(gbRaw.toFixed(1))} Go</b> en RAW<br>Vitesse conseillée : environ <b>${snapSpeed(Math.max(1 / 4000, ivR / 2))[1]}</b> pour un mouvement fluide (un filtre ND aide en plein jour)` +
    warns.map(w => `<p class="warn" style="margin:6px 0 0">⚠️ ${w}</p>`).join('');
  $('tl-tips').innerHTML = [
    BODY.interval === false ? `Ton ${CAM} n'a pas de fonction intervalle intégrée : utilise un intervallomètre (télécommande filaire) réglé sur ${ivR} s et ${shots} vues.`
      : (BODY.interval === null ? `Si ton ${CAM} a la fonction intervalle : ` : `Sur ton ${CAM} : `) + menuPath('interval') + ' : Intervalle ' + ivR + ' s, Nombre de vues ' + shots + (BODY.interval === null ? ' ; sinon, un intervallomètre externe.' : '.'),
    'Mode <b>M</b>, mise au point <b>manuelle</b> et balance des blancs <b>fixe</b> : sinon la vidéo scintille.',
    shots > 400 ? 'Plus de 400 photos : prévois une batterie de rechange ou une alimentation secteur USB.' : 'Batterie bien chargée avant de lancer la série.',
    'Active la prise de vue silencieuse pendant l\'intervalle pour épargner l\'obturateur.',
    'L\'appareil ne monte pas la vidéo : assemble les photos avec Imaging Edge Desktop, Lightroom ou un logiciel de montage.'
  ].map(x => '<li>' + x + '</li>').join('');
}
['tl-event', 'tl-video'].forEach(id => $(id).addEventListener('input', renderTL));
$('tl-fps').addEventListener('change', renderTL);

/* ================= BALANCE DES BLANCS ================= */
const WB = [
  ['Bougie, feu de camp', 1900, 'Temp. couleur 2500 K (minimum des Sony) ; garde un peu d\'orange'],
  ['Ampoule à incandescence', 2700, 'Incandescent'],
  ['LED « blanc chaud »', 3000, 'Incandescent, ou Temp. couleur 3000 K'],
  ['Halogène, spots', 3200, 'Incandescent'],
  ['Lever / coucher du soleil', 3500, 'Lumière du jour, pour garder la chaleur du moment'],
  ['LED ou néon « blanc neutre »', 4000, 'Fluor. blanc neutre, ou Temp. couleur 4000 K'],
  ['Soleil en journée', 5500, 'Lumière du jour'],
  ['Flash', 5600, 'Flash, ou Lumière du jour'],
  ['Ciel nuageux', 6500, 'Nuageux'],
  ['Ombre, ciel bleu', 7500, 'Ombre'],
  ['Heure bleue', 9000, 'Temp. couleur 6500–9000 K selon l\'effet voulu']
];
const GELS = [[0, 'Aucun gel'], [20, '1/8 CTO'], [42, '1/4 CTO'], [81, '1/2 CTO'], [159, 'CTO plein']];
$('wb-src').innerHTML = WB.map((w, i) => `<option value="${i}">${w[0]} (≈ ${w[1]} K)</option>`).join('');
function renderWB() {
  const w = WB[+$('wb-src').value || 0];
  $('wb-result').innerHTML = `≈ <em>${w[1]} K</em>`;
  const shift = 1e6 / w[1] - 1e6 / 5600; // décalage en mireds par rapport au flash
  let gel = GELS[0];
  if (shift > 10) gel = GELS.reduce((a, b) => Math.abs(b[0] - shift) < Math.abs(a[0] - shift) ? b : a);
  $('wb-info').innerHTML = `Réglage ${CAM} : <b>${w[2]}</b><br>Pour mélanger avec le flash : <b>${gel[1]}</b> sur ton flash${gel[0] ? ' (gel orange, pour que le flash ait la même couleur que la pièce)' : ''}`;
}
$('wb-src').addEventListener('change', renderWB);
$('wb-src').value = '6';

/* ================= CARNET ================= */
let journal = store.get('journal', []);
function currentSettingsText() {
  const parts = [];
  const l = curLens();
  parts.push(`${l.name} à ${ex.focal} mm`);
  parts.push(`Expo (${ex.mode}) : ${$('result').textContent.trim()}`);
  if (fl && $('fl-power').textContent.trim()) parts.push(`Flash : ${$('fl-power').textContent.trim()} · ${$('fl-cam').textContent.trim()}`);
  return parts.join('\n');
}
function renderLog() {
  $('log-list').innerHTML = journal.length ? journal.slice().reverse().map((j, ri) => {
    const i = journal.length - 1 - ri;
    return `<div class="wx-day"><div class="row" style="padding:0;border:0"><b>${esc(j.title || 'Sans titre')}</b><button class="del" data-jdel="${i}">Suppr.</button></div>
      <span class="small mut">${new Date(j.t).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}${j.lat != null ? ' · ' + j.lat.toFixed(3) + ', ' + j.lng.toFixed(3) : ''}</span>
      ${j.note ? '<p style="margin:6px 0 0">' + esc(j.note).replace(/\n/g, '<br>') + '</p>' : ''}
      ${j.settings ? '<p class="small mut" style="margin:6px 0 0">' + esc(j.settings).replace(/\n/g, '<br>') + '</p>' : ''}</div>`;
  }).join('') : '<p class="mut small" style="margin:0">Carnet vide.</p>';
  document.querySelectorAll('[data-jdel]').forEach(b => b.addEventListener('click', () => {
    if (confirm('Supprimer cette entrée ?')) { journal.splice(+b.dataset.jdel, 1); store.set('journal', journal); renderLog(); }
  }));
}
$('log-add').addEventListener('click', () => {
  const title = $('log-title').value.trim(), note = $('log-note').value.trim();
  if (!title && !note) return alert('Écris au moins un titre ou une note.');
  journal.push({ t: Date.now(), title, note, lat, lng, settings: $('log-settings').checked ? currentSettingsText() : '' });
  store.set('journal', journal);
  $('log-title').value = ''; $('log-note').value = '';
  renderLog();
});
$('log-export').addEventListener('click', async () => {
  if (!journal.length) return alert('Le carnet est vide.');
  const txt = journal.map(j => `${new Date(j.t).toLocaleString('fr-FR')} — ${j.title || 'Sans titre'}${j.lat != null ? ' (' + j.lat.toFixed(4) + ', ' + j.lng.toFixed(4) + ')' : ''}\n${j.note}${j.settings ? '\n' + j.settings : ''}`).join('\n\n----------\n\n');
  try {
    if (navigator.share) { await navigator.share({ title: 'Carnet Lumière', text: txt }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' }));
  a.download = 'carnet-lumiere.txt'; a.click();
});

/* ================= AIDE-MÉMOIRE SONY ================= */
function helpList() { return [
  ['Zébras', 'Repère les zones qui vont être brûlées (hachures).', menuPath('zebra')],
  ['Focus peaking', 'Souligne en couleur les zones nettes en mise au point manuelle (indispensable avec un objectif manuel).', menuPath('peak')],
  ['Loupe de mise au point', 'Grossit l\'image pour une mise au point précise en MF.', menuPath('loupe')],
  BODY.eye === 'ovf' ? ['Mise au point sur l\'œil', 'Place le collimateur AF sur l\'œil le plus proche du modèle.', menuPath('eyeRt')] : [BODY.eye === 'btn' ? 'Eye AF (par bouton)' : 'Eye AF (humain / animal)', BODY.eye === 'btn' ? 'L\'appareil fait la mise au point sur l\'œil tant que tu maintiens le bouton.' : 'L\'appareil détecte et suit l\'œil' + (BODY.eyeNote === 'fw3' ? ' (micrologiciel 3.0 ou plus).' : '.'), menuPath(BODY.eye === 'btn' ? 'eyeBtn' : 'eyeRt')],
  ['Suivi du sujet', 'Garde la mise au point sur un sujet qui bouge.', menuPath('track')],
  ['Déclencher sans objectif', 'Obligatoire pour les objectifs sans contacts électroniques (objectifs manuels).', menuPath('nolens')],
  ['Aperçu de l\'exposition', 'À désactiver avec le flash, sinon l\'écran est noir en mode M.', menuPath('lv')],
  ['Mode de mesure', 'Multizone, centrale, spot, moyenne, ou pondération hautes lumières.', menuPath('meter')],
  ['Rafale', BODY.fps ? `Jusqu'à ${BODY.fps} images par seconde sur le ${CAM}.` : 'Prise de vue en continu.', BODY.brand !== 'Sony' ? menuPath('burst') : BODY.fps >= 10 ? 'Mode d\'entraînement → « Prise de vue en continu » : Hi+' : 'Mode d\'entraînement → prise de vue en continu, la cadence la plus rapide'],
  ['Bracketing', 'Plusieurs photos à expositions différentes (HDR, contre-jour).', menuPath('brkt')],
  ['Retardateur 2 s', 'Évite le flou de bougé au déclenchement sur trépied.', menuPath('timer')],
  BODY.interval === false ? ['Timelapse', 'Pas de fonction intervalle intégrée sur le ' + CAM + '.', 'Utilise une télécommande intervallomètre filaire'] : ['Prise de vue par intervalle', 'Pour les timelapses' + (BODY.eyeNote === 'fw3' ? ' (micrologiciel 3.0 ou plus).' : '.'), menuPath('interval')],
  ['Réduction du bruit en pose longue', 'Améliore les poses longues mais double le temps d\'attente.', menuPath('nr')],
  [BODY.brand === 'Canon' ? 'Stabilisation (IS)' : BODY.brand === 'Nikon' ? 'Réduction de vibration (VR)' : BODY.brand === 'Fujifilm' ? 'Stabilisation (IBIS / OIS)' : BODY.brand === 'Panasonic' ? 'Stabilisateur (Dual I.S.)' : BODY.brand === 'OM System' ? 'Stabilisateur (IS)' : BODY.brand === 'Sony' ? 'SteadyShot' : BODY.brand === 'Pentax' ? 'Stabilisation SR' : 'Stabilisation', BODY.ibis ? 'Stabilisation du capteur : à couper sur trépied.' : 'Stabilisation des objectifs OSS : à couper sur trépied.', menuPath('ss')],
  ['Mode silencieux', 'Obturateur électronique : discret, mais attention aux lumières LED qui clignotent.', menuPath('silent')],
  ['Format RAW', 'Plus de latitude pour récupérer ciel et ombres.', menuPath('raw')],
  ['Mon Menu', 'Regroupe tes réglages favoris sur une page.', menuPath('my')]
]; }
$('help-list').innerHTML = `<p class="small mut" style="margin:0 0 6px">Menus du <b>${CAM}</b> (${BODY.gen === 'new' ? 'nouveaux menus Sony, depuis 2020' : BODY.gen === 'canon' ? 'menus Canon à onglets de couleur' : BODY.gen === 'nikon' ? 'menus Nikon' : BODY.gen === 'fuji' ? 'menus Fujifilm' : BODY.gen === 'pana' ? 'menus Panasonic Lumix' : BODY.gen === 'generic' ? 'indications générales, les noms exacts varient selon le modèle' : BODY.gen === 'om' ? 'menus OM System / Olympus' : BODY.gen === 'canondslr' ? 'menus des reflex Canon' : BODY.gen === 'nikondslr' ? 'menus des reflex Nikon' : 'menus Sony à onglets numérotés'}). Les noms peuvent varier légèrement selon la version du micrologiciel.</p>` + helpList().map(h => `<div class="row" style="align-items:flex-start;flex-direction:column;gap:2px"><b>${h[0]}</b><span class="small">${h[1]}</span><span class="small" style="color:var(--acc)">${h[2]}</span></div>`).join('');

/* ================= DÉMARRAGE ================= */
renderSpots(); renderMoon(); renderAstro(); buildNDOptions(); renderTL(); renderWB(); renderLog(); renderWeather();
$('when').addEventListener('change', () => { renderMoon(); renderAstro(); });
$('btn-now').addEventListener('click', () => { renderMoon(); renderAstro(); });
setInterval(() => { if (!when) renderMoon(); }, 60000);
document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => { if (b.dataset.tab === 'tools') { renderAstro(); renderLog(); } }));
