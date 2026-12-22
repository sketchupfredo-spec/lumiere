"use strict";
/* Lumière : habillage « posemètre ».
   - onglets en haut, sous le titre (barre fixe)
   - cartes façon écran de posemètre, touches façon boutons physiques
   - affichage du réglage comme un posemètre : tuiles T et ISO réglables (▲▼),
     grande ouverture avec dixièmes de diaphragme, échelle des ouvertures avec aiguille */

document.head.insertAdjacentHTML('beforeend', `<style>
:root{--bg:#060607;--card:#101114;--line:#24272e;--txt:#f2f3f5;--mut:#8d93a0;--acc:#ff9f2e;--key1:#2a2d34;--key2:#1a1c21;--lcd1:#15171b;--lcd2:#0b0c0e}
html,body{background:radial-gradient(120% 60% at 50% 0%,#15161a 0%,#060607 60%) fixed,#060607}
body{padding:0 0 calc(24px + env(safe-area-inset-bottom))!important}
/* Barre du haut : marque + onglets */
#topbar{position:sticky;top:0;z-index:15;padding-top:env(safe-area-inset-top);background:linear-gradient(#0c0d10,#0a0b0dee);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid #1d2026;box-shadow:0 8px 20px rgba(0,0,0,.45)}
#topbar header{padding:10px 14px 6px}
#topbar header h1{font-size:19px;font-weight:800;letter-spacing:5px;text-transform:uppercase;background:linear-gradient(180deg,#f4f5f7 0%,#a9adb5 55%,#e6e8eb 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
#topbar nav{position:static;border:0;background:transparent;padding:0 8px 8px;gap:5px;-webkit-backdrop-filter:none;backdrop-filter:none}
#topbar nav button{flex:1;padding:7px 0 6px;border-radius:11px;background:linear-gradient(var(--key1),var(--key2));border:1px solid #30333a;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 1px 2px rgba(0,0,0,.6);color:#b9bec8;font-size:10.5px;letter-spacing:.2px}
#topbar nav button svg{width:20px;height:20px}
#topbar nav button.on{color:var(--acc);background:linear-gradient(#34373f,#24272d);border-color:#4a4e58;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 0 0 1px rgba(255,159,46,.25),0 0 14px rgba(255,159,46,.18)}
/* Cartes façon écran, touches façon boutons */
.card{background:linear-gradient(180deg,var(--lcd1),var(--lcd2));border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.04),0 6px 18px rgba(0,0,0,.35)}
h2{color:#aeb3bd;letter-spacing:1.6px;font-size:12.5px}
button{background:linear-gradient(var(--key1),var(--key2));border:1px solid #30333a;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 1px 2px rgba(0,0,0,.55)}
button.primary{background:linear-gradient(#ffb04d,#ff8f1a);border-color:#ffb766;color:#1b1003;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 2px 8px rgba(255,143,26,.25)}
.seg{background:#08090b;border:1px solid #1f2228}
.seg button{border:0;box-shadow:none;background:transparent}
.seg button.on{background:linear-gradient(#34373f,#25282e);box-shadow:inset 0 1px 0 rgba(255,255,255,.1)}
select,input[type=number],input[type=text],input[type=search],input[type=date],input[type=datetime-local]{background:#08090b;border-color:#262931}
.grid2>div,.dof,.wx-day{background:#0a0b0e;border:1px solid #1d2026}
#ctxbar{margin-top:8px}
#stick{top:calc(var(--topH,110px) + 6px)!important;bottom:auto!important}
.pop{bottom:calc(70px + env(safe-area-inset-bottom))}
/* Le posemètre */
.meter{margin:4px 0 6px;border-radius:16px;padding:10px;background:linear-gradient(180deg,#121418,#07080a);border:1px solid #2b2e36;box-shadow:inset 0 2px 10px rgba(0,0,0,.8),inset 0 0 0 1px rgba(255,255,255,.02)}
.meter .mtiles{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.meter .tile{position:relative;border-radius:10px;background:linear-gradient(180deg,#5a5e66 0%,#3a3d44 45%,#2b2e34 100%);border:1px solid #6a6e77;box-shadow:inset 0 1px 0 rgba(255,255,255,.25);height:88px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.meter .tile .k{position:absolute;left:8px;top:4px;font-size:12px;color:#e9ebef;font-weight:600;letter-spacing:.5px}
.meter .tile .v{font-size:30px;font-weight:300;color:#fff;font-variant-numeric:tabular-nums;letter-spacing:.5px}
.meter .tile button{position:absolute;left:0;right:0;margin:0;padding:0;height:28px;background:transparent;border:0;box-shadow:none;color:#fff;font-size:16px;line-height:24px;opacity:.85}
.meter .tile button.up{top:0}.meter .tile button.dn{bottom:0}
.meter.ro .tile button{display:none}
.meter .info{display:flex;gap:10px;align-items:center;font-size:12.5px;color:#cfd3da;margin:8px 2px 2px;flex-wrap:wrap}
.meter .tag{font-size:10px;font-weight:800;padding:1px 4px;border-radius:3px;background:#3d79c6;color:#fff;letter-spacing:.3px}
.meter .tag.o{background:#e0801c}
.meter .fbig{display:flex;align-items:flex-end;justify-content:center;gap:6px;margin:4px 0 2px;min-height:86px}
.meter .fbig .F{font-size:22px;color:#fff;align-self:flex-start;margin-top:12px;font-weight:400}
.meter .fbig .n{font-size:76px;line-height:1;font-weight:300;color:#fff;font-variant-numeric:tabular-nums;letter-spacing:-1px}
.meter .fbig .d{font-size:34px;font-weight:300;color:#fff;margin-bottom:2px;min-width:20px}
.meter .fbig .ou{font-size:40px;font-weight:300;color:#ff5a4a;letter-spacing:2px;animation:blink 1s steps(2) infinite}
@keyframes blink{50%{opacity:.25}}
.meter svg.scale{display:block;width:100%;height:44px;margin-top:2px}
.meter .note{font-size:12px;color:#9aa0ad;text-align:center;margin-top:4px;min-height:16px}
.meter .note button{width:auto;display:inline;margin:0 0 0 6px;padding:2px 8px;font-size:12px;border-radius:8px}
.meter .pw{font-size:15px;color:#fff}.meter .pw b{color:var(--acc);font-size:20px;font-weight:600}
/* Posemètre compact dans le boîtier : tout le réglage conseillé tient à l'écran */
#dev-screen .meter{padding:8px;margin:2px 0 4px}
#dev-screen .meter .tile{height:64px}
#dev-screen .meter .tile .v{font-size:24px;line-height:1}
#dev-screen .meter .tile .k{font-size:11px;top:3px}
#dev-screen .meter .tile button{height:18px;line-height:14px;font-size:13px}
#dev-screen .meter .info{margin:6px 2px 0}
#dev-screen .meter .fbig{min-height:54px;margin:0}
#dev-screen .meter .fbig .F{font-size:18px;margin-top:6px}
#dev-screen .meter .fbig .n{font-size:52px}
#dev-screen .meter .fbig .d{font-size:27px}
#dev-screen .meter .fbig .ou{font-size:32px}
#dev-screen .meter svg.scale{height:36px;margin-top:0}
#dev-screen .meter .note{font-size:11px;margin-top:2px;line-height:1.3}
#dev-screen .meter .note:empty{display:none}
#dev-screen .card:has(#meter-expo) h2,#dev-screen #fl-rescard h2{margin-bottom:6px}
#ar .bot{padding-bottom:calc(env(safe-area-inset-bottom) + 54px)!important}
/* Mode nuit */
html.night{--key1:#140000;--key2:#0a0000;--lcd1:#080000;--lcd2:#030000}
html.night, html.night body{background:#000!important}
html.night #topbar{background:#000;border-color:#2a0000}
html.night #topbar header h1{background:none;color:#ff3b2f}
html.night #topbar nav button{background:#0d0000;border-color:#3a0000;color:#a8241c;box-shadow:none}
html.night #topbar nav button.on{color:#ff3b2f;border-color:#6a0000;box-shadow:none}
html.night button{background:#170000;border-color:#3a0000;box-shadow:none}
html.night button.primary{background:#5c0000;border-color:#7a0000}
html.night .card{background:#060000;box-shadow:none}
html.night .meter{background:#030000;border-color:#3a0000;box-shadow:none}
html.night .meter .tile{background:#1a0000;border-color:#4a0000;box-shadow:none}
html.night .meter .tile .k,html.night .meter .tile .v,html.night .meter .tile button,html.night .meter .fbig .F,html.night .meter .fbig .n,html.night .meter .fbig .d,html.night .meter .info,html.night .meter .pw{color:#ff3b2f}
html.night .meter .tag{background:#5c0000;color:#ff5a4a}
</style>`);

