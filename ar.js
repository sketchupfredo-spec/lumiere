"use strict";
/* Lumière : réalité augmentée.
   La caméra du téléphone filme ; par-dessus, on dessine la course du soleil, de la Lune et du cœur de la Voie lactée,
   l'horizon (réel si le relief a été calculé) et le sujet placé sur la carte.
   Principe : position GPS + date → direction de chaque astre ; boussole + gyroscope → direction visée ;
   champ de vision de la caméra → point de l'écran. Un étalonnage (toucher le vrai soleil ou la vraie Lune) corrige la boussole. */

document.head.insertAdjacentHTML('beforeend', `<style>
#ar{position:fixed;inset:0;z-index:60;background:#000;touch-action:none;overflow:hidden}
#ar video,#ar canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#ar .bar{position:absolute;left:0;right:0;display:flex;gap:6px;align-items:center;padding:8px;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#ar .top{top:0;padding-top:calc(env(safe-area-inset-top) + 8px)}
#ar .bot{bottom:0;flex-direction:column;align-items:stretch;padding-bottom:calc(env(safe-area-inset-bottom) + 8px)}
#ar button{width:auto;margin:0;min-height:44px;padding:8px 12px;background:rgba(40,43,54,.9);color:#fff;border-radius:12px;font-size:14px}
#ar button.on{background:var(--acc);color:#1a1205;font-weight:700}
#ar .row3{display:flex;gap:6px;align-items:center}
#ar .row3 button{flex:1}
#ar input[type=range]{flex:1;margin:0}
#ar .lbl{color:#fff;font-size:13px;line-height:1.3;flex:1;min-width:0}
#ar .lbl b{color:var(--acc)}
#ar-msg{pointer-events:none;position:absolute;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 70px);background:rgba(0,0,0,.7);color:#fff;border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.35}
body .pop{z-index:80}
html.night #ar button{background:#170000;color:#ff3b2f}
html.night #ar button.on{background:#5a0000;color:#ff6b5f}
html.night #ar .lbl,html.night #ar-msg{color:#ff3b2f}
</style>`);

document.body.insertAdjacentHTML('beforeend', `
<div id="ar" hidden>
  <video id="ar-video" playsinline muted autoplay></video>
  <canvas id="ar-canvas"></canvas>
  <div class="bar top">
    <button id="ar-close" aria-label="Fermer">✕</button>
    <div class="lbl" id="ar-head">—</div>
    <button id="ar-reset" hidden>↺ 0°</button>
    <button id="ar-cal">🎯 Étalonner</button>
  </div>
  <div id="ar-msg" hidden></div>
  <div class="bar bot">
    <div class="row3"><button id="ar-dm">‹ Jour</button><div class="lbl" id="ar-when" style="text-align:center"></div><button id="ar-dp">Jour ›</button></div>
    <div class="row3"><input type="range" id="ar-t" min="0" max="1439" step="5"><button id="ar-now">Maintenant</button></div>
    <div class="row3"><button data-ar="sun" class="on">☀️ Soleil</button><button data-ar="moon" class="on">🌙 Lune</button><button data-ar="mw" class="on">✦ Voie lactée</button></div>
  </div>
</div>`);

const AR = { on: false, stream: null, t: null, live: true, show: { sun: true, moon: true, mw: true },
  ori: null, offset: null, cal: 0, fov: store.get('arFov', 67), calMode: false, paths: null, pathKey: '', f: null, r: null, u: null, acc: null };

/* ---------- Étalonnage mémorisé, avec expiration ----------
   L'erreur de la boussole dépend du lieu (métal, voiture, bâtiment) et l'iPhone se recalibre parfois tout seul :
   l'étalonnage est oublié après un déplacement de plus d'1 km ou au bout de 8 heures. */
