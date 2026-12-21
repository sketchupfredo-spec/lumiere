"use strict";
/* Lumière : planification sur carte (Leaflet + OpenStreetMap / OpenTopoMap).
   Position du photographe et du sujet, directions du Soleil, de la Lune et de la Voie lactée,
   alignements (soleil ou pleine Lune derrière le sujet). S'appuie sur index.html et tools.js. */

/* ---------- Géodésie ---------- */
const EARTH = 6371008.8;
function bearingTo(a, b) {
  const f1 = a.lat * RAD, f2 = b.lat * RAD, dl = (b.lng - a.lng) * RAD;
  const y = Math.sin(dl) * Math.cos(f2), x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}
function distTo(a, b) {
  const f1 = a.lat * RAD, f2 = b.lat * RAD, df = f2 - f1, dl = (b.lng - a.lng) * RAD;
  const h = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
  return 2 * EARTH * Math.asin(Math.sqrt(h));
}
function destPoint(a, brg, dist) {
  const d = dist / EARTH, t = brg * RAD, f1 = a.lat * RAD, l1 = a.lng * RAD;
  const f2 = Math.asin(Math.sin(f1) * Math.cos(d) + Math.cos(f1) * Math.sin(d) * Math.cos(t));
  const l2 = l1 + Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(f1), Math.cos(d) - Math.sin(f1) * Math.sin(f2));
  return { lat: f2 / RAD, lng: ((l2 / RAD + 540) % 360) - 180 };
}
const fmtDist = m => m < 1000 ? Math.round(m) + ' m' : fr((m / 1000).toFixed(m < 10000 ? 2 : 1)) + ' km';

/* ---------- Relief : ligne d'horizon réelle ---------- */
const HZ_STEP = 3, EYE = 1.6; // HZ_STEP : pas par défaut des anciens calculs mémorisés
let HZ = store.get('horizon', null); // { lat, lng, h0, ang: [120 angles en degrés], sub: {lat,lng,h} }
let OB = store.get('obstacles', null); // { lat, lng, ang: [360 angles], stats, canopy }
const hzCtx = { terr: false, ob: false };
const terrValid = (la, lo) => !!HZ && distTo({ lat: HZ.lat, lng: HZ.lng }, { lat: la, lng: lo }) < 150;
const obValid = (la, lo) => !!OB && distTo({ lat: OB.lat, lng: OB.lng }, { lat: la, lng: lo }) < 30;
// Vrai si on connaît le relief et/ou les obstacles pour ce point (et mémorise lesquels utiliser)
function hzValid(la, lo) { hzCtx.terr = terrValid(la, lo); hzCtx.ob = obValid(la, lo); return hzCtx.terr || hzCtx.ob; }
function horizonAt(az) { // hauteur apparente de l'horizon (°) dans la direction az : relief + bâtiments + arbres
  az = ((az % 360) + 360) % 360;
  let a = 0;
  if (hzCtx.terr) { const x = az / (HZ.step || HZ_STEP), i = Math.floor(x) % HZ.ang.length, j = (i + 1) % HZ.ang.length, f = x - Math.floor(x); a = HZ.ang[i] * (1 - f) + HZ.ang[j] * f; }
  if (hzCtx.ob) a = Math.max(a, OB.ang[Math.round(az) % 360]);
  return a;
}
const hzArray = () => Array.from({ length: 360 }, (_, i) => horizonAt(i));