/* ---------- Onglets en haut ---------- */
(function () {
  const header = document.querySelector('header'), nav = document.querySelector('nav');
  const bar = document.createElement('div'); bar.id = 'topbar';
  header.parentNode.insertBefore(bar, header);
  bar.appendChild(header); bar.appendChild(nav);
  const sub = header.querySelector('h1 + span'); if (sub) sub.remove();
  const setH = () => document.documentElement.style.setProperty('--topH', bar.offsetHeight + 'px');
  setH(); addEventListener('resize', setH); setTimeout(setH, 300);
  // en changeant d'onglet, revenir en haut de la page
  document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => scrollTo(0, 0)));
})();

/* ---------- Le posemètre ---------- */
const F_FULL = [1, 1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22, 32, 45, 64, 90];
const T_LIST = [30, 25, 20, 15, 13, 10, 8, 6, 5, 4, 3.2, 2.5, 2, 1.6, 1.3, 1, 0.8, 0.6, 0.5, 0.4, 0.3].concat([4, 5, 6, 8, 10, 13, 15, 20, 25, 30, 40, 50, 60, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6400, 8000].map(n => 1 / n));
const ISO_LIST = [50, 64, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6400, 8000, 10000, 12800, 16000, 20000, 25600, 32000, 40000, 51200, 64000, 80000, 102400];
const tLabel = t => t >= 0.3 ? String(t).replace('.', ',') + '"' : String(Math.round(1 / t));
const nearest = (arr, v) => arr.reduce((b, x) => Math.abs(Math.log(x / v)) < Math.abs(Math.log(b / v)) ? x : b, arr[0]);
// Ouverture affichée = valeur réelle proposée par le boîtier (crans de 1/3) ; ouverture max/min de l'objectif telle quelle
const F_THIRDS = [1, 1.1, 1.2, 1.4, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.3, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22, 25, 29, 32, 36, 40, 45, 51, 57, 64, 72, 80, 90];
function fParts(N, lo, hi) {
  let v;
  if (lo && N <= lo * 1.03) v = lo;
  else if (hi && N >= hi / 1.03) v = hi;
  else { v = nearest(F_THIRDS, N); if (lo && v < lo) v = lo; if (hi && v > hi) v = hi; }
  v = Math.round(v * 10) / 10;
  return { n: String(v).replace('.', window.LANG === 'en' ? '.' : ','), d: '' };
}
function scaleSVG(N, lo, hi) {
  const W = 330, x = f => 12 + (2 * Math.log2(f)) / 13 * (W - 24);
  let g = '';
  F_FULL.forEach(f => {
    g += `<line x1="${x(f)}" y1="18" x2="${x(f)}" y2="26" stroke="#d9dce1" stroke-width="1"/>`;
    g += `<text x="${x(f)}" y="13" fill="#e6e8ec" font-size="10" text-anchor="middle">${String(f).replace('.', window.LANG === 'en' ? '.' : ',')}</text>`;
  });
  for (let k = 0; k <= 39; k++) { const xx = 12 + k / 3 / 13 * (W - 24); if (k % 3) g += `<line x1="${xx}" y1="21" x2="${xx}" y2="26" stroke="#7d828c" stroke-width="1"/>`; }
  if (lo && hi) g += `<rect x="${x(lo)}" y="28" width="${Math.max(2, x(hi) - x(lo))}" height="5" rx="1.5" fill="#f08a1c"/>`;
  if (N) {
    const xn = Math.max(10, Math.min(W - 10, x(N)));
    g += `<rect x="12" y="35" width="${Math.max(2, xn - 12)}" height="4" rx="1.5" fill="#3d79c6"/>`;
    g += `<line x1="${xn}" y1="16" x2="${xn}" y2="42" stroke="#ff3b2f" stroke-width="2"/><polygon points="${xn - 4},14 ${xn + 4},14 ${xn},20" fill="#ff3b2f"/>`;
  }
  return `<svg class="scale" viewBox="0 0 ${W} 44" preserveAspectRatio="none">${g}</svg>`;
}
function meterHTML(o) {
  const fp = o.N ? fParts(o.N, o.lo, o.hi) : null;
  const big = o.over ? '<span class="ou">OVER</span>' : o.under ? '<span class="ou">UNDER</span>' : fp ? `<span class="F">F</span><span class="n">${fp.n}</span><span class="d">${fp.d}</span>` : '<span class="n">– –</span>';
  return `<div class="mtiles">
      <div class="tile"><span class="k">T</span><button class="up" data-m="t+" aria-label="Vitesse plus rapide">︿</button><span class="v">${tLabel(o.t)}</span><button class="dn" data-m="t-" aria-label="Vitesse plus lente">﹀</button></div>
      <div class="tile"><span class="k">ISO</span><button class="up" data-m="i+" aria-label="ISO plus hauts">︿</button><span class="v">${o.iso}</span><button class="dn" data-m="i-" aria-label="ISO plus bas">﹀</button></div>
    </div>
    <div class="info">${o.info || ''}</div>
    <div class="fbig">${big}</div>
    ${scaleSVG(o.N, o.lo, o.hi)}
    <div class="note">${o.note || ''}</div>`;
}