const CAL_KM = 1, CAL_H = 8;
function saveCal() {
  const P = arPos();
  store.set('arCal3', AR.cal ? { v: AR.cal, lat: P ? P.lat : null, lng: P ? P.lng : null, t: Date.now() } : null);
}
function checkCal(announce) {
  const c = store.get('arCal3', null);
  if (!c || !c.v) { AR.cal = 0; return; }
  const P = arPos();
  let why = null;
  if (Date.now() - c.t > CAL_H * 3600000) why = 'plus de ' + CAL_H + ' h';
  else if (P && c.lat != null && distTo(P, c) > CAL_KM * 1000) why = 'nouveau lieu';
  if (why) { AR.cal = 0; store.set('arCal3', null); if (announce !== false) arFlash(`Étalonnage précédent oublié (${why}). Réétalonne si les tracés sont décalés.`); }
  else AR.cal = c.v;
}

/* ---------- Capteurs ---------- */
function arOrient(e) {
  if (e.alpha == null || e.beta == null) return;
  let alphaAbs;
  if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) {
    // iOS : alpha est relatif ; on le recale lentement sur la boussole (gyroscope fluide + nord juste).
    // La boussole d'iOS donne la direction du HAUT du téléphone projeté à l'horizontale : quand le téléphone
    // penche en arrière (on vise au-dessus de l'horizon), cette projection pointe derrière soi → +180°.
    // Près de la verticale (téléphone droit), elle est instable : on ne s'en sert pas et le gyroscope prend le relais.
    const cb = Math.cos(e.beta * RAD);
    if (Math.abs(cb) > 0.25 || (AR.offset == null && Math.abs(cb) > 0.05)) {
      const off = norm180(e.alpha + e.webkitCompassHeading - 360 + (cb < 0 ? 180 : 0));
      AR.offset = AR.offset == null ? off : AR.offset + norm180(off - AR.offset) * 0.03;
    }
    if (AR.offset == null) return;
    alphaAbs = e.alpha - AR.offset;
    AR.acc = e.webkitCompassAccuracy;
  } else if (e.absolute || e.type === 'deviceorientationabsolute') alphaAbs = e.alpha;
  else return; // pas de nord : inutilisable
  AR.ori = { a: alphaAbs, b: e.beta, g: e.gamma };
}
// Matrice de rotation W3C (appareil → repère Est, Nord, Haut)
function arBasis() {
  if (!AR.ori) return null;
  const a = (AR.ori.a + AR.cal * -1) * RAD, b = AR.ori.b * RAD, g = AR.ori.g * RAD; // AR.cal : correction de cap (°), positive = vers l'est
  const cA = Math.cos(a), sA = Math.sin(a), cB = Math.cos(b), sB = Math.sin(b), cG = Math.cos(g), sG = Math.sin(g);
  const col1 = [cA * cG - sA * sB * sG, cG * sA + cA * sB * sG, -cB * sG];
  const col2 = [-cB * sA, cA * cB, sB];
  const col3 = [cG * sA * sB + cA * sG, sA * sG - cA * cG * sB, cB * cG];
  const f = col3.map(v => -v);
  const ang = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * RAD;
  const r = col1.map((v, i) => v * Math.cos(ang) - col2[i] * Math.sin(ang));
  const u = col1.map((v, i) => v * Math.sin(ang) + col2[i] * Math.cos(ang));
  // lissage léger des trois axes (réduit le tremblement), puis ré-orthonormalisation
  const k = 0.35, mix = (o, n) => o ? o.map((v, i) => v + (n[i] - v) * k) : n;
  const nrm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  AR.f = nrm(mix(AR.f, f)); AR.u = nrm(mix(AR.u, u));
  const dot = AR.u.reduce((s, v, i) => s + v * AR.f[i], 0);
  AR.u = nrm(AR.u.map((v, i) => v - dot * AR.f[i]));
  AR.r = [AR.u[1] * AR.f[2] - AR.u[2] * AR.f[1], AR.u[2] * AR.f[0] - AR.u[0] * AR.f[2], AR.u[0] * AR.f[1] - AR.u[1] * AR.f[0]].map(v => -v);
  return { f: AR.f, r: AR.r, u: AR.u };
}
const enu = (az, alt) => [Math.sin(az * RAD) * Math.cos(alt * RAD), Math.cos(az * RAD) * Math.cos(alt * RAD), Math.sin(alt * RAD)];
function arFocal(W, H) {
  const v = $('ar-video'), vw = v.videoWidth || 3, vh = v.videoHeight || 4;
  const fv = (Math.max(vw, vh) / 2) / Math.tan(AR.fov / 2 * RAD); // focale en pixels vidéo (FOV sur le grand côté)
  return fv * Math.max(W / vw, H / vh); // la vidéo est affichée en « cover »
}
function arProject(B, az, alt, W, H, F) {
  const t = enu(az, alt), z = t[0] * B.f[0] + t[1] * B.f[1] + t[2] * B.f[2];
  if (z <= 0.08) return null;
  const x = t[0] * B.r[0] + t[1] * B.r[1] + t[2] * B.r[2], y = t[0] * B.u[0] + t[1] * B.u[1] + t[2] * B.u[2];
  return [W / 2 + x / z * F, H / 2 - y / z * F];
}
function arUnproject(B, px, py, W, H, F) {
  const x = (px - W / 2) / F, y = -(py - H / 2) / F;
  const d = [0, 1, 2].map(i => B.f[i] + x * B.r[i] + y * B.u[i]), l = Math.hypot(...d);
  return { az: (Math.atan2(d[0], d[1]) / RAD + 360) % 360, alt: Math.asin(d[2] / l) / RAD };
}

