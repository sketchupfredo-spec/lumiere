"use strict";
/* Lumière : ergonomie.
   - navigation : Carte et Nuit dans la barre du bas, Niveau dans Outils, Matériel derrière ⚙️
   - état visible : bandeau lieu · moment · matériel en haut de chaque onglet
   - résultat toujours accessible (bandeau collant) et explications repliées
   - glossaire : touche un terme souligné (IL, NPF, HSS…) pour son explication
   - annulation : « Annuler » après les actions de la carte
   - zones tactiles d'au moins 44 px */

document.head.insertAdjacentHTML('beforeend', `<style>
.seg button{min-height:44px}
button.del{min-height:44px;padding:10px 12px}
details.tool summary{min-height:48px}
#btn-gear{width:auto;margin:0 0 0 auto;padding:6px 12px;font-size:18px;background:#252833;border-radius:20px;min-height:44px}
#btn-night{margin-left:6px!important;min-height:44px}
html.night #btn-gear{background:#170000}
button.back{width:auto;margin:10px 12px 0;padding:10px 6px;min-height:44px;background:transparent;color:var(--acc);font-weight:700}
html.night button.back{background:transparent}
details.more{margin-top:12px;border-top:1px solid var(--line)}
details.more summary{min-height:44px;display:flex;align-items:center;gap:6px;font-weight:700;cursor:pointer;list-style:none}
details.more summary::-webkit-details-marker{display:none}
details.fold summary{display:flex;align-items:center;cursor:pointer;list-style:none;min-height:36px}
details.fold summary::-webkit-details-marker{display:none}
details.fold summary h2{margin:0}
details.fold summary::after{content:'›';margin-left:auto;font-size:22px;color:var(--mut);transition:transform .2s}
details.fold[open] summary::after{transform:rotate(90deg)}
details.fold[open] summary{margin-bottom:10px}
details.more summary::after{content:'›';margin-left:auto;font-size:22px;color:var(--mut);transition:transform .2s}
details.more[open] summary::after{transform:rotate(90deg)}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px}
.tiles button{margin:0;min-height:64px;text-align:left;padding:10px 12px;border-radius:14px;background:var(--card);border:1px solid var(--line);font-weight:700;line-height:1.25}
.tiles button span{display:block;font-weight:400;font-size:12px;color:var(--mut);margin-top:2px}
#ctxbar{display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;margin:6px 0 0;padding:0 12px}
#ctxbar::-webkit-scrollbar{display:none}
#ctxbar>*{flex:none;white-space:nowrap}
#ctxbar button{width:auto;margin:0;padding:6px 10px;min-height:34px;font-size:12.5px;border-radius:16px;background:#1a1c22;border:1px solid var(--line);color:var(--txt);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ctxbar button.warnc{border-color:#7a5a20;color:var(--acc)}
.gl{border-bottom:1px dotted currentColor;cursor:help}
.pop{position:fixed;left:10px;right:10px;bottom:calc(74px + env(safe-area-inset-bottom));z-index:40;background:#2a2d38;color:var(--txt);border:1px solid #3a3e4a;border-radius:14px;padding:12px 14px;box-shadow:0 6px 24px rgba(0,0,0,.5);font-size:14.5px;line-height:1.4}
.pop b{color:var(--acc)}
.pop .row2{display:flex;gap:8px;align-items:center}
.pop .row2 button{width:auto;margin:0 0 0 auto;padding:8px 14px;min-height:40px;background:var(--acc);color:#1a1205;font-weight:700}
#stick{position:fixed;left:10px;right:10px;bottom:calc(66px + env(safe-area-inset-bottom));z-index:30;margin:0;width:auto;padding:10px 14px;min-height:44px;border-radius:14px;background:#2a2d38;border:1px solid var(--acc);color:var(--txt);font-size:15px;text-align:left;box-shadow:0 4px 18px rgba(0,0,0,.45)}
#stick em{color:var(--acc);font-style:normal;font-weight:700}
#tab-tools details.tool:not([open]){display:none}
header > span{display:none}
html.night .pop, html.night #stick{background:#120000;border-color:#5a0000}
</style>`);

/* ---------- Navigation ---------- */
let prevTab = 'sun';
const _showTab = showTab;
showTab = function (name) {
  const cur = (document.querySelector('.tab.active') || { id: 'tab-sun' }).id.slice(4);
  if (cur !== name && cur !== 'gear') prevTab = cur;
  _showTab(name);
  if (name === 'level') document.querySelector('nav button[data-tab=tools]').classList.add('on');
  if (name === 'night') showAstroPane(store.get('astroPane', 'set'));
  setNight(name === 'night'); // écran rouge automatique dans l'onglet Nuit
  closePop(); refreshCtx(); refreshStick();
};
$('btn-gear').addEventListener('click', () => showTab('gear'));
document.querySelectorAll('button.back').forEach(b => b.addEventListener('click', () => showTab(b.dataset.back === 'prev' ? prevTab : b.dataset.back)));

// Nuit & étoiles devient un onglet à part entière
(function () {
  const t = $('tab-night'), d = $('tool-astro');
  t.appendChild(d);
  d.open = true;
  d.querySelector('summary').style.display = 'none';
  d.insertAdjacentHTML('afterbegin', '<h2 style="margin-top:0">🌌 Nuit &amp; étoiles</h2>');
})();