/* Expo : le réglage conseillé, réglable comme sur un posemètre (même exposition) */
const MX = { base: null, t: null, iso: null };
$('result').insertAdjacentHTML('beforebegin', '<div class="meter" id="meter-expo"></div>');
$('result').style.display = 'none';
function renderMeterExpo() {
  const L = window.lastExpo; if (!L) return;
  const sig = [L.N, L.t, L.iso, L.f, L.mode].join('|');
  if (MX.base !== sig) { MX.base = sig; MX.t = L.t; MX.iso = L.iso; }
  const K = L.N * L.N / (L.t * L.iso); // même exposition : N² = K · t · ISO
  const Nraw = Math.sqrt(K * MX.t * MX.iso);
  const lo = L.aps[0], hi = L.aps[L.aps.length - 1];
  const changed = MX.t !== L.t || MX.iso !== L.iso;
  const under = Nraw < lo / 1.06, over = Nraw > hi * 1.06;
  const modeTxt = { portrait: 'Portrait', paysage: 'Paysage', mouvement: 'Mouvement', libre: 'Manuel' }[L.mode] || '';
  const ev = Math.round((L.ev) * 10) / 10;
  $('meter-expo').innerHTML = meterHTML({
    t: MX.t, iso: MX.iso, N: Math.max(lo, Math.min(hi, Nraw)), under, over, lo, hi,
    info: `<span class="tag" style="text-transform:uppercase">${modeTxt}</span><span>${L.f} mm</span><span class="tag o">IL</span><span>${String(ev).replace('.', ',')}</span>${L.comp ? `<span>${L.comp > 0 ? '+' : ''}${String(Math.round(L.comp / 3 * 10) / 10).replace('.', ',')} IL</span>` : ''}`,
    note: (under ? 'Pas assez de lumière pour cet objectif : vitesse plus lente ou ISO plus hauts.' : over ? 'Trop de lumière pour cet objectif : vitesse plus rapide, ISO plus bas ou filtre ND.' : changed ? 'Même exposition, réglée par toi' : store.get('meterHint', false) ? '' : '︿ ﹀ change T ou ISO : l\'ouverture suit') + (changed ? ' <button data-m="reset">↺ Conseillé</button>' : '')
  });
}
$('meter-expo').addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b) return;
  const m = b.dataset.m, L = window.lastExpo; if (!L) return;
  store.set('meterHint', true);
  if (m === 'reset') { MX.t = L.t; MX.iso = L.iso; }
  else if (m[0] === 't') {
    const list = T_LIST.filter(t => t >= BODY.tFast * 0.99 && t <= BODY.tLong * 1.01), i = list.indexOf(nearest(list, MX.t));
    MX.t = list[Math.max(0, Math.min(list.length - 1, i + (m === 't+' ? 1 : -1)))];
  } else {
    const list = ISO_LIST.filter(x => x >= BODY.isoMin && x <= BODY.isoMax), i = list.indexOf(nearest(list, MX.iso));
    MX.iso = list[Math.max(0, Math.min(list.length - 1, i + (m === 'i+' ? 1 : -1)))];
  }
  renderMeterExpo();
});
window.onExpoResult = renderMeterExpo;
renderMeterExpo();