/* ---------- Données à dessiner ---------- */
function arPos() { return gps && !activeSpot ? { lat: gps.lat, lng: gps.lng } : lat != null ? { lat, lng } : null; }
function arTime() { return AR.live ? new Date() : AR.t; }
function arDay() { const d = new Date(arTime()); d.setHours(0, 0, 0, 0); return d; }
function arBuildPaths() {
  const P = arPos(); if (!P) return null;
  const d0 = arDay(), key = d0.toDateString() + P.lat.toFixed(3) + P.lng.toFixed(3);
  if (AR.pathKey === key) return AR.paths;
  const sun = [], moon = [], mw = [];
  for (let m = 0; m <= 1440; m += 10) {
    const t = new Date(d0.getTime() + m * 60000), s = sunPos(t, P.lat, P.lng);
    sun.push({ t, az: s.az, alt: s.alt + (s.alt > -1 ? refr(Math.max(s.alt, -1)) : 0), h: m % 60 === 0 });
  }
  // Lune et Voie lactée : de midi au lendemain midi (la nuit en entier)
  for (let m = 720; m <= 2160; m += 10) {
    const t = new Date(d0.getTime() + m * 60000), mo = moonPos(t, P.lat, P.lng), g = altAz(t, P.lat, P.lng, GC.ra, GC.dec), s = sunPos(t, P.lat, P.lng);
    moon.push({ t, az: mo.az, alt: mo.alt + (mo.alt > -1 ? refr(Math.max(mo.alt, -1)) : 0), h: m % 60 === 0 });
    mw.push({ t, az: g.az, alt: g.alt, h: m % 60 === 0, dark: s.alt < -12 });
  }
  AR.paths = { sun, moon, mw }; AR.pathKey = key;
  return AR.paths;
}