/* ---------- Bâtiments et arbres (OpenStreetMap) ---------- */
async function computeObstacles(P, canopy) {
  const q = `[out:json][timeout:30];(
    way["building"](around:600,${P.lat},${P.lng});relation["building"](around:600,${P.lat},${P.lng});
    way["landuse"="forest"](around:3000,${P.lat},${P.lng});way["natural"="wood"](around:3000,${P.lat},${P.lng});
    relation["landuse"="forest"](around:3000,${P.lat},${P.lng});relation["natural"="wood"](around:3000,${P.lat},${P.lng});
    node["natural"="tree"](around:300,${P.lat},${P.lng});way["natural"="tree_row"](around:600,${P.lat},${P.lng});
  );out geom tags;`;
  const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  if (!r.ok) throw new Error('overpass ' + r.status);
  const j = await r.json();
  const kx = Math.cos(P.lat * RAD) * 111320, ky = 110540;
  const toXY = g => ({ x: (g.lon - P.lng) * kx, y: (g.lat - P.lat) * ky });
  const ang = new Array(360).fill(-1);
  const stats = { buildings: 0, bHeight: 0, woods: 0, trees: 0, inside: false };
  const put = (x, y, h, halfW) => { // obstacle ponctuel de hauteur h (m) au point (x,y)
    const d = Math.hypot(x, y); if (d < 8) return;
    const a = Math.atan2(h - EYE, d) / RAD, az = (Math.atan2(x, y) / RAD + 360) % 360;
    const w = halfW ? Math.atan2(halfW, d) / RAD : 0.5;
    for (let k = Math.floor(az - w); k <= Math.ceil(az + w); k++) { const i = ((k % 360) + 360) % 360; if (a > ang[i]) ang[i] = a; }
  };
  const ringsOf = el => el.type === 'way' ? (el.geometry ? [el.geometry] : []) : (el.members || []).filter(m => m.role !== 'inner' && m.geometry).map(m => m.geometry);
  const inPoly = pts => { let c = false; for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) { const a = pts[i], b = pts[k]; if ((a.y > 0) !== (b.y > 0) && 0 < (b.x - a.x) * (0 - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
  for (const el of j.elements || []) {
    const t = el.tags || {};
    if (t.building) {
      let h = parseFloat(String(t.height || '').replace(',', '.'));
      if (!(h > 0)) { const lv = parseFloat(t['building:levels']); h = lv > 0 ? lv * 3.2 + (t['roof:levels'] ? 2 : 1) : NaN; }
      if (h > 0) stats.bHeight++; else h = 9;
      stats.buildings++;
      for (const ring of ringsOf(el)) {
        const pts = ring.map(toXY);
        for (let i = 0; i + 1 < pts.length; i++) {
          const a1 = Math.atan2(pts[i].x, pts[i].y) / RAD, a2 = Math.atan2(pts[i + 1].x, pts[i + 1].y) / RAD;
          const n = Math.max(6, Math.ceil(Math.abs(norm180(a2 - a1)) * 3)); // ≥ 3 points par degré couvert
          for (let s2 = 0; s2 <= n; s2++) { const f = s2 / n; put(pts[i].x + (pts[i + 1].x - pts[i].x) * f, pts[i].y + (pts[i + 1].y - pts[i].y) * f, h, 0); }
        }
      }
    } else if (t.natural === 'tree') {
      stats.trees++; const p = toXY(el); put(p.x, p.y, parseFloat(t.height) > 0 ? parseFloat(t.height) : 12, 4);
    } else if (t.natural === 'tree_row') {
      stats.trees++; for (const ring of ringsOf(el)) { const pts = ring.map(toXY); for (let i = 0; i + 1 < pts.length; i++) for (let s2 = 0; s2 <= 8; s2++) { const f = s2 / 8; put(pts[i].x + (pts[i + 1].x - pts[i].x) * f, pts[i].y + (pts[i + 1].y - pts[i].y) * f, 12, 4); } }
    } else if (t.landuse === 'forest' || t.natural === 'wood') {
      for (const ring of ringsOf(el)) {
        const pts = ring.map(toXY); if (pts.length < 3) continue;
        if (inPoly(pts)) { stats.inside = true; continue; } // tu es dans le bois : on suppose une clairière
        stats.woods++;
        for (let az = 0; az < 360; az++) { // rayon depuis P : lisière la plus proche
          const dx = Math.sin(az * RAD), dy = Math.cos(az * RAD); let best = Infinity;
          for (let i = 0; i + 1 < pts.length; i++) {
            const a = pts[i], b = pts[i + 1], ex = b.x - a.x, ey = b.y - a.y, den = dx * ey - dy * ex;
            if (Math.abs(den) < 1e-9) continue;
            const tt = (a.x * ey - a.y * ex) / den, u = (a.x * dy - a.y * dx) / den;
            if (tt > 8 && u >= 0 && u <= 1 && tt < best) best = tt;
          }
          if (best < Infinity) { const an = Math.atan2(canopy - EYE, best) / RAD; if (an > ang[az]) ang[az] = an; }
        }
      }
    }
  }
  OB = { lat: P.lat, lng: P.lng, ang: ang.map(a => Math.max(a, -1)), stats, canopy, t: Date.now() };
  store.set('obstacles', OB);
}
function obstInfo() {
  if (!OB || !mp.p || !obValid(mp.p.lat, mp.p.lng)) { $('map-obst-info').textContent = 'Bâtiments et bois autour de ce point : pas encore chargés (réseau nécessaire).'; return; }
  const st = OB.stats;
  $('map-obst-info').textContent = `${st.buildings} bâtiment(s) dans 600 m (${st.bHeight} avec hauteur connue, les autres comptés à 9 m) · ${st.woods} bois dans 3 km (canopée ${OB.canopy} m) · ${st.trees} arbre(s)/alignement(s).` + (st.inside ? ' Tu sembles être dans un bois : on suppose que tu es dans une clairière.' : '');
}
const refr = a => 1.02 / Math.tan((a + 10.3 / (a + 5.11)) * RAD) / 60; // réfraction (°) pour une hauteur apparente a
// Altitude par tuiles « Terrarium » (AWS Terrain Tiles) : une vingtaine d'images au lieu de milliers d'appels
const TILE_URL = (z, x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
const tileCache = new Map();
async function loadTile(z, x, y) {
  const key = z + '/' + x + '/' + y;
  if (tileCache.has(key)) return tileCache.get(key);
  const pr = (async () => {
    const r = await fetch(TILE_URL(z, x, y), { mode: 'cors' });
    if (!r.ok) throw new Error('tile ' + r.status);
    const bmp = await createImageBitmap(await r.blob());
    const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
    const g = c.getContext('2d'); g.drawImage(bmp, 0, 0);
    return { w: c.width, data: g.getImageData(0, 0, c.width, c.height).data };
  })();
  tileCache.set(key, pr);
  pr.catch(() => tileCache.delete(key));
  return pr;
}
async function elevTiles(pts, zFor) {
  const n = z => Math.pow(2, z);
  const pos = pts.map(p => {
    const z = zFor(p), N = n(z), xf = (p.lng + 180) / 360 * N;
    const lr = p.lat * RAD, yf = (1 - Math.log(Math.tan(lr) + 1 / Math.cos(lr)) / Math.PI) / 2 * N;
    return { z, x: Math.floor(xf), y: Math.floor(yf), px: Math.floor((xf % 1) * 256), py: Math.floor((yf % 1) * 256) };
  });
  const keys = [...new Set(pos.map(q => q.z + '/' + q.x + '/' + q.y))];
  let done = 0;
  await Promise.all(keys.map(k => { const [z, x, y] = k.split('/').map(Number); return loadTile(z, x, y).then(() => { done++; $('map-relief').textContent = `⛰️ Chargement du relief… ${Math.round(done / keys.length * 100)} %`; }); }));
  const out = [];
  for (const q of pos) {
    const t = await loadTile(q.z, q.x, q.y), i = (q.py * t.w + q.px) * 4, d = t.data;
    out.push(d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768);
  }
  return out;
}
async function elevOpenMeteo(pts) { // secours : moins de 600 points (limite gratuite par minute)
  const el = [];
  for (let i = 0; i < pts.length; i += 100) {
    const ch = pts.slice(i, i + 100);
    const r = await fetch('https://api.open-meteo.com/v1/elevation?latitude=' + ch.map(p => p.lat.toFixed(5)).join(',') + '&longitude=' + ch.map(p => p.lng.toFixed(5)).join(','));
    if (!r.ok) throw new Error('elev ' + r.status);
    el.push(...(await r.json()).elevation);
    $('map-relief').textContent = `⛰️ Chargement du relief… ${Math.min(100, Math.round((i + 100) / pts.length * 100))} %`;
  }
  return el;
}
async function computeHorizon(P, S) {
  let step = 2, dists = [100, 200, 300, 450, 600, 800, 1000, 1300, 1700, 2200, 2800, 3500, 4500, 6000, 8000, 10000, 13000, 17000, 22000, 30000];
  const build = () => { const pts = [P]; for (let az = 0; az < 360; az += step) for (const d of dists) pts.push(destPoint(P, az, d)); if (S) pts.push(S); return pts; };
  let pts = build(), el, source = 'tuiles AWS Terrain Tiles';
  try {
    el = await elevTiles(pts, p => distTo(P, p) <= 4000 ? 12 : 10);
  } catch (e) {
    step = 5; dists = [300, 700, 1500, 3000, 6000, 10000, 18000, 30000]; pts = build(); source = 'Open-Meteo (précision réduite)';
    el = await elevOpenMeteo(pts);
  }
  const h0 = (el[0] || 0) + EYE, raw = [];
  let k = 1;
  for (let az = 0; az < 360; az += step) {
    let best = -2;
    for (const d of dists) {
      const drop = d * d / (2 * EARTH) * 0.87; // courbure terrestre corrigée de la réfraction
      const a = Math.atan2((el[k] || 0) - h0 - drop, d) / RAD; k++;
      if (a > best) best = a;
    }
    raw.push(Math.max(best, -1));
  }
  HZ = { lat: P.lat, lng: P.lng, h0: el[0] || 0, ang: raw, step, t: Date.now(), source, sub: S ? { lat: S.lat, lng: S.lng, h: el[el.length - 1] || 0 } : null };
  store.set('horizon', HZ);
}
// Hauteur apparente du sommet du sujet vue depuis P (si son altitude est connue)
function subjectAngle(P, S) {
  if (!HZ || !HZ.sub || !hzCtx.terr || distTo(HZ.sub, S) > 60) return null;
  const d = distTo(P, S); return Math.atan2(HZ.sub.h - HZ.h0 - EYE - d * d / (2 * EARTH) * 0.87, d) / RAD;
}
// Lever / coucher réels derrière le relief (astre visible si hauteur apparente > horizon)
function realRiseSet(fn, day, la, lo, extra) {
  const d0 = new Date(day); d0.setHours(0, 0, 0, 0);
  let first = null, last = null, prev = false, spans = 0;
  const segs = []; let cur = null;
  for (let m = 0; m <= 1440; m += 2) {
    const t = new Date(d0.getTime() + m * 60000), p = fn(t, la, lo);
    const app = p.alt + (p.alt > -2 ? refr(Math.max(p.alt, -1)) : 0) + (extra || 0);
    const vis = app > horizonAt(p.az);
    if (vis && !prev) { if (!first) first = t; spans++; cur = { from: t, open0: m === 0 }; }
    if (vis) { last = t; cur.to = t; cur.open1 = m === 1440; }
    if (!vis && prev && cur) { segs.push(cur); cur = null; }
    prev = vis;
  }
  if (cur) segs.push(cur);
  return { rise: first, set: last, spans, segs };
}
// Lignes ajoutées dans l'onglet Soleil quand le relief est connu pour la position utilisée
window.hzRows = (date, la, lo) => {
  if (!hzValid(la, lo)) return [];
  const r = realRiseSet(sunPos, date, la, lo);
  return [['⛰️ Soleil visible (relief)', segText(r) || 'caché toute la journée']];
};
// Texte des plages de visibilité : « jusqu'à 04:10 · 14:06 → » ou « 08:44 – 14:14 »
const segText = r => !r.segs.length ? null : r.segs.map(g => g.open0 && g.open1 ? 'toute la journée' : g.open0 ? 'jusqu\'à ' + hhmm(g.to) : g.open1 ? 'dès ' + hhmm(g.from) : hhmm(g.from) + ' – ' + hhmm(g.to)).join(' · ');
function drawProfile(P, br) {
  if (!hzValid(P.lat, P.lng)) { $('map-hz').innerHTML = ''; return; }
  const W = 340, H = 120, t0 = mapDate(); t0.setHours(0, 0, 0, 0);
  const HA = hzArray(), maxA = Math.max(8, Math.min(60, Math.ceil(Math.max(...HA) + 4)));
  const X = az => az / 360 * W, Y = a => H - 14 - (a + 1) / (maxA + 1) * (H - 20);
  let terr = `M0,${H - 14} `; HA.forEach((a, i) => { terr += `L${X(i).toFixed(1)},${Y(Math.min(a, maxA)).toFixed(1)} `; }); terr += `L${W},${Y(Math.min(HA[0], maxA)).toFixed(1)} L${W},${H - 14} Z`;
  const path = (fn, col) => { let d = '', on = false; for (let m = 0; m <= 1440; m += 10) { const p = fn(new Date(t0.getTime() + m * 60000), P.lat, P.lng); if (p.alt < -1 || p.alt > maxA) { on = false; continue; } const x = X(p.az), y = Y(p.alt); d += (on ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1) + ' '; on = true; } return d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.5"/>` : ''; };
  const ticks = [['N', 0], ['E', 90], ['S', 180], ['O', 270], ['N', 360]].map(([l, a]) => `<text x="${X(a)}" y="${H - 2}" font-size="10" fill="#9aa0ad" text-anchor="middle">${l}</text>`).join('');
  const sub = br != null ? `<line x1="${X(br)}" y1="0" x2="${X(br)}" y2="${H - 14}" stroke="#5fd38d" stroke-dasharray="3 3"/>` : '';
  const sp = sunPos(mapDate(), P.lat, P.lng), now = sp.alt > -1 && sp.alt < maxA ? `<circle cx="${X(sp.az)}" cy="${Y(sp.alt)}" r="5" fill="#ffd84d" opacity="${sp.alt + refr(Math.max(sp.alt, -1)) > horizonAt(sp.az) ? 1 : 0.35}"/>` : '';
  $('map-hz').innerHTML = `<div style="margin-top:8px"><b>Profil d'horizon</b> <span class="mut">(hauteur ×${fr((360 / W * (H - 20) / (maxA + 1)).toFixed(1))})</span>
    <svg viewBox="0 0 ${W} ${H}" style="width:100%;background:#0b0d12;border-radius:8px;margin-top:4px"><path d="${terr}" fill="#3a3326" stroke="#8a7a55"/>${path(sunPos, '#ffb547')}${path(moonPos, '#9fc5ff')}${sub}${now}${ticks}</svg>
    <span class="mut">${hzCtx.terr && HZ.source ? 'Relief : ' + HZ.source + '. ' : ''}Horizon le plus haut : ${fr(Math.max(...HA).toFixed(1))}° vers ${cardinal(HA.indexOf(Math.max(...HA)))}${hzCtx.terr ? ' · altitude ici ≈ ' + Math.round(HZ.h0) + ' m' : ''} · inclus : ${[hzCtx.terr ? 'relief' : '', hzCtx.ob ? 'bâtiments et arbres' : ''].filter(Boolean).join(' + ')}. Orange : soleil · bleu : Lune · vert : sujet.</span></div>`;
}

/* ---------- Interface ---------- */
$('tab-sun').querySelector('.card:nth-of-type(3)').insertAdjacentHTML('afterend', `
  <div class="card">
    <h2>🗺️ Planifier sur la carte</h2>
    <p class="small mut" style="margin:0">Place-toi et place ton sujet sur la carte : directions du soleil, de la Lune et de la Voie lactée à l'heure choisie, et les dates où le soleil ou la pleine Lune passent pile derrière ton sujet.</p>
    <button class="primary" id="btn-map">Ouvrir la carte</button>
  </div>`);
document.body.insertAdjacentHTML('beforeend', `
  <div id="map-sheet" hidden style="position:fixed;inset:0;z-index:40;background:#000;display:flex;flex-direction:column">
    <div style="padding:calc(env(safe-area-inset-top) + 6px) 8px 6px;background:var(--card);display:flex;gap:6px;align-items:center;border-bottom:1px solid var(--line)">
      <button id="map-close" style="width:auto;margin:0;padding:10px 14px" aria-label="Fermer la carte">✕</button>
      <form id="map-form" style="flex:1;margin:0;display:flex;gap:6px" action="#"><input type="search" id="map-q" enterkeyhint="search" placeholder="Lieu, adresse ou 45.76, 4.83" style="margin:0;flex:1;min-width:0" autocomplete="off"><button type="submit" id="map-go" style="width:auto;margin:0;padding:10px 12px" aria-label="Rechercher">🔎</button></form>
      <button id="map-me" style="width:auto;margin:0;padding:10px 12px" aria-label="Ma position">📍</button>
    </div>
    <div id="map" style="flex:1;min-height:200px;background:#11131a"></div>
    <div style="background:var(--card);padding:8px 12px calc(8px + env(safe-area-inset-bottom));max-height:46vh;overflow:auto;border-top:1px solid var(--line)">
      <div style="display:flex;gap:8px;align-items:center"><input type="date" id="map-date" style="margin:0;flex:1"><b id="map-time" style="min-width:58px;text-align:right;font-size:20px">12:00</b></div>
      <input type="range" id="map-slider" min="0" max="1435" step="5" value="720" aria-label="Heure">
      <div id="map-info" class="small"></div>
      <div id="map-wx" class="small" style="margin-top:8px"></div>
      <div class="btns"><button id="map-subject">🎯 Placer le sujet</button><button id="map-save">★ Enregistrer</button><button id="map-use">Utiliser</button></div>
      <button id="map-relief">⛰️ Tenir compte du relief</button>
      <div style="display:flex;gap:8px;align-items:flex-end"><button id="map-obst" style="flex:1">🏢🌳 Bâtiments et arbres</button>
        <label style="margin:0;width:42%">Hauteur des bois<select id="map-canopy"><option value="10">10 m</option><option value="15">15 m</option><option value="20" selected>20 m</option><option value="25">25 m</option><option value="30">30 m</option></select></label></div>
      <p class="small mut" id="map-obst-info" style="margin:4px 0 0"></p>
      <div id="map-hz" class="small"></div>
      <div id="ss-box" style="margin-top:10px">
        <b>🌇 Soleil pile derrière le sujet</b>
        <div class="seg" id="ss-kind" style="margin-top:6px"><button data-k="set">Coucher</button><button data-k="rise">Lever</button></div>
        <label>Je peux me déplacer jusqu'à<select id="ss-radius"><option value="100">100 m</option><option value="250">250 m</option><option value="500">500 m</option><option value="1000">1 km</option><option value="2000">2 km</option><option value="5000">5 km</option></select></label>
        <div id="ss-out" class="small" style="margin-top:6px"></div>
      </div>
      <div id="map-align" class="small" style="margin-top:8px"></div>
      <p class="small mut" style="margin:8px 0 0"><span style="color:#ffb547">━ lever du soleil</span> · <span style="color:#ff5a3a">━ coucher</span> · <span style="color:#ffd84d">━ soleil à l'heure choisie</span> · <span style="color:#9fc5ff">━ Lune</span> · <span style="color:#b9a8ff">━ Voie lactée</span> · <span style="color:#5fd38d">━ vers le sujet</span>. Pointillés = lever/coucher à l'horizon. <span id="map-hz-note">Le relief n'est pas encore pris en compte : touche « ⛰️ Tenir compte du relief ».</span><br>Altitudes : AWS Terrain Tiles (Mapzen / SRTM, etc.) ou Copernicus DEM via Open-Meteo. Bâtiments et bois : © contributeurs OpenStreetMap (Overpass).</p>
    </div>
  </div>`);
const css = document.createElement('style');
css.textContent = `.pin{width:22px;height:22px;border-radius:50%;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.6)}
.pin-p{background:#ff7a66}.pin-s{background:#5fd38d}
html.night .leaflet-tile-pane{filter:grayscale(1) brightness(.35) sepia(1) hue-rotate(-50deg) saturate(5)}
html.night #map-sheet .leaflet-overlay-pane{filter:grayscale(1) brightness(.8) sepia(1) hue-rotate(-50deg) saturate(6)}
.leaflet-container{font:inherit}
html.night .leaflet-bar a, html.night .leaflet-control-layers, html.night .leaflet-control-layers-toggle{background-color:#170000!important;color:#ff3b2f!important;border-color:#3a0000!important}
html.night .leaflet-control-layers-toggle{filter:grayscale(1) brightness(.4) sepia(1) hue-rotate(-50deg) saturate(6)}
html.night .leaflet-control-attribution{background:rgba(0,0,0,.75)!important;color:#a8241c!important}
html.night .leaflet-control-attribution a{color:#ff3b2f!important}
html.night .pin{border-color:#ff3b2f}`;
document.head.appendChild(css);

/* ---------- État ---------- */
let MAP = null, layers = null, pinP = null, pinS = null, placingS = false;
let mp = Object.assign({ p: null, s: null, zoom: 13 }, store.get('mapPlan', {}));
const mapDate = () => { const v = $('map-date').value, m = +$('map-slider').value; const d = v ? new Date(v + 'T00:00') : new Date(); d.setHours(0, 0, 0, 0); return new Date(d.getTime() + m * 60000); };
let saveMap = () => store.set('mapPlan', { p: mp.p, s: mp.s, zoom: MAP ? MAP.getZoom() : mp.zoom });

function initMap() {
  if (MAP) return;
  const start = mp.p || (lat != null ? { lat, lng } : { lat: 46.6, lng: 2.4 });
  MAP = L.map('map', { zoomControl: true, attributionControl: true }).setView([start.lat, start.lng], mp.p || lat != null ? mp.zoom : 6);
  const plan = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' });
  const topo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxZoom: 17, subdomains: 'abc', attribution: '© OpenStreetMap, © OpenTopoMap (CC-BY-SA)' });
  plan.addTo(MAP);
  L.control.layers({ 'Plan': plan, 'Relief': topo }, null, { position: 'topright' }).addTo(MAP);
  layers = L.layerGroup().addTo(MAP);
  mp.p = start;
  pinP = L.marker([start.lat, start.lng], { draggable: true, icon: L.divIcon({ className: '', html: '<div class="pin pin-p"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(MAP);
  pinP.on('drag', e => { mp.p = e.latlng; drawMap(false); });
  pinP.on('dragend', () => { saveMap(); drawMap(true); });
  if (mp.s) addSubject(mp.s);
  MAP.on('click', e => {
    if (placingS) { placingS = false; $('map-subject').textContent = '🎯 Déplacer le sujet'; addSubject(e.latlng); saveMap(); drawMap(true); }
    else { mp.p = e.latlng; pinP.setLatLng(e.latlng); saveMap(); drawMap(true); }
  });
  MAP.on('zoomend moveend', () => drawMap(false));
}
function addSubject(ll) {
  mp.s = { lat: ll.lat, lng: ll.lng };
  if (pinS) { pinS.setLatLng(ll); return; }
  pinS = L.marker([ll.lat, ll.lng], { draggable: true, icon: L.divIcon({ className: '', html: '<div class="pin pin-s"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(MAP);
  pinS.on('drag', e => { mp.s = e.latlng; drawMap(false); });
  pinS.on('dragend', () => { saveMap(); drawMap(true); });
}

/* ---------- Dessin ---------- */
function drawMap(full) {
  if (!MAP || !mp.p) return;
  layers.clearLayers();
  const P = { lat: mp.p.lat, lng: mp.p.lng };
  const b = MAP.getBounds();
  const len = Math.max(200, distTo({ lat: b.getNorth(), lng: b.getWest() }, { lat: b.getSouth(), lng: b.getEast() }) * 0.38);
  const ray = (az, color, dashed, weight, label) => {
    const Q = destPoint(P, az, len);
    L.polyline([[P.lat, P.lng], [Q.lat, Q.lng]], { color, weight: weight || 4, dashArray: dashed ? '8 8' : null, opacity: .95, interactive: false }).addTo(layers);
    if (label) L.marker([Q.lat, Q.lng], { interactive: false, icon: L.divIcon({ className: '', html: `<div style="transform:translate(-50%,-50%);font-size:18px;text-shadow:0 0 4px #000">${label}</div>`, iconSize: [0, 0] }) }).addTo(layers);
  };
  const t = mapDate();
  $('map-time').textContent = hhmm(t);
  const ev = dayEvents(t, P.lat, P.lng);
  const rise = ev['up-0.833'], set = ev['down-0.833'];
  if (rise) ray(sunPos(rise, P.lat, P.lng).az, '#ffb547', true, 3);
  if (set) ray(sunPos(set, P.lat, P.lng).az, '#ff5a3a', true, 3);
  const sp = sunPos(t, P.lat, P.lng);
  if (sp.alt > -0.833) ray(sp.az, '#ffd84d', false, 6, '☀️');
  const mr = moonRiseSet(t, P.lat, P.lng);
  if (mr.rise) ray(moonPos(mr.rise, P.lat, P.lng).az, '#9fc5ff', true, 3);
  if (mr.set) ray(moonPos(mr.set, P.lat, P.lng).az, '#6f8fbf', true, 3);
  const mpos = moonPos(t, P.lat, P.lng), mil = moonIllum(t);
  if (mpos.alt > 0) ray(mpos.az, '#e6eeff', false, 5, phaseName(mil.phase)[0]);
  const g = altAz(t, P.lat, P.lng, GC.ra, GC.dec);
  if (g.alt > 0 && sp.alt < -12) ray(g.az, '#b9a8ff', false, 5, '✦');
  let subj = '';
  if (mp.s) {
    const S = { lat: mp.s.lat, lng: mp.s.lng }, br = bearingTo(P, S), dm = distTo(P, S);
    L.polyline([[P.lat, P.lng], [S.lat, S.lng]], { color: '#5fd38d', weight: 4, opacity: .95, interactive: false }).addTo(layers);
    let light = '';
    if (sp.alt > -6) { const c = classify(norm180(sp.az - br), sp.alt); light = ` · lumière : <b>${c.name}</b>`; }
    subj = `<div class="row"><span>🎯 Sujet</span><b style="text-align:right">${fmtDist(dm)} · vers ${Math.round(br)}° (${cardinal(br)})${light}</b></div>`;
  }
  let hzTxt = '';
  if (hzValid(P.lat, P.lng)) {
    const rs = realRiseSet(sunPos, t, P.lat, P.lng), mrs = realRiseSet(moonPos, t, P.lat, P.lng);
    const diff = (a, b) => a && b ? Math.round((a - b) / 60000) : null;
    const dR = diff(rs.rise, rise), dS = diff(set, rs.set);
    hzTxt = `<div class="row"><span>⛰️ Avec l'horizon réel</span><b style="text-align:right">soleil ${segText(rs) || 'caché toute la journée'}${dR != null ? ` <span class="mut">(${dR > 0 ? dR + ' min après' : 'comme'} le lever, ${dS > 0 ? dS + ' min avant' : 'comme'} le coucher)</span>` : ''}<br>Lune ${segText(mrs) || 'cachée toute la journée'}</b></div>`;
    $('map-hz-note').textContent = 'Horizon réel pris en compte pour ce point : ' + [hzCtx.terr ? 'relief' : '', hzCtx.ob ? 'bâtiments et arbres' : ''].filter(Boolean).join(' + ') + '.';
  } else $('map-hz-note').textContent = 'Le relief n\'est pas encore pris en compte pour ce point : touche « ⛰️ Tenir compte du relief ».';
  $('map-info').innerHTML = hzTxt + `
    <div class="row"><span>☀️ Soleil</span><b style="text-align:right">${sp.alt > -0.833 ? Math.round(sp.alt) + '° de haut · ' + Math.round(sp.az) + '° ' + cardinal(sp.az) : 'couché'} <span class="mut">(lever ${hhmm(rise)}, coucher ${hhmm(set)})</span></b></div>
    <div class="row"><span>${phaseName(mil.phase)[0]} Lune ${Math.round(mil.fraction * 100)} %</span><b style="text-align:right">${mpos.alt > 0 ? Math.round(mpos.alt) + '° · ' + Math.round(mpos.az) + '° ' + cardinal(mpos.az) : 'sous l\'horizon'} <span class="mut">(lever ${hhmm(mr.rise)}, coucher ${hhmm(mr.set)})</span></b></div>
    ${sp.alt < -12 ? `<div class="row"><span>✦ Voie lactée</span><b>${g.alt > 0 ? Math.round(g.alt) + '° · ' + cardinal(g.az) : 'sous l\'horizon'}</b></div>` : ''}${subj}`;
  drawProfile(P, mp.s ? bearingTo(P, mp.s) : null);
  obstInfo();
  if (full) { renderSunsetPlan(); renderMapWx(); }
  if (full) renderAlign();
}

/* ---------- Alignements soleil / Lune derrière le sujet ---------- */
function renderAlign() {
  if (!mp.s || !mp.p) { $('map-align').innerHTML = '<span class="mut">Place ton sujet (🎯) pour trouver quand le soleil ou la Lune passeront derrière lui.</span>'; return; }
  const P = mp.p, br = bearingTo(P, mp.s), tol = 1.5;
  const withHz = hzValid(P.lat, P.lng), sAng = withHz ? subjectAngle(P, mp.s) : null;
  // Hauteur apparente visée : sommet du sujet s'il dépasse l'horizon, sinon l'horizon réel dans cette direction (0° sans relief)
  const target = withHz ? Math.max(horizonAt(br), sAng == null ? -9 : sAng) : 0;
  const day0 = mapDate(); day0.setHours(0, 0, 0, 0);
  // Pendant le jour choisi
  const spans = (fn) => {
    const out = []; let cur = null;
    for (let m = 0; m <= 1440; m += 2) {
      const t = new Date(day0.getTime() + m * 60000), p = fn(t);
      const app = p.alt + (p.alt > -2 ? refr(Math.max(p.alt, -1)) : 0);
      const ok = (withHz ? app > horizonAt(p.az) - 0.3 : p.alt > -0.5) && p.alt < target + 30 && Math.abs(norm180(p.az - br)) <= tol;
      if (ok) { if (!cur) cur = { from: t, to: t, alt: p.alt }; else { cur.to = t; } } else if (cur) { out.push(cur); cur = null; }
    }
    if (cur) out.push(cur);
    return out;
  };
  const sunS = spans(t => sunPos(t, P.lat, P.lng)), moonS = spans(t => moonPos(t, P.lat, P.lng));
  let html = withHz ? `<b>Relief</b> : dans la direction du sujet, l'horizon est à ${fr(horizonAt(br).toFixed(1))}°${sAng != null ? `, le sommet du sujet à ${fr(sAng.toFixed(1))}°` : ''}.<br>` : '';
  html += '<b>Ce jour-là</b><br>';
  html += sunS.length ? sunS.map(x => `☀️ Soleil derrière le sujet : <b>${hhmm(x.from)}–${hhmm(x.to)}</b> (${Math.round(x.alt)}° de haut)`).join('<br>') : '☀️ Le soleil ne passe pas derrière le sujet (bas sur l\'horizon).';
  html += '<br>' + (moonS.length ? moonS.map(x => `🌙 Lune derrière le sujet : <b>${hhmm(x.from)}–${hhmm(x.to)}</b> (Lune ${Math.round(moonIllum(x.from).fraction * 100)} %)`).join('<br>') : '🌙 La Lune ne passe pas derrière le sujet.');
  // Prochaines dates : coucher / lever de soleil pile derrière (azimut à l'horizon : cos Az = sin δ / cos φ)
  const phi = P.lat * RAD, dates = [];
  let best = null;
  for (let k = 0; k < 366; k++) {
    const d = new Date(day0.getTime() + k * 86400000 + 12 * 3600000);
    const aG = (target - refr(Math.max(target, -1))) * RAD; // hauteur géométrique à atteindre
    const dec = sunCoords(toDays(d)).dec, c = (Math.sin(dec) - Math.sin(phi) * Math.sin(aG)) / (Math.cos(phi) * Math.cos(aG));
    if (Math.abs(c) > 1) continue;
    const azR = Math.acos(c) / RAD, azS = 360 - azR;
    const eS = Math.abs(norm180(azS - br)), eR = Math.abs(norm180(azR - br));
    const which = eS <= eR ? 'coucher' : 'lever', e = Math.min(eS, eR);
    if (!best || e < best.e) best = { d, which, e };
    if (e <= 0.6 && dates.length < 6 && !(dates.length && d - dates[dates.length - 1].d < 3 * 86400000)) dates.push({ d, which });
  }
  const lineOf = x => { let t;
    if (withHz) { const d0 = new Date(x.d); d0.setHours(x.which === 'coucher' ? 12 : 0, 0, 0, 0); t = crossTime(tt => { const p = sunPos(tt, P.lat, P.lng); return p.alt + refr(Math.max(p.alt, -1)); }, d0, 720, 2, target, x.which === 'lever'); }
    else { const ev = dayEvents(x.d, P.lat, P.lng); t = x.which === 'coucher' ? ev['down-0.833'] : ev['up-0.833']; }
    return `${x.which === 'coucher' ? '🌇' : '🌅'} ${x.d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })} : ${x.which} vers ${hhmm(t)}`; };
  html += `<br><b>Soleil pile derrière le sujet (${withHz ? 'avec le relief' : 'à l\'horizon'})</b><br>` + (dates.length ? dates.map(lineOf).join('<br>')
    : best && best.e <= 5 ? `Jamais pile, mais au plus près : ${lineOf(best)}, à <b>${fr(best.e.toFixed(1))}°</b> de la ligne (le soleil passe derrière le sujet ${best.which === 'lever' ? 'un peu après son lever' : 'un peu avant son coucher'}).`
    : 'Jamais dans l\'année : le soleil ne se lève ni ne se couche dans cette direction.');
  // Pleine Lune qui se lève ou se couche derrière le sujet (12 prochains mois)
  const moons = [];
  for (let k = 0; k < 366 && moons.length < 4; k++) {
    const d = new Date(day0.getTime() + k * 86400000);
    if (moonIllum(new Date(d.getTime() + 12 * 3600000)).fraction < 0.85) continue;
    const r = withHz ? { rise: crossTime(tt => { const p = moonPos(tt, P.lat, P.lng); return p.alt + refr(Math.max(p.alt, -1)); }, d, 1440, 5, target, true), set: crossTime(tt => { const p = moonPos(tt, P.lat, P.lng); return p.alt + refr(Math.max(p.alt, -1)); }, d, 1440, 5, target, false) } : moonRiseSet(d, P.lat, P.lng);
    for (const [kind, tt] of [['lever', r.rise], ['coucher', r.set]]) {
      if (!tt) continue;
      const az = moonPos(tt, P.lat, P.lng).az;
      if (Math.abs(norm180(az - br)) <= 1.5) moons.push({ kind, tt, f: moonIllum(tt).fraction });
    }
  }
  html += '<br><b>Pleine Lune derrière le sujet</b><br>' + (moons.length ? moons.map(x => `🌕 ${x.tt.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' })} : ${x.kind} à ${hhmm(x.tt)} (${Math.round(x.f * 100)} %)`).join('<br>') : 'Pas dans les 12 prochains mois (essaie de te décaler un peu).');
  html += '<br><span class="mut">Astuce : déplace ta position (point rouge) pour faire coïncider la ligne verte avec un lever ou un coucher.</span>';
  $('map-align').innerHTML = html;
}

/* ---------- Météo du point choisi sur la carte (Open-Meteo, 16 jours) ---------- */
let mapWx = store.get('mapWx', null), mapWxBusy = false;
function mwAt(t) {
  if (!mapWx || !t) return null;
  const r = new Date(t.getTime() + 30 * 60000);
  const k = r.getFullYear() + '-' + String(r.getMonth() + 1).padStart(2, '0') + '-' + String(r.getDate()).padStart(2, '0') + 'T' + String(r.getHours()).padStart(2, '0') + ':00';
  const i = mapWx.hourly.time.indexOf(k); if (i < 0) return null;
  const H = mapWx.hourly;
  return { total: H.cloud_cover[i], low: H.cloud_cover_low[i], mid: H.cloud_cover_mid[i], high: H.cloud_cover_high[i], pp: H.precipitation_probability ? (H.precipitation_probability[i] || 0) : 0 };
}
function mwShort(t) { const h = mwAt(t); if (!h) return ''; const v = wxVerdict(h); return `${v[0]} <span class="mut">${h.total} % nuages${h.pp ? ' · pluie ' + h.pp + ' %' : ''}</span>`; }
async function loadMapWx(force) {
  if (!mp.p || mapWxBusy) return;
  const fresh = mapWx && Math.abs(mapWx.lat - mp.p.lat) < 0.05 && Math.abs(mapWx.lng - mp.p.lng) < 0.05 && Date.now() - mapWx.t < 3600000;
  if (fresh && !force) return;
  mapWxBusy = true; $('map-wx').innerHTML = '<span class="mut">☁️ Chargement de la météo de ce point…</span>';
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${mp.p.lat.toFixed(3)}&longitude=${mp.p.lng.toFixed(3)}&hourly=cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,precipitation_probability&timezone=auto&forecast_days=16`);
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    mapWx = { lat: mp.p.lat, lng: mp.p.lng, t: Date.now(), hourly: j.hourly }; store.set('mapWx', mapWx);
  } catch (e) { mapWxBusy = false; $('map-wx').innerHTML = '<span class="warn">Météo du point indisponible (pas de réseau ?).</span> <button class="del" id="map-wx-retry" style="background:#2f3340;color:var(--acc)">Réessayer</button>'; $('map-wx-retry').onclick = () => loadMapWx(true); return; }
  mapWxBusy = false; renderMapWx(); renderSunsetPlan();
}
function renderMapWx() {
  if (!mp.p) { $('map-wx').innerHTML = ''; return; }
  const near = mapWx && Math.abs(mapWx.lat - mp.p.lat) < 0.05 && Math.abs(mapWx.lng - mp.p.lng) < 0.05;
  if (!near) { $('map-wx').innerHTML = ''; loadMapWx(); return; }
  const d = mapDate(), ev = dayEvents(d, mp.p.lat, mp.p.lng);
  const night = new Date(d); night.setHours(23, 0, 0, 0);
  const last = new Date(mapWx.hourly.time[mapWx.hourly.time.length - 1]);
  const line = (lbl, t) => { const h = mwAt(t); if (!h) return ''; const v = wxVerdict(h); return `<div class="row" style="align-items:flex-start;gap:8px"><span>${lbl} <span class="mut">${hhmm(t)}</span></span><span style="text-align:right">${v[0]} ${v[1]}<br><span class="mut">bas ${h.low} % · moyens ${h.mid} % · hauts ${h.high} %${h.pp ? ' · pluie ' + h.pp + ' %' : ''}</span></span></div>`; };
  const body = line('🕒 Heure choisie', d) + line('🌅 Lever', ev['up-0.833']) + line('🌇 Coucher', ev['down-0.833']) + (() => { const h = mwAt(night); return h ? `<div class="row"><span>🌌 Nuit <span class="mut">23:00</span></span><span>${h.total < 20 ? '✨ Dégagé pour les étoiles' : h.total < 50 ? '⛅ Partiellement couvert' : '☁️ Couvert'} <span class="mut">(${h.total} %)</span></span></div>` : ''; })();
  const age = Math.round((Date.now() - mapWx.t) / 60000);
  $('map-wx').innerHTML = `<b>☁️ Météo à ce point, le ${d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</b>` +
    (body || `<br><span class="mut">Pas encore de prévision pour cette date (disponible jusqu'au ${last.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}).</span>`) +
    `<div class="mut" style="margin-top:4px">Prévision Open-Meteo pour le point rouge · mise à jour il y a ${age < 60 ? age + ' min' : Math.round(age / 60) + ' h'} · fiable surtout à 3 jours.</div>`;
}

/* ---------- Où se placer pour avoir le coucher (ou lever) pile derrière le sujet ---------- */
let ssLayer = null, ssCands = [];
let ss = Object.assign({ kind: 'set', radius: 500 }, store.get('sunsetPlan', {}));
function renderSunsetPlan() {
  document.querySelectorAll('#ss-kind button').forEach(b => b.classList.toggle('on', b.dataset.k === ss.kind));
  $('ss-radius').value = String(ss.radius);
  if (ssLayer) ssLayer.clearLayers();
  if (!mp.p || !mp.s) { $('ss-out').innerHTML = '<span class="mut">Place d\'abord ton sujet (🎯).</span>'; return; }
  const S = { lat: mp.s.lat, lng: mp.s.lng }, P = { lat: mp.p.lat, lng: mp.p.lng };
  const kx = Math.cos(S.lat * RAD) * 111320, ky = 110540;
  const px = (P.lng - S.lng) * kx, py = (P.lat - S.lat) * ky; // ta position, en mètres depuis le sujet
  const withHz = hzValid(P.lat, P.lng), br = bearingTo(P, S);
  const target = withHz ? Math.max(horizonAt(br), subjectAngle(P, S) ?? -9) : 0; // hauteur apparente visée (approximation : horizon vu d'ici)
  const aG = (target - refr(Math.max(target, -1))) * RAD, phi = S.lat * RAD;
  const day0 = new Date(); day0.setHours(12, 0, 0, 0);
  const days = [];
  let azMin = 999, azMax = -999;
  for (let k = 0; k < 366; k++) {
    const d = new Date(day0.getTime() + k * 86400000), dec = sunCoords(toDays(d)).dec;
    const c = (Math.sin(dec) - Math.sin(phi) * Math.sin(aG)) / (Math.cos(phi) * Math.cos(aG));
    if (Math.abs(c) > 1) { days.push(null); continue; }
    const azR = Math.acos(c) / RAD, az = ss.kind === 'set' ? 360 - azR : azR;
    azMin = Math.min(azMin, az); azMax = Math.max(azMax, az);
    const back = (az + 180) * RAD, ux = Math.sin(back), uy = Math.cos(back); // demi-droite depuis le sujet, à l'opposé du soleil
    const t = px * ux + py * uy, ex = px - t * ux, ey = py - t * uy, off = Math.hypot(ex, ey);
    days.push({ d, az, t, off, q: { lat: S.lat + (t * uy) / ky, lng: S.lng + (t * ux) / kx } });
  }
  // Jours où l'alignement est le meilleur (minimum local du décalage), atteignables dans le rayon
  const ok = x => x && x.t >= 30;
  const runs = [];
  days.forEach((x, k) => {
    if (!ok(x) || x.off > ss.radius) return;
    const pv = days[k - 1], nx = days[k + 1];
    if ((ok(pv) && pv.off < x.off) || (ok(nx) && nx.off <= x.off)) return;
    // fenêtre : jours où le soleil reste à moins d'un demi-diamètre (0,5°) de cet axe
    let i = k, j = k;
    while (i > 0 && days[i - 1] && Math.abs(days[i - 1].az - x.az) <= 0.5) i--;
    while (j < days.length - 1 && days[j + 1] && Math.abs(days[j + 1].az - x.az) <= 0.5) j++;
    runs.push({ best: x, from: days[i], to: days[j] });
  });
  runs.sort((u, v) => u.best.off - v.best.off);
  // S'il existe des dates où c'est pile aligné depuis ici, on n'affiche pas les « au plus près » (solstices)
  if (runs.some(r => r.best.off <= 15)) runs.splice(0, runs.length, ...runs.filter(r => r.best.off <= 60));
  const word = ss.kind === 'set' ? 'coucher' : 'lever';
  const evTime = (x) => {
    if (withHz) { const d0 = new Date(x.d); d0.setHours(ss.kind === 'set' ? 12 : 0, 0, 0, 0); return crossTime(tt => { const p = sunPos(tt, x.q.lat, x.q.lng); return p.alt + refr(Math.max(p.alt, -1)); }, d0, 720, 2, target, ss.kind === 'rise'); }
    const ev = dayEvents(x.d, x.q.lat, x.q.lng); return ss.kind === 'set' ? ev['down-0.833'] : ev['up-0.833'];
  };
  const dLong = d => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' });
  const dShort = d => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  // Verdict depuis la position actuelle
  const here = runs.map(r => r.best).filter(x => x.off <= 15).sort((a, b) => a.d - b.d)[0];
  runs.splice(8); runs.sort((u, v) => u.best.d - v.best.d);
  let html = here
    ? `✅ <b>Configuration OK</b> : depuis ta position, le soleil se ${word === 'coucher' ? 'couche' : 'lève'} pile derrière le sujet le <b>${dLong(here.d)} vers ${hhmm(evTime(here))}</b>.`
    : `❌ Depuis ta position exacte, le ${word} ne tombe pas pile derrière le sujet${runs.length ? ' : mais tu peux te décaler un peu 👇' : '.'}`;
  ssCands = runs.map(r => Object.assign({}, r.best, { from: r.from.d, to: r.to.d }));
  if (ssCands.length) {
    html += '<br>' + ssCands.map((x, i) => {
      const dirP = bearingTo(P, x.q), tm = evTime(x);
      return `<div class="row" style="padding:6px 0;gap:8px;flex-wrap:wrap"><span><b>${i + 1}</b> · ${dLong(x.d)}${+x.from !== +x.to ? `<br><span class="mut">bon aussi du ${dShort(x.from)} au ${dShort(x.to)}</span>` : ''}</span>
        <span style="text-align:right">${word} <b>${hhmm(tm)}</b><br>${mwShort(tm) ? mwShort(tm) + '<br>' : ''}<span class="mut">${x.off < 15 ? 'depuis ta position' : `à ${fmtDist(x.off)} vers ${cardinal(dirP)}`} · ${fmtDist(x.t)} du sujet</span><br><button class="del" style="background:#2f3340;color:var(--acc);margin-top:4px" data-ssgo="${i}">Me placer ici</button></span></div>`;
    }).join('');
  } else if (azMin < 999) {
    html += `<br><span class="mut">Dans l'année, le soleil se ${word === 'coucher' ? 'couche' : 'lève'} entre ${Math.round(azMin)}° et ${Math.round(azMax)}° (${cardinal(azMin)} → ${cardinal(azMax)}). Vu depuis toi, ton sujet est à ${Math.round(br)}° : ${Math.abs(norm180(br + 180 - (azMin + azMax) / 2 - 180)) < 90 ? 'augmente le rayon de déplacement' : `il faudrait le voir dans l'autre sens : essaie « ${word === 'coucher' ? 'Lever' : 'Coucher'} »`}.</span>`;
  }
  html += `<br><span class="mut">${withHz ? 'Hauteur visée d\'après l\'horizon réel vu de ta position (approximatif pour les autres positions).' : 'Calcul à l\'horizon plat : active le relief (⛰️) pour plus de précision en montagne.'}</span>`;
  $('ss-out').innerHTML = html;
  // Marqueurs numérotés sur la carte + demi-droite du jour retenu
  if (!ssLayer) ssLayer = L.layerGroup().addTo(MAP);
  ssCands.forEach((x, i) => {
    L.marker([x.q.lat, x.q.lng], { icon: L.divIcon({ className: '', html: `<div style="transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;background:#ffb547;color:#1a1205;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center;border:2px solid #fff">${i + 1}</div>`, iconSize: [0, 0] }) })
      .on('click', () => goCandidate(i)).addTo(ssLayer);
  });
  document.querySelectorAll('[data-ssgo]').forEach(b => b.addEventListener('click', () => goCandidate(+b.dataset.ssgo)));
}
function goCandidate(i) {
  const x = ssCands[i]; if (!x) return;
  mp.p = { lat: x.q.lat, lng: x.q.lng }; pinP.setLatLng([x.q.lat, x.q.lng]); saveMap();
  $('map-date').value = toLocalInput(x.d).slice(0, 10);
  const ev = dayEvents(x.d, x.q.lat, x.q.lng), t = ss.kind === 'set' ? ev['down-0.833'] : ev['up-0.833'];
  if (t) $('map-slider').value = Math.round((t.getHours() * 60 + t.getMinutes() + (ss.kind === 'set' ? -10 : 10)) / 5) * 5;
  MAP.setView([x.q.lat, x.q.lng], Math.max(MAP.getZoom(), 15));
  drawMap(true);
}
document.querySelectorAll('#ss-kind button').forEach(b => b.addEventListener('click', () => { ss.kind = b.dataset.k; store.set('sunsetPlan', ss); renderSunsetPlan(); }));
$('ss-radius').addEventListener('change', e => { ss.radius = +e.target.value; store.set('sunsetPlan', ss); renderSunsetPlan(); });

/* ---------- Commandes ---------- */
function openMap() {
  $('map-sheet').hidden = false;
  const d = when || new Date();
  $('map-date').value = toLocalInput(d).slice(0, 10);
  $('map-slider').value = Math.round((d.getHours() * 60 + d.getMinutes()) / 5) * 5;
  initMap();
  setTimeout(() => { MAP.invalidateSize(); drawMap(true); }, 60);
}
$('btn-map').addEventListener('click', openMap);
$('map-close').addEventListener('click', () => { $('map-sheet').hidden = true; saveMap(); });
$('map-slider').addEventListener('input', () => drawMap(false));
$('map-slider').addEventListener('change', () => drawMap(true));
$('map-date').addEventListener('change', () => drawMap(true));
$('map-subject').addEventListener('click', () => { placingS = true; $('map-subject').textContent = '👆 Touche la carte…'; });
$('map-me').addEventListener('click', () => {
  navigator.geolocation.getCurrentPosition(p => {
    mp.p = { lat: p.coords.latitude, lng: p.coords.longitude };
    pinP.setLatLng([mp.p.lat, mp.p.lng]); MAP.setView([mp.p.lat, mp.p.lng], Math.max(MAP.getZoom(), 14)); saveMap(); drawMap(true);
  }, () => alert('Position indisponible.'), { enableHighAccuracy: true, timeout: 15000 });
});
$('map-relief').addEventListener('click', async () => {
  if (!mp.p) return;
  const b = $('map-relief'); b.disabled = true;
  try { await computeHorizon({ lat: mp.p.lat, lng: mp.p.lng }, mp.s ? { lat: mp.s.lat, lng: mp.s.lng } : null); b.textContent = '⛰️ Relief calculé ✓ (recalculer)'; drawMap(true); dirty = true; }
  catch (e) { b.textContent = '⛰️ Tenir compte du relief'; alert('Impossible de charger le relief (pas de réseau ?).'); }
  b.disabled = false;
});
$('map-obst').addEventListener('click', async () => {
  if (!mp.p) return;
  const b = $('map-obst'); b.disabled = true; b.textContent = '🏢🌳 Chargement…';
  try { await computeObstacles({ lat: mp.p.lat, lng: mp.p.lng }, +$('map-canopy').value); b.textContent = '🏢🌳 Chargés ✓ (recharger)'; drawMap(true); dirty = true; }
  catch (e) { b.textContent = '🏢🌳 Bâtiments et arbres'; alert('Impossible de charger les bâtiments et les bois (pas de réseau, ou serveur OpenStreetMap occupé : réessaie dans une minute).'); }
  b.disabled = false;
});
$('map-canopy').addEventListener('change', () => { if (OB) $('map-obst-info').textContent = 'Recharge « Bâtiments et arbres » pour appliquer la nouvelle hauteur des bois.'; });
$('map-save').addEventListener('click', () => { if (mp.p) addSpot(mp.p.lat, mp.p.lng); });
$('map-use').addEventListener('click', () => {
  if (!mp.p) return;
  $('map-sheet').hidden = true; saveMap();
  useSpot({ name: 'Point choisi sur la carte', lat: mp.p.lat, lng: mp.p.lng });
});
// Recherche : coordonnées tapées, sinon Photon (komoot), sinon Nominatim ; liste de résultats à choisir
async function geoSearch(q) {
  const c = mp.p || (lat != null ? { lat, lng } : null);
  const errs = [];
  try {
    const r = await fetch('https://photon.komoot.io/api/?limit=6&lang=fr&q=' + encodeURIComponent(q) + (c ? `&lat=${c.lat.toFixed(3)}&lon=${c.lng.toFixed(3)}` : ''));
    if (!r.ok) throw new Error('Photon ' + r.status);
    const j = await r.json();
    const res = (j.features || []).map(f => {
      const p = f.properties || {}, g = f.geometry.coordinates;
      return { lat: g[1], lng: g[0], name: p.name || p.street || q, sub: [p.postcode, p.city && p.city !== p.name ? p.city : null, p.county, p.state, p.country].filter(Boolean).join(', ') };
    });
    if (res.length) return res;
  } catch (e) { errs.push(e.message); }
  try {
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=fr&q=' + encodeURIComponent(q));
    if (!r.ok) throw new Error('Nominatim ' + r.status);
    const j = await r.json();
    return j.map(x => { const parts = x.display_name.split(', '); return { lat: +x.lat, lng: +x.lon, name: parts[0], sub: parts.slice(1, 4).join(', ') }; });
  } catch (e) { errs.push(e.message); }
  throw new Error(errs.join(' · '));
}
function goTo(ll, z) {
  MAP.setView([ll.lat, ll.lng], z || 14); mp.p = { lat: ll.lat, lng: ll.lng }; pinP.setLatLng([ll.lat, ll.lng]); saveMap(); drawMap(true);
  $('map-res').hidden = true; $('map-q').blur();
}
$('map-sheet').firstElementChild.insertAdjacentHTML('afterend', '<div id="map-res" hidden style="background:var(--card);border-bottom:1px solid var(--line);max-height:45vh;overflow:auto"></div>');
$('map-form').addEventListener('submit', async e => {
  e.preventDefault();
  const q = $('map-q').value.trim(); if (!q) return;
  const m = q.replace(/,(?=\d)/g, '.').match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if (m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180) return goTo({ lat: +m[1], lng: +m[2] }, 15);
  const box = $('map-res');
  box.hidden = false; box.innerHTML = '<p class="mut small" style="margin:10px 14px">Recherche…</p>';
  try {
    const res = await geoSearch(q);
    if (!res.length) { box.innerHTML = '<p class="small" style="margin:10px 14px">Aucun lieu trouvé. Essaie avec la ville, ex. « Saint-Hippolyte, Doubs ».</p>'; return; }
    box.innerHTML = res.map((x, i) => `<button data-geo="${i}" style="margin:0;border-radius:0;text-align:left;background:transparent;border-bottom:1px solid var(--line);min-height:52px"><b>${esc(x.name)}</b><br><span class="small mut">${esc(x.sub)}</span></button>`).join('');
    box.querySelectorAll('[data-geo]').forEach(b => b.addEventListener('click', () => goTo(res[+b.dataset.geo])));
  } catch (err) {
    box.innerHTML = `<p class="warn small" style="margin:10px 14px">Recherche impossible : ${navigator.onLine === false ? 'pas de réseau.' : 'le service de recherche ne répond pas (' + esc(err.message) + '). Réessaie, ou colle des coordonnées.'}</p>`;
  }
});
$('map-q').addEventListener('input', () => { if (!$('map-q').value) $('map-res').hidden = true; });