/* Flash : affichage posemètre en lecture seule (le flash est calculé pour ces valeurs) */
$('fl-power-lab').insertAdjacentHTML('beforebegin', '<div class="meter ro" id="meter-flash"></div>');
function parseCam(txt) {
  const m = txt.replace(/\s+/g, ' ').match(/f\/([\d.,]+).*?(\d+\/\d+|[\d.,]+)\s*s.*?ISO\s*(\d+)/);
  if (!m) return null;
  const t = m[2].includes('/') ? 1 / +m[2].split('/')[1] : parseFloat(m[2].replace(',', '.'));
  return { N: parseFloat(m[1].replace(',', '.')), t, iso: +m[3] };
}
let flSig = '';
function renderMeterFlash() {
  const box = $('meter-flash'), cam = $('fl-cam').textContent, pw = $('fl-power').textContent.trim();
  const sig = cam + '|' + pw + '|' + (window.LANG || '');
  if (sig === flSig) return; flSig = sig;
  const c = parseCam(cam);
  if (!c) { box.hidden = true; $('fl-cam').style.display = ''; $('fl-power').style.display = ''; $('fl-power-lab').style.display = ''; return; }
  box.hidden = false; $('fl-cam').style.display = 'none'; $('fl-power').style.display = 'none'; $('fl-power-lab').style.display = 'none';
  let lo = null, hi = null;
  try { const a = apsFor(curLens(), ex.focal); lo = a[0]; hi = a[a.length - 1]; } catch (e) {}
  const F = flashById(fl.flashId);
  box.innerHTML = meterHTML({ t: c.t, iso: c.iso, N: c.N, lo, hi,
    info: `<span class="tag">⚡ M</span><span class="pw">${F ? F.short : 'Flash'} <b>${esc(pw)}</b></span>`,
    note: 'Le flash est réglé pour ces valeurs : change-les dans l\'appareil comme indiqué.' });
}
new MutationObserver(renderMeterFlash).observe($('fl-results'), { childList: true, subtree: true, characterData: true });
new MutationObserver(renderMeterFlash).observe($('fl-rescard'), { childList: true, subtree: true, characterData: true });
renderMeterFlash();

/* Le bandeau « résultat » suit le posemètre */
if (typeof stickTarget === 'function') {
  const _st = stickTarget;
  stickTarget = function () {
    const r = _st(); if (!r) return r;
    const tab = (document.querySelector('.tab.active') || { id: '' }).id.slice(4);
    if (tab === 'expo') r.el = $('meter-expo');
    if (tab === 'flash' && !$('meter-flash').hidden) r.el = $('meter-flash');
    return r;
  };
}