/* ---------- Dessin ---------- */
const cv = $('ar-canvas'), cx = cv.getContext('2d');
function arDraw() {
  if (!AR.on) return;
  requestAnimationFrame(arDraw);
  const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
  const night = document.documentElement.classList.contains('night');
  const C = night ? { sun: '#ff3b2f', moon: '#ff6b5f', mw: '#ff3b2f', hz: '#ff3b2f', txt: '#ff3b2f', subj: '#ff3b2f' } : { sun: '#ffd84d', moon: '#9fc5ff', mw: '#c9b8ff', hz: '#5fd38d', txt: '#ffffff', subj: '#5fd38d' };
  if (!AR.stream) { cx.fillStyle = '#0b0c10'; cx.fillRect(0, 0, W, H); }
  const B = arBasis(), P = arPos();
  if (!B || !P) {
    arMsg(!P ? 'Position inconnue : active ta position (onglet Soleil, Expo ou Nuit).' : 'En attente de la boussole… Tiens le téléphone droit devant toi. Si rien ne bouge, autorise « Mouvement et orientation » pour Safari.');
    return;
  }
  if (!AR.calMode && Date.now() - (AR.lastCalCheck || 0) > 10000) { AR.lastCalCheck = Date.now(); if (AR.cal) checkCal(); }
  if (AR.live && (!AR.lastLbl || Date.now() - AR.lastLbl > 1000)) { AR.lastLbl = Date.now(); arUpdateWhen(); }
  const F = arFocal(W, H), pr = (az, alt) => arProject(B, az, alt, W, H, F);
  const paths = arBuildPaths(), now = arTime();
  cx.lineCap = 'round'; cx.lineJoin = 'round';
  cx.font = '600 13px -apple-system, system-ui, sans-serif';
  const label = (txt, p, col, dx = 8, dy = -8) => { const w = cx.measureText(txt).width; let x = p[0] + dx; if (x + w > W - 6) x = p[0] - Math.abs(dx) - w; x = Math.max(6, x); cx.fillStyle = 'rgba(0,0,0,.55)'; cx.fillRect(x - 3, p[1] + dy - 12, w + 6, 16); cx.fillStyle = col; cx.fillText(txt, x, p[1] + dy); };
  const poly = (pts, col, width, dash) => {
    cx.strokeStyle = col; cx.lineWidth = width; cx.setLineDash(dash || []); cx.beginPath(); let pen = false, last = null;
    pts.forEach(q => { const p = q ? pr(q.az, q.alt) : null; if (!p || (last && Math.hypot(p[0] - last[0], p[1] - last[1]) > W)) { pen = false; last = null; return; } pen ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); pen = true; last = p; });
    cx.stroke(); cx.setLineDash([]);
  };
  // Horizon astronomique (0°) et graduations
  const hz = []; for (let a = 0; a <= 360; a += 2) hz.push({ az: a, alt: 0 });
  poly(hz, 'rgba(255,255,255,.35)', 1, [6, 6]);
  for (let a = 0; a < 360; a += 15) {
    const p = pr(a, 0); if (!p) continue;
    cx.strokeStyle = 'rgba(255,255,255,.6)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(p[0], p[1] - (a % 45 ? 5 : 10)); cx.lineTo(p[0], p[1] + (a % 45 ? 5 : 10)); cx.stroke();
    if (a % 45 === 0) label(cardinal(a), p, C.txt, -8, 26);
  }
  // Horizon réel (relief + bâtiments + arbres) s'il a été calculé sur la carte pour cet endroit
  if (typeof hzValid === 'function' && hzValid(P.lat, P.lng)) {
    const real = []; for (let a = 0; a <= 360; a += 1) real.push({ az: a, alt: horizonAt(a) });
    poly(real, C.hz, 2);
  }
  // Courses et positions
  const drawBody = (list, col, isNow, name, glyph, onlyIf) => {
    const pts = list.map(q => (!onlyIf || onlyIf(q)) && q.alt > -8 ? q : null);
    poly(pts.map(q => q && q.alt < 0 ? null : q), col, 3);
    poly(pts.map(q => q && q.alt >= 0 ? null : q), col + '66', 2, [4, 6]);
    list.forEach(q => {
      if (!q.h || q.alt < -4 || (onlyIf && !onlyIf(q))) return;
      const p = pr(q.az, q.alt); if (!p) return;
      cx.fillStyle = col; cx.beginPath(); cx.arc(p[0], p[1], 3.5, 0, 7); cx.fill();
      label(q.t.getHours() + 'h', p, C.txt, 6, -6);
    });
    const c = isNow; if (!c) return;
    const p = pr(c.az, c.alt); if (!p) return;
    cx.fillStyle = col; cx.strokeStyle = '#000'; cx.lineWidth = 2;
    cx.beginPath(); cx.arc(p[0], p[1], 13, 0, 7); cx.fill(); cx.stroke();
    cx.fillStyle = '#000'; cx.font = '700 14px system-ui'; cx.textAlign = 'center'; cx.fillText(glyph, p[0], p[1] + 5); cx.textAlign = 'left';
    cx.font = '600 13px -apple-system, system-ui, sans-serif';
    label(`${name} ${hhmm(now)} · ${Math.round(c.alt)}°`, p, C.txt, 16, 4);
  };
  if (paths) {
    if (AR.show.mw) { const g = altAz(now, P.lat, P.lng, GC.ra, GC.dec); drawBody(paths.mw, C.mw, sunPos(now, P.lat, P.lng).alt < -12 && g.alt > -2 ? g : null, 'Voie lactée', '✦', q => q.dark); }
    if (AR.show.moon) { const m = moonPos(now, P.lat, P.lng); drawBody(paths.moon, C.moon, m.alt > -2 ? { az: m.az, alt: m.alt + refr(Math.max(m.alt, -1)) } : null, `Lune ${Math.round(moonIllum(now).fraction * 100)} %`, '☾'); }
    if (AR.show.sun) {
      const s = sunPos(now, P.lat, P.lng);
      // Heure dorée : portion de la course entre −4° et +6°
      poly(paths.sun.map(q => q.alt >= -4 && q.alt <= 6 ? q : null), '#ff9a3c', 7);
      drawBody(paths.sun, C.sun, s.alt > -2 ? { az: s.az, alt: s.alt + refr(Math.max(s.alt, -1)) } : null, 'Soleil', '☀');
    }
  }
  // Sujet placé sur la carte (si tu es sur place)
  if (typeof mp !== 'undefined' && mp.s && distTo(P, mp.s) < 30000 && distTo(P, mp.s) > 3) {
    const az = bearingTo(P, mp.s), alt = (typeof subjectAngle === 'function' && subjectAngle(P, mp.s)) || 0, p = pr(az, alt);
    if (p) { cx.strokeStyle = C.subj; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(p[0], p[1], 16, 0, 7); cx.moveTo(p[0] - 24, p[1]); cx.lineTo(p[0] + 24, p[1]); cx.moveTo(p[0], p[1] - 24); cx.lineTo(p[0], p[1] + 24); cx.stroke(); label('🎯 Sujet · ' + fmtDist(distTo(P, mp.s)), p, C.subj, 20, -18); }
  }
  // Réticule central + direction visée
  const c = arUnproject(B, W / 2, H / 2, W, H, F);
  cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(W / 2 - 12, H / 2); cx.lineTo(W / 2 + 12, H / 2); cx.moveTo(W / 2, H / 2 - 12); cx.lineTo(W / 2, H / 2 + 12); cx.stroke();
  $('ar-head').innerHTML = `Visée <b>${Math.round(c.az)}° ${cardinal(c.az)}</b> · ${c.alt >= 0 ? '+' : ''}${Math.round(c.alt)}°` + (AR.cal ? ` <span style="opacity:.7">(étalonné ${AR.cal > 0 ? '+' : ''}${Math.round(AR.cal * 10) / 10}°)</span>` : '');
  if (AR.tapMark && Date.now() - AR.tapMark.t < 1500) { cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.beginPath(); cx.arc(AR.tapMark.x, AR.tapMark.y, 22, 0, 7); cx.stroke(); }
  if (AR.flash && Date.now() - arFlashT < 5000) arMsg(AR.flash);
  else if (AR.calMode) arMsg('Touche le centre du <b>vrai</b> soleil ou de la <b>vraie</b> Lune à l\'écran. Tu peux aussi <b>glisser ton doigt</b> à gauche ou à droite pour amener le tracé dessus.');
  else if (AR.acc != null && (AR.acc < 0 || AR.acc > 20)) arMsg(`Boussole imprécise (±${AR.acc < 0 ? '?' : Math.round(AR.acc)}°) : éloigne-toi des objets métalliques et décris un 8 avec le téléphone, ou touche « Étalonner ».`);
  else arMsg('');
}
function arMsg(h) { const m = $('ar-msg'); if (!h) { m.hidden = true; return; } if (m.innerHTML !== h) m.innerHTML = h; m.hidden = false; }