// Outils : une grille de tuiles au lieu d'une liste repliée
(function () {
  const items = [
    ['level', '📐 Niveau', 'Mettre l\'appareil d\'aplomb'],
    ['tool-nd', '⏳ Pose longue', 'Filtre ND, chrono'],
    ['tool-tl', '🎞️ Timelapse', 'Intervalle, nombre de vues'],
    ['tool-wb', '🌡️ Balance des blancs', 'Kelvins selon la lumière'],
    ['tool-log', '📓 Carnet', 'Tes prises de vue'],
    ['tool-help', '📘 Aide-mémoire', 'Menus du ' + CAM],
  ];
  $('tool-tiles').innerHTML = items.map(([id, t, sub]) => `<button data-tool="${id}">${t}<span>${sub}</span></button>`).join('');
  $('tool-tiles').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const id = b.dataset.tool;
    if (id === 'level') return showTab('level');
    const d = $(id); if (!d) return;
    document.querySelectorAll('#tab-tools details.tool').forEach(x => { if (x !== d) x.open = false; });
    d.open = true;
    d.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();

/* ---------- Bandeau d'état : lieu · moment · matériel ---------- */
document.querySelector('header').insertAdjacentHTML('afterend', '<div id="ctxbar"><button id="ctx-loc"></button><button id="ctx-time"></button><button id="ctx-gear"></button></div>');
let ctxSig = '';
function refreshCtx() {
  const tab = (document.querySelector('.tab.active') || { id: '' }).id.slice(4);
  const loc = activeSpot ? '📍 ' + activeSpot.name : lat != null ? '📍 Ma position' : '📍 Position non activée';
  const time = when ? '🕒 ' + when.toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '🕒 Maintenant';
  const l = curLens();
  let gear = '📷 ' + CAM + ' · ' + (l.short || l.name.replace(/^(Sony|Canon|Nikon|Fujifilm|Panasonic Lumix|Panasonic|OM System)\s+/i, '').replace(/\s+f\/.*$/, '').replace(/\s*\(.*\)$/, ''));
  if (tab === 'flash') { const F = flashById(fl.flashId); gear += F ? ' · ⚡ ' + F.short : ' · ⚡ aucun flash'; }
  if (tab === 'night') gear = '📷 ' + CAM;
  const sig = [loc, time, gear, tab, lat == null].join('|');
  if (sig === ctxSig) return;
  ctxSig = sig;
  $('ctx-loc').textContent = loc; $('ctx-loc').classList.toggle('warnc', lat == null || !!activeSpot);
  $('ctx-time').textContent = time; $('ctx-time').classList.toggle('warnc', !!when);
  $('ctx-gear').textContent = gear;
  $('ctxbar').hidden = tab === 'gear' || tab === 'level' || tab === 'map';
}
$('ctx-loc').addEventListener('click', () => {
  if (activeSpot) return pop(`Les calculs utilisent <b>${esc(activeSpot.name)}</b>, pas ta position.`, 'Revenir à ma position', () => useSpot(null));
  if (lat == null) { showTab('sun'); return; }
  pop('Les calculs (soleil, météo, nuit) utilisent ta position GPS. Pour un autre lieu : choisis un spot, ou un point sur la <b>Carte</b> puis « Préparer ma sortie ».', 'Ouvrir la carte', () => openMap());
});
$('ctx-time').addEventListener('click', () => {
  if (when) return pop('Les calculs sont faits pour ce moment-là, pas pour maintenant.', 'Revenir à maintenant', () => { $('btn-now').click(); refreshCtx(); });
  showTab('sun'); $('when').scrollIntoView({ behavior: 'smooth', block: 'center' });
  pop('Les calculs sont faits pour <b>maintenant</b>. Change la date et l\'heure ici pour préparer une autre sortie.');
});
$('ctx-gear').addEventListener('click', () => showTab('gear'));

/* ---------- Résultat toujours accessible ---------- */
document.body.insertAdjacentHTML('beforeend', '<button id="stick" hidden></button>');
function stickTarget() {
  const tab = (document.querySelector('.tab.active') || { id: '' }).id.slice(4);
  if (tab === 'expo') return { el: $('result'), html: '🎯 <em>' + esc($('result').innerText) + '</em>' };
  if (tab === 'flash' && !$('fl-results').hidden) {
    const cam = $('fl-cam').innerText.trim(), pw = $('fl-power').innerText.trim();
    if (!cam) return { el: $('fl-power-lab'), html: '⚡ <em>Voir les 2 réglages conseillés</em>' };
    return { el: $('fl-power'), html: '⚡ <em>' + esc(pw) + '</em> · ' + esc(cam) };
  }
  return null;
}
function refreshStick() {
  const t = stickTarget(), s = $('stick');
  if (!t || !$('map-sheet').hidden) { s.hidden = true; return; }
  const r = t.el.getBoundingClientRect();
  const visible = r.bottom > 60 && r.top < innerHeight - 80;
  s.hidden = visible || !$('meter-sheet').hidden;
  if (!s.hidden && s.dataset.h !== t.html) { s.innerHTML = t.html + ' <span class="mut" style="float:right">voir ↓</span>'; s.dataset.h = t.html; }
}
$('stick').addEventListener('click', () => { const t = stickTarget(); if (t) t.el.closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
addEventListener('scroll', refreshStick, { passive: true });
setInterval(() => { refreshCtx(); refreshStick(); }, 1000);

/* ---------- Bulle d'info + annulation ---------- */
let popTimer = null;
function closePop() { const p = $('pop'); if (p) p.remove(); clearTimeout(popTimer); }
function pop(html, actLabel, act, ms) {
  closePop();
  document.body.insertAdjacentHTML('beforeend', `<div class="pop" id="pop" role="status"><div class="row2"><div>${html}</div>${actLabel ? `<button id="pop-act">${actLabel}</button>` : ''}</div></div>`);
  if (actLabel) $('pop-act').addEventListener('click', e => { e.stopPropagation(); closePop(); act(); });
  popTimer = setTimeout(closePop, ms || (actLabel ? 8000 : 9000));
}
document.addEventListener('click', e => { if ($('pop') && !e.target.closest('#pop') && !e.target.closest('.gl') && !e.target.closest('#ctxbar')) closePop(); }, true);

/* ---------- Glossaire : termes soulignés, touche pour l'explication ---------- */
let GLOSS = {
  'IL': ['Indice de lumination', 'La quantité de lumière d\'une scène. +1 IL = deux fois plus de lumière. Plein soleil ≈ IL 15, intérieur ≈ IL 7, rue la nuit ≈ IL 4. « −1 IL » = une image deux fois plus sombre.'],
  'NPF': ['Règle NPF', 'Le temps de pose maximal pour que les étoiles restent des points nets, selon l\'ouverture, la focale et la taille des pixels du capteur. Plus précise que l\'ancienne règle des 500.'],
  'HSS': ['Synchro haute vitesse', 'Permet d\'utiliser le flash plus vite que la vitesse de synchro (1/160 s sur le ' + CAM + '), par exemple en plein soleil à grande ouverture. Le flash perd alors beaucoup de puissance.'],
  'GN': ['Nombre guide', 'La puissance d\'un flash. À ISO 100 et pleine puissance, portée (m) ≈ GN ÷ ouverture. GN 32 à f/4 → 8 m.'],
  'ND': ['Filtre ND (gris neutre)', 'Assombrit toute l\'image sans changer les couleurs : pour poser longtemps (eau soyeuse) ou ouvrir grand en plein soleil. ND8 = 3 crans, ND1000 = 10 crans.'],
  'CPL': ['Polarisant circulaire', 'Supprime les reflets (eau, vitres, feuilles) et assombrit le ciel bleu. Tourne-le pour doser l\'effet. Il fait perdre environ 1 à 1,5 IL.'],
  'TTL': ['Mode TTL', 'Le flash calcule lui-même sa puissance. Pratique quand ça bouge ; le mode M (puissance fixe) donne des résultats plus réguliers.'],
  'OSS': ['Stabilisation (OSS)', 'Stabilisateur optique des objectifs Sony : permet des vitesses plus lentes à main levée. À couper sur trépied.'],
  'hyperfocale': ['Hyperfocale', 'La distance de mise au point qui rend tout net de la moitié de cette distance jusqu\'à l\'infini. Idéale en paysage.'],
  'bokeh': ['Bokeh', 'Le flou d\'arrière-plan. Les points lumineux deviennent des bulles. Plus fort à grande ouverture (petit nombre f/), sujet proche et fond éloigné.'],
  'CTO': ['Gel CTO', 'Filtre orange posé sur le flash pour lui donner la couleur des lampes ou de l\'éclairage de rue. Avec la balance des blancs « Tungstène », peau et décor ont la même couleur.'],
  'eye af': ['Eye AF', 'L\'autofocus détecte et suit l\'œil du sujet (humain ou animal). Très fiable en portrait sur le ' + CAM + '.'],
  'af-c': ['AF-C', 'Autofocus continu : la mise au point suit le sujet tant que tu gardes le déclencheur à mi-course.'],
  'zébras': ['Zébras', 'Rayures affichées sur l\'écran du ' + CAM + ' là où l\'image est trop claire (brûlée). Réglage conseillé : 100+.'],
  'bulb': ['Pose B (Bulb)', 'L\'obturateur reste ouvert tant que tu appuies : pour les poses de plus de 30 s, avec une télécommande.'],
  'heure dorée': ['Heure dorée', 'Quand le soleil est bas (moins de 6° au-dessus de l\'horizon) : lumière chaude, douce et rasante.'],
  'heure bleue': ['Heure bleue', 'Juste après le coucher ou avant le lever, soleil un peu sous l\'horizon : ciel bleu profond, parfait avec les lumières de la ville.'],
  'contre-jour': ['Contre-jour', 'Le soleil est derrière le sujet, face à toi : silhouette ou liseré lumineux. Débouche le visage au flash ou au réflecteur.'],
  'sync. arrière': ['Synchro arrière (2ᵉ rideau)', 'Le flash part à la fin de la pose au lieu du début : les traînées de mouvement restent derrière le sujet, ce qui paraît naturel.'],
};
let GL_RE = /(?<![\p{L}\d])(IL|NPF|HSS|GN|ND|CPL|TTL|OSS|[Hh]yperfocale|[Bb]okeh|CTO|Eye AF|AF-C|[Zz]ébras|Bulb|[Hh]eure dorée|[Hh]eure bleue|[Cc]ontre-jour|Sync\. arrière)(?![\p{L}])/u;
if (window.LANG === 'en') {
  GLOSS = {
    'EV': ['Exposure value (EV)', 'The amount of light in a scene. +1 EV = twice as much light. Full sun ≈ EV 15, indoors ≈ EV 7, street at night ≈ EV 4. « −1 EV » = an image twice as dark.'],
    'NPF': ['NPF rule', 'The longest exposure that keeps stars as sharp points, based on aperture, focal length and the sensor\'s pixel size. More accurate than the old 500 rule.'],
    'HSS': ['High-speed sync', 'Lets you use the flash faster than the sync speed (1/160 s on the ' + CAM + '), e.g. in full sun at wide aperture. The flash then loses a lot of power.'],
    'GN': ['Guide number', 'A flash\'s power. At ISO 100 and full power, range (m) ≈ GN ÷ aperture. GN 32 at f/4 → 8 m.'],
    'ND': ['ND filter (neutral density)', 'Darkens the whole image without changing colours: for long exposures (silky water) or shooting wide open in full sun. ND8 = 3 stops, ND1000 = 10 stops.'],
    'CPL': ['Circular polariser', 'Removes reflections (water, glass, leaves) and darkens a blue sky. Turn it to adjust the effect. It costs about 1 to 1.5 EV.'],
    'TTL': ['TTL mode', 'The flash computes its own power. Handy when things move; M mode (fixed power) gives more consistent results.'],
    'OSS': ['Stabilisation (OSS)', 'Sony lens optical stabiliser: allows slower shutter speeds handheld. Turn it off on a tripod.'],
    'hyperfocal': ['Hyperfocal distance', 'The focus distance that makes everything sharp from half that distance to infinity. Ideal for landscapes.'],
    'bokeh': ['Bokeh', 'Background blur. Points of light become bubbles. Stronger at wide aperture (small f-number), close subject and distant background.'],
    'CTO': ['CTO gel', 'Orange filter on the flash to match lamps or street lighting. With « Tungsten » white balance, skin and background share the same colour.'],
    'eye af': ['Eye AF', 'Autofocus detects and tracks the subject\'s eye (human or animal).'],
    'af-c': ['AF-C', 'Continuous autofocus: focus follows the subject as long as you keep the shutter half-pressed.'],
    'zebras': ['Zebras', 'Stripes shown on the ' + CAM + '\'s screen where the image is too bright (blown). Recommended setting: 100+.'],
    'bulb': ['Bulb exposure', 'The shutter stays open as long as you press: for exposures longer than 30 s, with a remote.'],
    'golden hour': ['Golden hour', 'When the sun is low (less than 6° above the horizon): warm, soft, raking light.'],
    'blue hour': ['Blue hour', 'Just after sunset or before sunrise, sun slightly below the horizon: deep blue sky, perfect with city lights.'],
    'backlight': ['Backlight', 'The sun is behind the subject, facing you: silhouette or rim light. Fill the face with flash or a reflector.'],
    'rear sync.': ['Rear sync (2nd curtain)', 'The flash fires at the end of the exposure instead of the start: motion trails stay behind the subject, which looks natural.'],
  };
  GL_RE = /(?<![\p{L}\d])(EV|NPF|HSS|GN|ND|CPL|TTL|OSS|[Hh]yperfocal|[Bb]okeh|CTO|Eye AF|AF-C|[Zz]ebras|Bulb|[Gg]olden hour|[Bb]lue hour|[Bb]acklight|Rear [Ss]ync\.)(?![\p{L}])/u;
}
const GL_RE_G = new RegExp(GL_RE.source, 'gu');
const GL_SKIP = 'select,option,button,textarea,input,script,style,svg,.gl,summary,h1,h2,label,.seg,a,#ctxbar,#stick,.pop,.leaflet-container,.result';
function glossify(root) {
  if (window.trWalk && root && root.isConnected) window.trWalk(root);
  if (!root || root.nodeType !== 1 && root.nodeType !== 3) return;
  const scope = root.nodeType === 3 ? root.parentElement : root;
  if (!scope || !scope.closest('.tab, .sheet') || scope.closest(GL_SKIP)) return;
  const tw = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, { acceptNode: n => GL_RE.test(n.data) && !n.parentElement.closest(GL_SKIP) ? 1 : 3 });
  const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
  nodes.forEach(n => {
    const frag = document.createDocumentFragment(); let last = 0; const txt = n.data;
    txt.replace(GL_RE_G, (m, g, off) => {
      frag.appendChild(document.createTextNode(txt.slice(last, off)));
      const sp = document.createElement('span'); sp.className = 'gl'; sp.textContent = m; sp.dataset.g = m;
      frag.appendChild(sp); last = off + m.length; return m;
    });
    frag.appendChild(document.createTextNode(txt.slice(last)));
    n.replaceWith(frag);
  });
}
document.addEventListener('click', e => {
  const g = e.target.closest('.gl'); if (!g) return;
  e.preventDefault(); e.stopPropagation();
  const k = GLOSS[g.dataset.g] || GLOSS[g.dataset.g.toUpperCase()] || GLOSS[g.dataset.g.toLowerCase()];
  if (k) pop(`<b>${k[0]}</b><br>${k[1]}`);
}, true);
let glPending = new Set(), glTimer = null;
new MutationObserver(recs => {
  recs.forEach(r => { if (r.type === 'characterData') glPending.add(r.target); else r.addedNodes.forEach(n => glPending.add(n)); });
  if (!glTimer) glTimer = setTimeout(() => { const s = glPending; glPending = new Set(); glTimer = null; s.forEach(n => { if (n.isConnected) glossify(n); }); }, 120);
}).observe(document.body, { childList: true, subtree: true, characterData: true });
document.querySelectorAll('.tab, .sheet').forEach(glossify);

/* ---------- Carte : libellé plus clair et annulation ---------- */
function mapSnapshot() { return { p: mp.p ? { lat: mp.p.lat, lng: mp.p.lng } : null, s: mp.s ? { lat: mp.s.lat, lng: mp.s.lng } : null, date: $('map-date').value, slider: $('map-slider').value }; }
function mapRestore(o) {
  mp.p = o.p;
  if (o.p && pinP) pinP.setLatLng([o.p.lat, o.p.lng]);
  if (o.s) addSubject(o.s); else if (typeof removeSubject === 'function') removeSubject();
  $('map-date').value = o.date; $('map-slider').value = o.slider;
  saveMap(); drawMap(true);
}
const _goCandidate = goCandidate;
goCandidate = function (i) {
  const before = mapSnapshot();
  _goCandidate(i);
  pop('Tu as été placé sur la position proposée.', 'Annuler', () => mapRestore(before));
};
const _openMap = openMap;
function hookPin(pin, label) {
  if (!pin || pin._uxHooked) return;
  pin._uxHooked = true;
  let before = null;
  pin.on('dragstart', () => { before = mapSnapshot(); });
  pin.on('dragend', () => { const b = before; if (b) pop(label, 'Annuler', () => mapRestore(b)); });
}
openMap = function () {
  _openMap.apply(this, arguments);
  hookPin(pinP, 'Ta position a été déplacée.');
  hookPin(pinS, 'Le sujet a été déplacé.');
};
setInterval(() => hookPin(typeof pinS !== 'undefined' ? pinS : null, 'Le sujet a été déplacé.'), 1500);
/* ---------- Onglet Carte : la carte toujours ouverte, façon appli GPS ----------
   - le point de vue (rouge) et le sujet (vert) s'effacent en quittant l'onglet s'ils ne sont pas enregistrés en spot
   - les spots apparaissent sur la carte (★) ; en toucher un recharge son point de vue et son sujet
   - sur le terrain : « Je suis au point de vue » / « Je suis au sujet » enregistrent la position GPS */
$('tab-sun').insertAdjacentHTML('afterend', '<section id="tab-map" class="tab"></section>');
document.head.insertAdjacentHTML('beforeend', `<style>
#tab-map #map-sheet{position:static!important;inset:auto!important;z-index:auto!important;background:transparent!important;display:block!important}
#tab-map #map-sheet>div:first-child{padding:8px!important;background:transparent!important;border:0!important}
#tab-map #map{height:min(46vh,430px);isolation:isolate;position:relative;z-index:0;flex:none;margin:0 8px;border-radius:14px;overflow:hidden;border:1px solid var(--line)}
#tab-map #map-sheet>div:last-child{max-height:none!important;overflow:visible!important;margin:8px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,var(--lcd1,#15171b),var(--lcd2,#0b0c0e))!important;padding:12px!important}
#map-close{display:none!important}
.gps-row{display:flex;gap:6px;margin-top:8px}.gps-row button{margin:0;flex:1;font-size:14px;padding:10px 6px}
.spot-star{color:#ffd84d;font-size:20px;line-height:20px;text-shadow:0 0 3px #000,0 0 6px #000;text-align:center}
.spot-star span{display:block;font-size:10.5px;color:#fff;white-space:nowrap;transform:translateX(-50%);margin-left:50%;text-shadow:0 0 3px #000,0 0 4px #000}
.me-dot{width:16px;height:16px;border-radius:50%;background:#3d8bff;border:3px solid #fff;box-shadow:0 0 0 6px rgba(61,139,255,.25)}
html.night .spot-star,html.night .spot-star span{color:#ff3b2f}
html.night .me-dot{background:#ff3b2f;border-color:#600}
</style>`);
(function () {
  const sheet = $('map-sheet'), spotsCard = $('spot-list').closest('.card'), plan = $('btn-map').closest('.card');
  $('tab-map').appendChild(sheet);
  plan.style.display = 'none'; // la carte est toujours ouverte
  // boutons « terrain », sous la date/heure
  $('map-subject').closest('.btns').insertAdjacentHTML('beforebegin', `<div class="gps-row"><button id="gps-p">📍 Je suis au point de vue</button><button id="gps-s">🎯 Je suis au sujet</button></div>`);
  $('map-save').textContent = '★ Enregistrer le spot';
  $('map-subject').closest('.btns').insertAdjacentHTML('afterend', '<button id="map-clear">🧹 Effacer le point de vue et le sujet</button>');
  sheet.lastElementChild.prepend(spotsCard);
  spotsCard.className = ''; spotsCard.id = 'map-spots'; spotsCard.style.margin = '0 0 14px';
  spotsCard.querySelector('p.small').innerHTML = 'Touche une ★ sur la carte ou « 🗺️ Voir » pour retrouver un spot avec son point de vue et son sujet. « Utiliser » calcule le soleil, la Lune, la nuit et la météo depuis ce spot, dans toute l\'app.';
})();
// État « enregistré » du plan affiché
mp.saved = !!store.get('mapPlan', {}).saved;
function markDirty() { mp.saved = false; mp.spotName = null; }
const _saveMap = saveMap;
saveMap = function () { store.set('mapPlan', { p: mp.p, s: mp.s, zoom: MAP ? MAP.getZoom() : mp.zoom, saved: mp.saved, spot: mp.spotName || null }); };
// au lancement : un plan non enregistré ne survit pas
if (!mp.saved) { mp.s = null; mp.p = gps ? { lat: gps.lat, lng: gps.lng } : mp.p; saveMap(); }
else mp.spotName = store.get('mapPlan', {}).spot || null;
function removeSubject() { mp.s = null; if (pinS && MAP && MAP.hasLayer(pinS)) MAP.removeLayer(pinS); pinS = null; }
function clearPlan(toGps) {
  removeSubject();
  const g = gps ? { lat: gps.lat, lng: gps.lng } : null;
  if (toGps !== false && g) { mp.p = g; if (pinP) pinP.setLatLng([g.lat, g.lng]); }
  mp.saved = false; mp.spotName = null; saveMap();
  if (MAP) drawMap(true);
}
function leaveMap() { if (!mp.saved) clearPlan(true); }
// toute modification du point de vue ou du sujet rend le plan « non enregistré »
function hookDirty() {
  if (!MAP || MAP._dirtyHooked) return; MAP._dirtyHooked = true;
  MAP.on('click', () => markDirty());
  pinP.on('dragend', () => { markDirty(); saveMap(); });
}
setInterval(() => { if (pinS && !pinS._dirtyHooked) { pinS._dirtyHooked = true; pinS.on('dragend', () => { markDirty(); saveMap(); }); } }, 1000);

// Spots sur la carte
let spotLayer = null;
function drawSpots() {
  if (!MAP) return;
  if (!spotLayer) spotLayer = L.layerGroup().addTo(MAP);
  spotLayer.clearLayers();
  spots.forEach((sp, i) => {
    L.marker([sp.lat, sp.lng], { icon: L.divIcon({ className: '', html: `<div class="spot-star">★<span>${esc(sp.name)}</span></div>`, iconSize: [20, 20], iconAnchor: [10, 10] }), zIndexOffset: -100 })
      .on('click', e => { L.DomEvent.stopPropagation(e); loadSpot(i); }).addTo(spotLayer);
  });
}
function loadSpot(i) {
  const sp = spots[i]; if (!sp) return;
  showTab('map');
  mp.p = { lat: sp.lat, lng: sp.lng };
  if (pinP) pinP.setLatLng([sp.lat, sp.lng]);
  removeSubject();
  if (sp.s) addSubject(sp.s);
  mp.saved = true; mp.spotName = sp.name; saveMap();
  if (MAP) {
    if (sp.s) MAP.fitBounds(L.latLngBounds([[sp.lat, sp.lng], [sp.s.lat, sp.s.lng]]).pad(0.4), { maxZoom: 17 });
    else MAP.setView([sp.lat, sp.lng], Math.max(MAP.getZoom(), 15));
    drawMap(true);
  }
  scrollTo(0, 0);
  pop(`Spot <b>${esc(sp.name)}</b>${sp.s ? ' avec son sujet' : ''}.`);
}
function planAt(pt) { if (pt && pt.name && spots.indexOf(pt) >= 0) return loadSpot(spots.indexOf(pt)); showTab('map'); }
// Enregistrer : point de vue + sujet ; même nom = mise à jour
$('map-save').replaceWith($('map-save').cloneNode(true));
$('map-save').addEventListener('click', () => {
  if (!mp.p) return pop('Touche d\'abord la carte (mode 🔴 Point de vue) pour placer ton point de vue, ou « 📍 Je suis au point de vue ».');
  const name = (prompt('Nom du spot ?', mp.spotName || 'Spot ' + (spots.length + 1)) || '').trim();
  if (!name) return;
  const k = spots.findIndex(x => x.name === name);
  if (k >= 0 && !confirm('Le spot « ' + name + ' » existe déjà : le remplacer ?')) return;
  const old = k >= 0 ? spots[k] : null;
  const note = (prompt('Une note (facultatif) : orientation, accès, meilleure heure…', old ? old.note || '' : '') || '').trim();
  const sp = { name, note, lat: mp.p.lat, lng: mp.p.lng, s: mp.s ? { lat: mp.s.lat, lng: mp.s.lng } : null, t: Date.now() };
  if (k >= 0) spots[k] = sp; else spots.push(sp);
  store.set('spots', spots); mp.saved = true; mp.spotName = name; saveMap(); renderSpots();
  pop(`★ Spot <b>${esc(name)}</b> enregistré${sp.s ? ' avec le sujet' : ''}.`);
});
$('map-subject').addEventListener('click', () => { scrollTo({ top: 0, behavior: 'smooth' }); markDirty(); });
// 📍 en haut : recentrer la carte sur toi (sans déplacer le point de vue), comme une appli GPS
$('map-me').replaceWith($('map-me').cloneNode(true));
$('map-me').setAttribute('aria-label', 'Centrer sur ma position');
$('map-me').addEventListener('click', () => fixHere(g => { MAP.setView([g.lat, g.lng], Math.max(MAP.getZoom(), 16)); drawMe(); }));
$('map-clear').addEventListener('click', () => { const b = mapSnapshot(); clearPlan(true); pop('Point de vue et sujet effacés.', 'Annuler', () => { mapRestore(b); }); });
// Sur le terrain : position GPS précise
function fixHere(cb) {
  if (gps && !gps.stale && Date.now() - gps.t < 60000) return cb(gps); // le GPS suit déjà ta position en continu
  if (!navigator.geolocation) return alert('Géolocalisation indisponible.');
  pop('Recherche de ta position GPS…');
  navigator.geolocation.getCurrentPosition(p => cb({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
    () => { if (gps) cb(gps); else alert('Position indisponible : active la localisation pour l\'app.'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 });
  if (typeof requestLocation === 'function' && gpsWatch == null) requestLocation();
}
$('gps-p').addEventListener('click', () => fixHere(g => {
  mp.p = { lat: g.lat, lng: g.lng }; pinP.setLatLng([g.lat, g.lng]); MAP.setView([g.lat, g.lng], Math.max(MAP.getZoom(), 17));
  markDirty(); saveMap(); drawMap(true);
  pop(`📍 Point de vue placé ici (±${Math.round(g.acc || 0)} m). Va au sujet et touche « Je suis au sujet », puis « Enregistrer le spot ».`);
}));
$('gps-s').addEventListener('click', () => fixHere(g => {
  addSubject({ lat: g.lat, lng: g.lng }); markDirty(); saveMap(); drawMap(true);
  if (mp.p) MAP.fitBounds(L.latLngBounds([[mp.p.lat, mp.p.lng], [g.lat, g.lng]]).pad(0.4), { maxZoom: 18 });
  pop(`🎯 Sujet placé ici (±${Math.round(g.acc || 0)} m)${mp.p ? ', à ' + fmtDist(distTo(mp.p, g)) + ' du point de vue' : ''}.`);
}));
// Ta position en direct (point bleu + précision)
let meDot = null, meAcc = null;
function drawMe() {
  if (!MAP || !gps || gps.stale) return;
  const ll = [gps.lat, gps.lng];
  if (!meDot) {
    meAcc = L.circle(ll, { radius: gps.acc || 10, color: '#3d8bff', weight: 1, fillOpacity: 0.12, interactive: false }).addTo(MAP);
    meDot = L.marker(ll, { icon: L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }), interactive: false, zIndexOffset: 500 }).addTo(MAP);
  } else { meDot.setLatLng(ll); meAcc.setLatLng(ll); meAcc.setRadius(gps.acc || 10); }
}
setInterval(() => { if ((document.querySelector('.tab.active') || {}).id === 'tab-map') drawMe(); }, 1500);
// Entrer / quitter l'onglet
// Sur la carte : choisir ce que place un toucher (point de vue ou sujet)
let tapMode = 'p';
document.head.insertAdjacentHTML('beforeend', `<style>
#tap-mode{position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:800;display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(10,11,13,.86);border:1px solid #3a3d45;box-shadow:0 4px 14px rgba(0,0,0,.6)}
#tap-mode button{margin:0;width:auto;padding:8px 9px;font-size:13px;border-radius:10px;background:transparent;border:0;box-shadow:none;color:#cfd3da;white-space:nowrap}
#tap-mode button.on{background:#2d3038;color:#fff;font-weight:700}
#map-fab{display:flex;gap:8px;margin:8px 8px 0}
#map-fab button{margin:0;flex:1;padding:12px 8px;font-size:15px;border-radius:12px;white-space:nowrap}
#fab-save{color:#ffd84d!important;font-weight:700}
#map-spots{scroll-margin-top:calc(var(--topH,110px) - 60px)}
html.night #map-fab button{background:#000;border-color:#3a0000;color:#ff3b2f!important}
#tap-mode button[data-t=p].on{box-shadow:inset 0 -3px 0 #ff7a66}
#tap-mode button[data-t=s].on{box-shadow:inset 0 -3px 0 #5fd38d}
html.night #tap-mode{background:#000;border-color:#3a0000}html.night #tap-mode button{color:#a8241c}html.night #tap-mode button.on{background:#170000;color:#ff3b2f}
</style>`);
function setTapMode(m) {
  tapMode = m;
  document.querySelectorAll('#tap-mode button').forEach(b => b.classList.toggle('on', b.dataset.t === m));
  $('map-subject').textContent = m === 's' ? '👆 Touche la carte pour placer le sujet' : (mp.s ? '🎯 Déplacer le sujet' : '🎯 Placer le sujet');
}
// La carte s'ajuste à l'écran pour que « Enregistrer » et « Mes spots » restent visibles sans défiler
function fitMap() {
  const m = $('map'), f = $('map-fab'), sc = $('dev-screen') || document.documentElement;
  if (!m || !f || !$('tab-map').classList.contains('active')) return;
  const scB = sc === document.documentElement ? innerHeight : sc.getBoundingClientRect().bottom;
  const h = Math.round(scB - m.getBoundingClientRect().top - f.offsetHeight - 22);
  m.style.height = Math.max(200, Math.min(h, 560)) + 'px';
  if (MAP) MAP.invalidateSize();
}
addEventListener('resize', () => setTimeout(fitMap, 200));
function addTapMode() {
  if (!MAP || $('tap-mode')) return;
  $('map').insertAdjacentHTML('afterend', '<div id="map-fab"><button id="fab-save">★ Enregistrer</button><button id="fab-spots">☰ Mes spots <span id="fab-n"></span></button></div>');
  $('fab-save').addEventListener('click', () => $('map-save').click());
  $('fab-spots').addEventListener('click', () => $('map-spots').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  fabCount();
  $('map').insertAdjacentHTML('beforeend', '<div id="tap-mode"><button data-t="p">🔴 Point de vue</button><button data-t="s">🟢 Sujet</button></div>');
  L.DomEvent.disableClickPropagation($('tap-mode')); L.DomEvent.disableScrollPropagation($('tap-mode'));
  $('tap-mode').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTapMode(b.dataset.t); });
  // le toucher sur la carte place l'élément choisi (et reste dans ce mode)
  MAP.on('preclick', () => { placingS = tapMode === 's'; });
  MAP.on('click', () => setTimeout(() => setTapMode(tapMode), 0));
  setTapMode(mp.s ? 'p' : 'p');
}
$('map-subject').replaceWith($('map-subject').cloneNode(true));
$('map-subject').addEventListener('click', () => { setTapMode('s'); markDirty(); scrollTo({ top: 0, behavior: 'smooth' }); });

function enterMap() {
  if (!gps && typeof requestLocation === 'function') requestLocation();
  if (!mp.p && gps) mp.p = { lat: gps.lat, lng: gps.lng };
  openMap(); hookDirty(); drawSpots(); drawMe(); addTapMode(); requestAnimationFrame(fitMap); setTimeout(fitMap, 350);
  setTimeout(() => { if (MAP) MAP.invalidateSize(); }, 120);
}
const _showTab2 = showTab;
showTab = function (name) {
  const cur = (document.querySelector('.tab.active') || { id: '' }).id.slice(4);
  if (cur === 'map' && name !== 'map') leaveMap();
  _showTab2(name);
  if (name === 'map') enterMap();
};
function fabCount() { const n = $('fab-n'); if (n) n.textContent = spots.length ? '(' + spots.length + ')' : ''; }
const _renderSpots = renderSpots;
renderSpots = function () {
  _renderSpots();
  fabCount();
  document.querySelectorAll('#spot-list [data-use]').forEach(b => {
    const i = +b.dataset.use, pb = document.createElement('button');
    pb.className = 'del'; pb.style.cssText = 'background:#2f3340;color:var(--acc)'; pb.textContent = '🗺️ Voir' + (spots[i].s ? ' (+ sujet)' : '');
    pb.addEventListener('click', () => loadSpot(i));
    b.parentElement.insertBefore(pb, b);
  });
  drawSpots();
};
renderSpots();
// L'ancien « Utiliser » de la carte ne referme plus rien
$('map-use').replaceWith($('map-use').cloneNode(true));
$('map-use').textContent = '📍 Préparer ma sortie';
$('map-use').addEventListener('click', () => {
  if (!mp.p) return;
  const prev = activeSpot;
  useSpot({ name: mp.spotName || 'Sortie préparée', lat: mp.p.lat, lng: mp.p.lng });
  showTab('map');
  pop('Sortie préparée : soleil, expo, météo et nuit sont calculés pour <b>le point de la carte</b>.', 'Annuler', () => useSpot(prev || null));
});

refreshCtx();
/* ---------- Position exacte (Expo, Nuit) ---------- */
$('result').closest('.card').insertAdjacentHTML('afterend', '<div class="card pos-card" style="padding:10px 14px"><div id="pos-expo" class="small"></div></div>');
$('tab-night').insertAdjacentHTML('afterbegin', '<div class="card pos-card" style="padding:10px 14px"><div id="pos-night" class="small"></div></div>');
const coordTxt = (a, b) => `${fr(Math.abs(a).toFixed(5))}° ${a >= 0 ? 'N' : 'S'} · ${fr(Math.abs(b).toFixed(5))}° ${b >= 0 ? 'E' : 'O'}`;
let posSig = '';
function refreshPos() {
  let h;
  if (activeSpot) h = `Calculs pour <b>${esc(activeSpot.name)}</b>, pas ta position.<button class="del" data-pos="me" style="background:#2f3340;color:var(--acc);margin-top:6px;width:100%">Revenir à ma position exacte</button>`;
  else if (gps && !gps.stale) h = `${coordTxt(gps.lat, gps.lng)}${gps.alt != null ? ' · altitude ' + Math.round(gps.alt) + ' m' : ''}`;
  else if (gps) h = `<span class="mut">${coordTxt(gps.lat, gps.lng)}${gps.alt != null ? ' · altitude ' + Math.round(gps.alt) + ' m' : ''}</span> <button class="del" data-pos="gps" style="background:#2f3340;color:var(--acc);padding:4px 10px;min-height:32px" aria-label="Actualiser la position">↻</button>`;
  else h = `Position non activée.<button class="primary" data-pos="gps" style="margin-top:6px">Activer ma position exacte</button>`;
  if (h === posSig) return; posSig = h;
  ['pos-expo', 'pos-night'].forEach(id => { $(id).innerHTML = h; });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pos]'); if (!b) return;
  if (b.dataset.pos === 'me') useSpot(null); else enableSensors();
});
setInterval(refreshPos, 1000); refreshPos();
// La position déjà autorisée se rallume toute seule au lancement (sans redemander)
if (store.get('gpsOk', false) && navigator.permissions) navigator.permissions.query({ name: 'geolocation' }).then(r => { if (r.state === 'granted') requestLocation(); }).catch(() => {});

/* ---------- Pollution lumineuse à la position (estimation d'après les villes alentour) ---------- */
$('tool-astro').insertAdjacentHTML('beforebegin', `<div class="card" id="lp-card"><details class="fold"><summary><h2>🌃 Pollution lumineuse ici</h2></summary><div id="lp-out" class="small"><span class="mut">Active ta position pour l'évaluer.</span></div></details></div>`);
let lp = store.get('lpEst', null), lpBusy = false;
const BORTLE = [[21.89, 2, 'Ciel noir de campagne reculée', 'éclatante, avec ses détails et ses couleurs'], [21.69, 3, 'Ciel rural', 'très bien visible'], [20.49, 4, 'Campagne, halos à l\'horizon', 'visible, mais pâle près de l\'horizon'], [19.5, 5, 'Périurbain', 'faible, seulement au zénith'], [18.94, 6, 'Banlieue lumineuse', 'à peine devinée'], [18.38, 7, 'Banlieue proche de la ville', 'invisible'], [-99, 8, 'Ville', 'invisible']];
function lpGlow(pt, places, withVillages) {
  const sec = new Array(8).fill(0); let tot = 0;
  places.forEach(c => {
    if (!withVillages && c.v) return;
    let d = distTo(pt, c) / 1000;
    if (d > 160) return;
    d = Math.max(d, c.v ? 3 : 2); // de très près, la loi de Walker surestime
    const I = 0.01 * c.pop * Math.pow(d, -2.5) * (c.v ? 0.3 : 1); // loi de Walker
    tot += I; sec[Math.round(bearingTo(pt, c) / 45) % 8] += I;
  });
  return { tot, sec, sqm: 21.9 - 1.25 * Math.log10(1 + tot) }; // calibré sur des mesures connues (Paris ≈ 17,5, Cévennes ≈ 21,7)
}
async function loadLp(force) {
  if (lat == null || lpBusy) return;
  const fresh = lp && Math.abs(lp.lat - lat) < 0.02 && Math.abs(lp.lng - lng) < 0.02;
  if (fresh && !force) return renderLp();
  lpBusy = true;
  const inBox = typeof LP_CITIES !== 'undefined' && lat >= 36 && lat <= 60 && lng >= -10 && lng <= 25;
  if (inBox) {
    // Base intégrée à l'app : marche sans réseau, partout en Europe de l'Ouest
    const here = { lat, lng };
    const places = LP_CITIES.filter(c => Math.abs(c[0] - lat) < 1.6 && Math.abs(c[1] - lng) < 2.4).map(c => ({ lat: c[0], lng: c[1], pop: c[2] * 1000, name: c[3] })).filter(c => distTo(here, c) < 160000);
    lp = { lat, lng, t: Date.now(), src: 'GeoNames, intégré', places: places.map(c => [c.lat, c.lng, c.pop, c.name, 0]) };
    store.set('lpEst', lp); lpBusy = false; renderLp(); return;
  }
  $('lp-out').innerHTML = '<span class="mut">Évaluation de la pollution lumineuse autour de toi…</span>';
  const q = `[out:json][timeout:40];node[place~"^(city|town)$"](around:160000,${lat.toFixed(4)},${lng.toFixed(4)});out;`;
  let j = null, why = [];
  for (const host of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter']) {
    try {
      const r = await fetch(host, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
      if (!r.ok) throw new Error(r.status);
      j = await r.json(); break;
    } catch (e) { why.push(host.split('/')[2] + ' ' + e.message); }
  }
  if (!j) { lpBusy = false; $('lp-out').innerHTML = `<span class="warn">Impossible d'évaluer ici : ${navigator.onLine === false ? 'pas de réseau.' : 'les serveurs OpenStreetMap ne répondent pas (' + esc(why.join(' · ')) + ').'}</span><button data-lp="retry">Réessayer</button>`; return; }
  const places = j.elements.filter(e => e.lat != null).map(e => {
    const t = e.tags || {}, def = t.place === 'city' ? 100000 : 8000;
    const pop = parseInt(String(t.population || '').replace(/[^\d]/g, ''), 10) || def;
    return [Math.round(e.lat * 1e4) / 1e4, Math.round(e.lon * 1e4) / 1e4, pop, t['name:fr'] || t.name || '', 0];
  });
  lp = { lat, lng, t: Date.now(), src: 'OpenStreetMap', places };
  store.set('lpEst', lp);
  lpBusy = false; renderLp();
}
function renderLp() {
  if (!lp) return;
  const places = lp.places.map(a => ({ lat: a[0], lng: a[1], pop: a[2], name: a[3], v: !!a[4] }));
  const here = { lat: lp.lat, lng: lp.lng }, g = lpGlow(here, places, true);
  const b = BORTLE.find(x => g.sqm >= x[0]);
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  const top = g.sec.map((v, i) => [v, i]).sort((a, c) => c[0] - a[0]);
  const halos = top.filter(([v]) => v > g.tot * 0.2 && v > 0.15).slice(0, 2).map(([v, i]) => {
    const names = places.filter(c => !c.v && Math.round(bearingTo(here, c) / 45) % 8 === i).map(c => [0.01 * c.pop * Math.pow(Math.max(0.5, distTo(here, c) / 1000), -2.5), c]).sort((a, c) => c[0] - a[0]).slice(0, 2).map(x => `${x[1].name} ${Math.round(distTo(here, x[1]) / 1000)} km`);
    return `<b>${dirs[i]}</b>${names.length ? ' (' + names.join(', ') + ')' : ''}`;
  });
  const dark = top[top.length - 1][1];
  // Chercher un ciel plus noir à 15 et 30 km (villes et bourgs seulement, pour comparer à égalité)
  const base = lpGlow(here, places, false).sqm;
  let best = null;
  [15000, 30000].forEach(dm => dirs.forEach((d, i) => {
    const pt = destPoint(here, i * 45, dm), sq = lpGlow(pt, places, false).sqm;
    if (!best || sq > best.sq) best = { sq, d, dm };
  }));
  const bb = best && best.sq > base + 0.35 ? BORTLE.find(x => best.sq >= x[0]) : null;
  $('lp-out').innerHTML =
    `<div class="row"><span>Classe de Bortle estimée</span><b style="color:var(--acc)">${b[1]}${b[1] === 8 ? '–9' : ''}</b></div>` +
    `<div class="row"><span>Type de ciel</span><b>${b[2]}</b></div>` +
    `<div class="row"><span>Brillance du ciel (zénith)</span><b>≈ ${fr(g.sqm.toFixed(1))} mag/arcsec²</b></div>` +
    `<div class="row"><span>Voie lactée</span><b>${b[3]}</b></div>` +
    (halos.length ? `<p style="margin:8px 0 0">💡 Halo lumineux vers ${halos.join(' et ')}. Cadre plutôt vers le <b>${dirs[dark]}</b>, le côté le plus noir.</p>` : `<p style="margin:8px 0 0">✨ Pas de gros halo : le ciel est assez homogène.</p>`) +
    (bb && bb[1] < b[1] ? `<p style="margin:6px 0 0">🚗 Ciel plus noir à <b>${best.dm / 1000} km vers le ${best.d}</b> (≈ Bortle ${bb[1]}).</p>` : '') +
    (b[1] >= 5 ? `<p style="margin:6px 0 0">📷 Ciel clair : raccourcis la pose ou baisse les ISO pour que le fond ne devienne pas orange, et vise au-dessus de ${b[1] >= 7 ? '40' : '25'}° de hauteur.</p>` : '') +
    `<p class="mut" style="margin:8px 0 0">Estimation calculée d'après la population des villes à moins de 160 km (${lp.src || 'OpenStreetMap'}, loi de Walker), à ±1 classe près. Les éclairages très proches (stade, zone commerciale) ne sont pas comptés.</p>` +
    `<a target="_blank" rel="noopener" href="https://www.lightpollutionmap.info/#zoom=10&lat=${lp.lat.toFixed(4)}&lon=${lp.lng.toFixed(4)}"><button>🗺️ Vérifier sur la carte satellite de pollution lumineuse</button></a>`;
}
document.addEventListener('click', e => { if (e.target.closest('[data-lp]')) loadLp(true); });
setInterval(() => { if ((document.querySelector('.tab.active') || {}).id === 'tab-night') loadLp(false); }, 2000);

/* ---------- Langue ---------- */
$('tab-gear').insertAdjacentHTML('beforeend', `<div class="card" data-noi18n><h2>Langue · Language</h2>
  <select id="lang-sel"><option value="auto">Auto (${(navigator.language || '').toLowerCase().startsWith('fr') ? 'Français' : 'English'} — téléphone · phone)</option><option value="fr">Français</option><option value="en">English</option></select>
  <p class="small mut" style="margin:6px 0 0">Par défaut, l'app suit la langue du téléphone. · By default, the app follows the phone's language.</p></div>`);
$('lang-sel').value = window.LANG_PREF || 'auto';
$('lang-sel').addEventListener('change', e => { store.set('lang', e.target.value); location.reload(); });

const _useSpot = useSpot;
useSpot = function (sp) { _useSpot(sp); ctxSig = ''; refreshCtx(); };