/* ---------- Commandes ---------- */
function arUpdateWhen() {
  const t = arTime();
  $('ar-when').innerHTML = (AR.live ? '<b>Maintenant</b> · ' : '') + t.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + hhmm(t);
  $('ar-t').value = t.getHours() * 60 + t.getMinutes();
  $('ar-now').classList.toggle('on', AR.live);
}
async function openAR(opts) {
  opts = opts || {};
  AR.live = !opts.time; AR.t = opts.time ? new Date(opts.time) : null;
  $('ar').hidden = false; AR.on = true; AR.f = AR.r = AR.u = null;
  checkCal(); AR.lastCalCheck = Date.now();
  arUpdateWhen();
  // Les deux autorisations partent du même toucher (exigé par iOS)
  const pOri = (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') ? DeviceOrientationEvent.requestPermission().catch(() => 'denied') : Promise.resolve('granted');
  const pCam = navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }).catch(e => e) : Promise.resolve(new Error('pas de caméra'));
  window.addEventListener('deviceorientationabsolute', arOrient);
  window.addEventListener('deviceorientation', arOrient);
  requestAnimationFrame(arDraw);
  const [ori, cam] = await Promise.all([pOri, pCam]);
  if (!AR.on) { if (cam && cam.getTracks) cam.getTracks().forEach(t => t.stop()); return; }
  if (cam && cam.getTracks) { AR.stream = cam; $('ar-video').srcObject = cam; $('ar-video').play().catch(() => {}); }
  else pop('Caméra indisponible : les tracés s\'affichent sur fond noir. Autorise la caméra pour Safari dans Réglages si tu veux l\'image.');
  if (ori !== 'granted') pop('Sans l\'accès « Mouvement et orientation », la réalité augmentée ne peut pas suivre le téléphone.');
}
function closeAR() {
  AR.on = false; $('ar').hidden = true; AR.calMode = false;
  window.removeEventListener('deviceorientationabsolute', arOrient);
  window.removeEventListener('deviceorientation', arOrient);
  if (AR.stream) { AR.stream.getTracks().forEach(t => t.stop()); AR.stream = null; $('ar-video').srcObject = null; }
}
$('ar-close').addEventListener('click', closeAR);
$('ar-now').addEventListener('click', () => { AR.live = true; AR.t = null; arUpdateWhen(); });
$('ar-t').addEventListener('input', e => { const d = arDay(); AR.t = new Date(d.getTime() + e.target.value * 60000); AR.live = false; arUpdateWhen(); });
['ar-dm', 'ar-dp'].forEach(id => $(id).addEventListener('click', () => { const t = new Date(arTime()); t.setDate(t.getDate() + (id === 'ar-dp' ? 1 : -1)); AR.t = t; AR.live = false; arUpdateWhen(); }));
document.querySelectorAll('#ar [data-ar]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.ar; AR.show[k] = !AR.show[k]; b.classList.toggle('on', AR.show[k]); }));
$('ar-cal').addEventListener('click', () => {
  AR.calMode = !AR.calMode; $('ar-cal').classList.toggle('on', AR.calMode);
  $('ar-cal').textContent = AR.calMode ? '✓ Terminé' : '🎯 Étalonner';
  $('ar-reset').hidden = !AR.calMode;
  if (!AR.calMode) saveCal();
});
function arCalibrateAt(x, y) {
  const B = arBasis(), P = arPos();
  if (!B || !P) { arFlash('Boussole pas encore prête : attends que les tracés apparaissent.'); return; }
  const W = innerWidth, H = innerHeight, F = arFocal(W, H), now = arTime();
  const tapped = arUnproject(B, x, y, W, H, F);
  const cands = [];
  const s = sunPos(now, P.lat, P.lng); if (s.alt > -1) cands.push(Object.assign({ n: 'le soleil' }, s));
  const m = moonPos(now, P.lat, P.lng); if (m.alt > -1) cands.push(Object.assign({ n: 'la Lune' }, m));
  if (!cands.length) { arFlash('Ni le soleil ni la Lune ne sont levés à l\'heure affichée. Touche « Maintenant » si besoin.'); return; }
  const best = cands.sort((a, b) => Math.abs(norm180(a.az - tapped.az)) - Math.abs(norm180(b.az - tapped.az)))[0];
  const d = norm180(best.az - tapped.az);
  if (Math.abs(d) > 90) { arFlash(`Ce point est à ${Math.round(Math.abs(d))}° de ${best.n} calculé${best.n === 'la Lune' ? 'e' : ''} : vise-le et touche son centre, ou fais glisser ton doigt pour caler à la main.`); return; }
  AR.cal = AR.cal + d; saveCal(); // le cap affiché était décalé de d : on le corrige
  AR.calMode = false; $('ar-cal').classList.remove('on'); $('ar-cal').textContent = '🎯 Étalonner'; $('ar-reset').hidden = true;
  AR.tapMark = { x, y, t: Date.now() };
  arFlash(`✓ Étalonné sur ${best.n} : boussole corrigée de ${d > 0 ? '+' : ''}${Math.round(d * 10) / 10}°.`);
}
let arFlashT = 0;
function arFlash(h) { AR.flash = h; arFlashT = Date.now(); }
// Toucher = étalonner sur l'astre ; glisser à gauche/droite = décaler les tracés à la main
let arPtr = null;
$('ar').addEventListener('pointerdown', e => { if (e.target.closest('.bar')) return; arPtr = { x: e.clientX, y: e.clientY, cal: AR.cal, moved: false }; });
$('ar').addEventListener('pointermove', e => {
  if (!arPtr || !AR.calMode) return;
  const dx = e.clientX - arPtr.x;
  if (Math.abs(dx) > 10) arPtr.moved = true;
  if (arPtr.moved) { const W = innerWidth, F = arFocal(W, innerHeight); AR.cal = arPtr.cal - Math.atan(dx / F) / RAD; }
});
$('ar').addEventListener('pointerup', e => {
  if (!arPtr) return;
  const p = arPtr; arPtr = null;
  if (!AR.calMode) return;
  if (p.moved) { saveCal(); arFlash(`Calé à la main : ${AR.cal > 0 ? '+' : ''}${Math.round(AR.cal * 10) / 10}°. Touche « Étalonner » pour finir.`); return; }
  arCalibrateAt(e.clientX, e.clientY);
});
$('ar-reset').addEventListener('click', () => { AR.cal = 0; saveCal(); arFlash('Étalonnage remis à zéro.'); });
$('ar').addEventListener('pointercancel', () => { arPtr = null; });
document.addEventListener('visibilitychange', () => { if (document.hidden && AR.on) closeAR(); });

/* ---------- Points d'entrée ---------- */
$('dial').insertAdjacentHTML('afterend', '<button id="btn-ar-sun">📷 Réalité augmentée : soleil, Lune, Voie lactée</button>');
$('btn-ar-sun').addEventListener('click', () => openAR({ time: when || null }));
$('lp-card').insertAdjacentHTML('beforebegin', '<div class="card" style="padding:10px 14px"><button class="primary" id="btn-ar-night" style="margin:0">📷 Voir la Lune et la Voie lactée en réalité augmentée</button></div>');
$('btn-ar-night').addEventListener('click', () => openAR({ time: when || null }));
$('map-use').closest('.btns').insertAdjacentHTML('afterend', '<button id="btn-ar-map">📷 Vérifier sur place en réalité augmentée</button>');
$('btn-ar-map').addEventListener('click', () => {
  const P = arPos();
  if (P && mp.p && distTo(P, mp.p) > 2000) pop('Tu n\'es pas au point rouge : la réalité augmentée utilise ta position réelle (GPS). Le sujet n\'apparaît que si tu es à moins de 30 km.');
  openAR({ time: mapDate() });
});
// pour les tests
window.__ar = { AR, arProject, arUnproject, arBasis, arFocal };
