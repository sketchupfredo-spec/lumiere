"use strict";
/* Lumière : présentation au premier lancement, page « À propos », et météo dans l'onglet Expo.
   Textes écrits directement en français et en anglais (data-noi18n : pas de traduction automatique). */
(function () {
  const EN = window.LANG === 'en';
  const L = (f, e) => EN ? e : f;
  const num = v => { const s = String(Math.round(v * 10) / 10); return EN ? s : s.replace('.', ','); };
  const IL = EN ? 'EV' : 'IL';
  const evStr = v => IL + ' ' + num(v);
  const dStr = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + num(Math.abs(v)) + ' ' + IL;
  const navIcon = (t, s) => { const b = document.querySelector('nav [data-tab="' + t + '"] svg'); return b ? b.outerHTML.replace('<svg ', `<svg class="xi" style="width:${s || 22}px;height:${s || 22}px" `) : ''; };
  const emo = e => `<span class="xe">${e}</span>`;
  const VERSION = 76;

  document.head.insertAdjacentHTML('beforeend', `<style>
#intro,#about{position:fixed;inset:0;z-index:60;background:linear-gradient(180deg,#15171b,#0b0c0e);color:#f2f3f5;display:flex;flex-direction:column;padding:calc(14px + env(safe-area-inset-top)) 20px calc(18px + env(safe-area-inset-bottom))}
#intro .top{display:flex;justify-content:flex-end;min-height:34px}
#intro .skip{width:auto!important;min-height:0!important;background:none!important;border:0!important;box-shadow:none!important;color:#8d93a0!important;font:inherit;font-size:14px!important;padding:6px 4px!important;margin:0!important}
#intro h2,#about h2,#about h3{text-transform:none!important;letter-spacing:0!important;color:#fff!important}
#intro .slides{flex:1;overflow:hidden;position:relative}
#intro .slide{position:absolute;inset:0;overflow:auto;transition:transform .35s ease,opacity .35s;display:flex;flex-direction:column}
#intro h1{font-size:30px;letter-spacing:5px;margin:10px 0 4px;text-align:center;background:linear-gradient(180deg,#f4f5f7,#a9adb5 55%,#e6e8eb);-webkit-background-clip:text;background-clip:text;color:transparent}
#intro h2{font-size:21px;margin:4px 0 12px}
#intro p{font-size:15px;line-height:1.5;color:#cfd3da;margin:8px 0}
#intro .ball{display:block;margin:6vh auto 22px;width:112px;height:112px;border-radius:50%;background:radial-gradient(circle at 40% 32%,#fff,#ecebe6 50%,#a8a6a0);box-shadow:0 0 0 10px #3b3d42,0 0 0 12px #000,0 0 40px rgba(255,236,160,.35)}
#intro .ball.lit{width:92px;height:92px;margin-top:4vh;background:radial-gradient(circle at 40% 32%,#fff,#fff6d8 60%,#f3e3b0);box-shadow:0 0 0 9px #3b3d42,0 0 26px 8px rgba(255,236,160,.6);animation:introGlow 2.4s ease-in-out infinite}
@keyframes introGlow{50%{box-shadow:0 0 0 9px #3b3d42,0 0 34px 14px rgba(255,236,160,.85)}}
.xrow{display:flex;gap:12px;align-items:flex-start;margin:13px 0;font-size:15px;line-height:1.42;color:#cfd3da}
.xrow b{color:#fff}
.xi{flex:none;color:#ff9f2e;margin-top:1px}
.xe{flex:none;width:22px;text-align:center;font-size:18px;line-height:1.2}
#intro .dots{text-align:center;margin:10px 0 14px}
#intro .dots i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#444;margin:0 5px}
#intro .dots i.on{background:#ff9f2e}
#intro .next,#about .close2{width:100%;padding:15px;border:0;border-radius:14px;background:linear-gradient(#ffb04d,#ff8f1a);color:#1b1003;font:inherit;font-weight:700;font-size:16px}
#about{padding:0;display:block;overflow:auto}
#about .in{max-width:520px;margin:0 auto;padding:calc(14px + env(safe-area-inset-top)) 18px calc(26px + env(safe-area-inset-bottom))}
#about .hd{display:flex;align-items:center;gap:10px;margin-bottom:6px}
#about .hd h2{flex:1;font-size:19px;margin:0}
#about .x{background:#23262d;border:1px solid #363a43;color:#fff;border-radius:50%;width:38px;height:38px;font-size:18px}
#about .ver{font-size:12.5px;color:#8d93a0}
#about h3{font-size:16px;margin:20px 0 6px;display:flex;gap:9px;align-items:center}
#about .card2{background:#0a0b0e;border:1px solid #1d2026;border-radius:12px;padding:11px 12px;margin:9px 0;font-size:14px;line-height:1.5;color:#cfd3da}
#about .card2 b{color:#fff}
#about .o{color:#ffb44d}
#about .step{display:flex;gap:10px;margin:8px 0}
#about .n{flex:none;width:21px;height:21px;border-radius:50%;background:#2b2e35;color:#ffd27a;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-top:1px}
#about ul{margin:4px 0 4px 31px;padding-left:14px}
#about li{margin:4px 0}
#about .pt .t{display:flex;gap:10px;align-items:flex-start;font-weight:700;font-size:15px;color:#fff}
#about .pt .tx{margin:6px 0 0 32px}
#about .cmp{display:grid;grid-template-columns:auto 1fr;gap:3px 9px;margin:8px 0 0 32px;font-size:13px;line-height:1.4}
#about .cmp .k{font-size:10.5px;letter-spacing:1px;text-transform:uppercase;padding-top:2px}
#about .a{color:#9aa0aa}#about .l{color:#ffd27a;font-weight:600}
#about .note{font-size:13.5px;line-height:1.5;color:#c4c9d1;background:#121418;border-left:3px solid #ff9f2e;padding:10px 12px;border-radius:6px;margin:14px 0}
#about .links{display:flex;flex-direction:column;gap:8px;margin-top:16px}
#about .links button,#about .links a{display:block;text-align:left;background:#191c22;border:1px solid #2c3038;color:#f2f3f5;border-radius:12px;padding:12px 14px;font:inherit;font-size:15px;text-decoration:none}
#about details{background:#191c22;border:1px solid #2c3038;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.5;color:#cfd3da}
#about summary{font-size:15px;color:#f2f3f5;cursor:pointer}
#about .small{font-size:12.5px;color:#8d93a0;line-height:1.5}
#wxrow{display:flex;align-items:center;gap:6px;margin:0 0 6px}
#wxrow h2{margin:0!important;flex:1;min-width:0;letter-spacing:.4px!important;font-size:12px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#wxslot{flex:none;max-width:62%}
#wxchip{display:flex;align-items:center;gap:4px;padding:3px 5px 3px 6px;border-radius:10px;background:#16202c;border:1px solid #2a3b52;font-size:12px;line-height:18px;color:#cfe0f5;cursor:pointer;white-space:nowrap;overflow:hidden;-webkit-tap-highlight-color:transparent}
#wxchip .ic{font-size:15px;flex:none}
#wxchip .tx:empty{display:none}
#wxchip .tx{overflow:hidden;text-overflow:ellipsis;min-width:0}
#wxchip b{color:#fff}
#wxchip .ev{flex:none;font-weight:700;color:#9cc7ff;background:#0d1622;border-radius:7px;padding:0 5px}
#wxchip .ch{flex:none;color:#7c8ea5;font-size:13px;width:9px;text-align:center}
#wxdet .ttl{font-weight:700;color:#fff;margin-bottom:4px}
#wxchip.meas{background:#1d1a12;border-color:#4a3d1f;color:#ecdcb8}
#wxchip.meas .ev{color:#ffd27a;background:#14110a}
#wxchip.man{background:#1b1d22;border-color:#353943;color:#d5d8de}
#wxchip.man .ev{color:#e8eaee;background:#111316}
#wxdet{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#0f151d;border:1px solid #223246;font-size:13px;line-height:1.45;color:#c4cfdc}
#wxdet .r{display:flex;justify-content:space-between;gap:10px;padding:2px 0}
#wxdet .r span:last-child{color:#fff;font-weight:600;text-align:right}
#wxdet .tips p{margin:8px 0 0;color:#a9b8ca}
#wxdet .seg2{display:flex;gap:6px;margin-top:10px}
#wxdet .seg2 button{flex:1;padding:8px 4px;border-radius:9px;border:1px solid #2a3b52;background:#16202c;color:#cfe0f5;font:inherit;font-size:12.5px}
#wxdet .seg2 button.on{background:#ff9f2e;color:#1b1003;border-color:#ff9f2e;font-weight:700}
html.night #wxchip,html.night #wxdet{background:#140404;border-color:#3a0d0a;color:#b8463c}
html.night #wxdet .ttl,html.night #wxchip b,html.night #wxdet .r span:last-child{color:#d65a4c}
html.night #wxchip .ev{background:#0c0202;color:#d65a4c}
html.night #wxdet .seg2 button{background:#1a0505;border-color:#3a0d0a;color:#b8463c}
html.night #wxdet .seg2 button.on{background:#7a1a14;color:#ffd0c8;border-color:#7a1a14}
</style>`);

  /* =================== 1. PRÉSENTATION (3 écrans) =================== */
  function showIntro(firstRun) {
    if (document.getElementById('intro')) return;
    const rows = [
      ['sun', L('<b>Soleil</b> : heure dorée, heure bleue, Lune, direction de la lumière', '<b>Sun</b>: golden hour, blue hour, Moon, direction of the light')],
      ['expo', L('<b>Expo</b> : le réglage conseillé, prêt à recopier en mode M', '<b>Expo</b>: the recommended setting, ready to copy in M mode')],
      ['flash', L('<b>Flash</b> : la puissance exacte, même en contre-jour ou de nuit', '<b>Flash</b>: the exact power, even against the light or at night')],
      ['night', L('<b>Nuit</b> : Voie lactée, pollution lumineuse, étoiles nettes', '<b>Night</b>: Milky Way, light pollution, sharp stars')],
      ['map', L('<b>Carte</b> : tes spots, et le jour où le soleil passe derrière ton sujet', '<b>Map</b>: your spots, and the day the sun goes behind your subject')],
      ['tools', L('<b>Outils</b> : pose longue ND, timelapse, balance des blancs, carnet, aide-mémoire de ton boîtier', '<b>Tools</b>: ND long exposure, timelapse, white balance, notebook, your camera\'s cheat sheet')]
    ];
    const slides = [
      `<span class="ball"></span><h1>LUMIÈRE</h1>
       <p style="text-align:center;font-size:17px;color:#fff;margin-top:2px"><b>${L('L\'assistant qui connaît ton appareil.', 'The assistant that knows your camera.')}</b></p>
       <p style="text-align:center">${L('Les bons réglages — ouverture, vitesse, ISO, flash — pour <b>ton</b> boîtier et <b>tes</b> objectifs, là où tu es, à l\'heure qui t\'intéresse.', 'The right settings — aperture, shutter speed, ISO, flash — for <b>your</b> camera and <b>your</b> lenses, where you are, at the time you care about.')}</p>`,
      `<h2>${L('Ce que Lumière fait pour toi', 'What Lumière does for you')}</h2>` +
        rows.map(r => `<div class="xrow">${navIcon(r[0])}<span>${r[1]}</span></div>`).join('') +
        `<div class="xrow">${emo('🔭')}<span>${L('<b>RA</b> : vois sur place où passeront le soleil, la Lune et la Voie lactée', '<b>AR</b>: see on site where the sun, the Moon and the Milky Way will pass')}</span></div>`,
      `<span class="ball lit"></span><h2 style="text-align:center">${L('Touche la boule', 'Tap the ball')}</h2>
       <p style="text-align:center">${L('Comme sur un vrai posemètre : mesure la lumière <b>avec ton appareil</b>, recopie ce qu\'il affiche, et toute l\'app (Expo, Flash, Nuit) s\'adapte à la scène réelle.', 'Just like a real light meter: meter the light <b>with your camera</b>, copy what it shows, and the whole app (Expo, Flash, Night) adapts to the real scene.')}</p>
       <p style="text-align:center;font-size:13px;color:#8d93a0">${L('Sans mesure, Lumière estime la lumière d\'après le soleil, l\'heure et la météo.', 'Without a reading, Lumière estimates the light from the sun, the time and the weather.')}</p>`
    ];
    const last = firstRun ? L('Choisir mon matériel →', 'Choose my gear →') : L('C\'est compris', 'Got it');
    document.body.insertAdjacentHTML('beforeend', `<div id="intro" data-noi18n>
      <div class="top"><button class="skip">${L('Passer', 'Skip')}</button></div>
      <div class="slides">${slides.map((s, i) => `<div class="slide" data-i="${i}">${s}</div>`).join('')}</div>
      <div class="dots">${slides.map(() => '<i></i>').join('')}</div>
      <button class="next"></button></div>`);
    const box = document.getElementById('intro');
    let cur = 0;
    const go = i => {
      cur = Math.max(0, Math.min(slides.length - 1, i));
      box.querySelectorAll('.slide').forEach((s, k) => { s.style.transform = `translateX(${(k - cur) * 105}%)`; s.style.opacity = k === cur ? 1 : 0; });
      box.querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('on', k === cur));
      box.querySelector('.next').textContent = cur === slides.length - 1 ? last : L('Suivant', 'Next');
    };
    const close = () => { store.set('introSeen', true); box.remove(); };
    go(0);
    box.querySelector('.next').addEventListener('click', () => cur < slides.length - 1 ? go(cur + 1) : close());
    box.querySelector('.skip').addEventListener('click', close);
    let x0 = null;
    box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); });
  }
  window.showIntro = showIntro;
  if (document.getElementById('welcome') && !store.get('introSeen', false)) showIntro(true);

  /* =================== 2. À PROPOS =================== */
  const STAB = { Sony: 'OSS', Canon: 'IS', Nikon: 'VR', Fujifilm: 'OIS', Panasonic: 'O.I.S.', 'OM System': 'IS', Sigma: 'OS' };
  function openAbout() {
    if (document.getElementById('about')) return;
    const B = BODY, crop = B.crop;
    const cropTxt = B.sensor === 'ff' ? L('plein format ×1', 'full frame ×1') : B.sensor === 'mft' ? 'Micro 4/3 ×2' : B.sensor === 'one' ? L('1 pouce ×2,7', '1-inch ×2.7') : B.sensor === 'mf' ? L('moyen format ×0,79', 'medium format ×0.79') : 'APS-C ×' + num(crop);
    const isoMin = ISOS[0], isoMax = ISOS[ISOS.length - 1];
    const fast = snapSpeed(B.tFast)[1], sync = B.sync ? snapSpeed(B.sync)[1] : null;
    const pitch = B.sensorW && B.px ? num(B.sensorW / B.px * 1000) : null;
    const stabName = STAB[B.brand] || L('stabilisé', 'stabilised');
    const stabTxt = B.ibis ? L(`capteur stabilisé (${num(B.ibis)} IL), et objectif ${stabName} s'il y en a un`, `stabilised sensor (${num(B.ibis)} EV), plus a ${stabName} lens if you have one`) : L(`pas de stabilisation dans le boîtier : seule celle de l'objectif (${stabName}) compte`, `no in-body stabilisation: only the lens's (${stabName}) counts`);
    // Exemple d'objectif : un zoom à ouverture variable de l'utilisateur, sinon l'objectif actuel
    const ls = lenses.length ? lenses : [FALLBACK];
    const zv = ls.find(l => l.fmax > l.fmin && l.nt > l.nw) || null;
    const short = l => l.fmax > l.fmin ? l.fmin + '-' + l.fmax + ' mm' : l.fmin + ' mm';
    const lensEx = zv ? L(`ton ${esc(short(zv))} n'ouvre qu'à <span class="o">f/${num(zv.nt)}</span> à ${zv.fmax} mm`, `your ${esc(short(zv))} only opens to <span class="o">f/${num(zv.nt)}</span> at ${zv.fmax} mm`)
      : L(`ton ${esc(short(ls[0]))} ouvre à f/${num(ls[0].nw)}`, `your ${esc(short(ls[0]))} opens to f/${num(ls[0].nw)}`);
    const e = window.lastExpo;
    const res = e ? `f/${num(e.N)} · ${snapSpeed(e.t)[1]} · ISO ${e.iso}` : 'f/4 · 1/500 s · ISO 100';
    // Exemple de bougé à 200 mm sur ce boîtier
    const tl = { fmt: B.sensor === 'ff' ? 'ff' : 'apsc', oss: false }, tlS = { fmt: tl.fmt, oss: true };
    const t200 = snapSpeed(1 / (200 * effCrop(tl)))[1], t200s = snapSpeed(stabGain(tlS) / (200 * effCrop(tlS)))[1];
    const step = (n, h) => `<div class="step"><span class="n">${n}</span><span>${h}</span></div>`;
    const pt = (icon, title, text, auto, lum) => `<div class="card2 pt"><div class="t">${icon}<span>${title}</span></div><div class="tx">${text}</div>
      <div class="cmp"><span class="k a">Auto</span><span class="a">${auto}</span><span class="k l">Lumière</span><span class="l">${lum}</span></div></div>`;
    const html = `<div id="about" data-noi18n><div class="in">
      <div class="hd"><h2>Lumière Pro · ${esc(CAM)}</h2><button class="x" aria-label="${L('Fermer', 'Close')}">✕</button></div>
      <div class="ver">Version ${VERSION}</div>

      <h3>${navIcon('expo', 20)}${L('Comment est calculé le réglage conseillé ?', 'How is the recommended setting calculated?')}</h3>
      <div class="card2">
        ${step(1, L(`<b>La lumière de la scène</b> (en IL) : estimée d'après la hauteur du soleil, l'heure et la météo — ou, mieux, <b>mesurée</b> avec ton appareil en touchant la boule.`, `<b>The light of the scene</b> (in EV): estimated from the sun's height, the time and the weather — or, better, <b>metered</b> with your camera by tapping the ball.`))}
        ${step(2, L(`<b>Ton intention</b> : portrait (fond flou), paysage (tout net), mouvement (figé ou filé)… Elle décide ce qui passe en premier : l'ouverture ou la vitesse.`, `<b>Your intention</b>: portrait (blurred background), landscape (all sharp), motion (frozen or panned)… It decides what comes first: aperture or shutter speed.`))}
        ${step(3, L(`<b>Ton objectif</b> : son ouverture maximale <i>à la focale choisie</i> (${lensEx}), son ouverture minimale, et s'il est stabilisé.`, `<b>Your lens</b>: its maximum aperture <i>at the chosen focal length</i> (${lensEx}), its minimum aperture, and whether it is stabilised.`))}
        ${step(4, L(`<b>Ton ${esc(CAM)}</b> :`, `<b>Your ${esc(CAM)}</b>:`))}
        <ul>
          <li>${L(`<b>taille du capteur</b> (${cropTxt}) → focale équivalente, profondeur de champ, flou de bougé ;`, `<b>sensor size</b> (${cropTxt}) → equivalent focal length, depth of field, camera shake;`)}</li>
          <li>${L(`<b>ISO</b> de ${isoMin} à ${isoMax}, mais l'app reste sous la limite « propre » de ton capteur (≈ ${B.isoGood}) ;`, `<b>ISO</b> from ${isoMin} to ${isoMax}, but the app stays below your sensor's “clean” limit (≈ ${B.isoGood});`)}</li>
          <li>${L(`<b>vitesse maxi</b> (${fast}) : au-delà, elle ferme le diaphragme ou conseille un filtre ND ;`, `<b>fastest shutter speed</b> (${fast}): beyond that, it stops down or suggests an ND filter;`)}</li>
          <li>${L(`<b>stabilisation</b> : ${stabTxt} — prise en compte prudemment ;`, `<b>stabilisation</b>: ${stabTxt} — counted cautiously;`)}</li>
          ${sync ? `<li>${L(`<b>synchro flash</b> (${sync}) pour l'onglet Flash${pitch ? `, et la <b>taille des pixels</b> (${pitch} µm) pour des étoiles nettes` : ''}.`, `<b>flash sync</b> (${sync}) for the Flash tab${pitch ? `, and the <b>pixel size</b> (${pitch} µm) for sharp stars` : ''}.`)}</li>` : ''}
        </ul>
        ${step(5, L(`<b>Le calcul</b> : l'ouverture selon ton intention ; une vitesse au moins égale à <span class="o">1 / (focale × ${num(crop)})</span>, assouplie par la stabilisation ; puis les <b>ISO les plus bas possible</b> pour équilibrer l'exposition.`, `<b>The calculation</b>: the aperture from your intention; a shutter speed of at least <span class="o">1 / (focal length × ${num(crop)})</span>, relaxed by stabilisation; then the <b>lowest possible ISO</b> to balance the exposure.`))}
        ${step(6, L(`<b>Le résultat</b>, arrondi au 1/3 d'IL comme sur ton écran — en ce moment <span class="o">${res}</span> — avec les avertissements utiles (bougé, bruit, trop de lumière).`, `<b>The result</b>, rounded to 1/3 EV as on your screen — right now <span class="o">${res}</span> — with useful warnings (shake, noise, too much light).`))}
      </div>

      <h3>${L('Pourquoi pas simplement AUTO, A ou P ?', 'Why not just AUTO, A or P?')}</h3>
      <p class="small" style="margin:0 0 4px">${L('Ton appareil mesure très bien la lumière. Mais il lui manque des informations que Lumière, elle, connaît.', 'Your camera meters light very well. But it lacks information that Lumière has.')}</p>
      ${pt(navIcon('expo', 20), L('1. Il ne connaît pas ton intention', '1. It doesn\'t know your intention'),
        L('En AUTO ou en P, il choisit un couple vitesse/ouverture « moyen ». Il ne sait pas que tu veux un fond flou pour un portrait, tout net en paysage (f/8–f/11), figer un enfant qui court ou filer une cascade. Lumière part de ton intention et choisit les réglages en fonction.', 'In AUTO or P, it picks an “average” speed/aperture pair. It doesn\'t know you want a blurred background for a portrait, everything sharp in a landscape (f/8–f/11), to freeze a running child or to blur a waterfall. Lumière starts from your intention and chooses the settings accordingly.'),
        L('portrait à f/8, fond net', 'portrait at f/8, sharp background'), L('grande ouverture, fond flou, ISO ajustés', 'wide aperture, blurred background, ISO adjusted'))}
      ${pt(emo('✋'), L('2. Il ne connaît pas les limites de ta main', '2. It doesn\'t know the limits of your hand'),
        L(`L'app calcule la vitesse minimale sans flou de bougé avec ta focale, la stabilisation de l'objectif ou du boîtier, et ton capteur (${cropTxt}).`, `The app calculates the slowest shake-free speed from your focal length, lens or body stabilisation, and your sensor (${cropTxt}).`),
        L('1/30 s à 200 mm → photo floue', '1/30 s at 200 mm → blurred photo'), L(`${t200} minimum à 200 mm (${t200s} avec stabilisation)`, `${t200} minimum at 200 mm (${t200s} with stabilisation)`))}
      ${pt(navIcon('sun', 20), L('3. Le posemètre se trompe dans certaines scènes', '3. The meter is fooled by some scenes'),
        L('La cellule de l\'appareil vise un « gris moyen ». Neige ou plage : photo trop sombre ; contre-jour : visage noir ; nuit, Lune, ciel étoilé : surexposition ou mesure impossible ; soleil couchant : couleurs délavées. Lumière connaît ces pièges et corrige.', 'The camera\'s meter aims for “middle grey”. Snow or beach: photo too dark; backlight: black face; night, Moon, starry sky: overexposed or no reading; sunset: washed-out colours. Lumière knows these traps and corrects them.'),
        L('neige grise · visage noir · Lune blanche sans détails', 'grey snow · black face · white Moon with no detail'), L('+1,7 IL sur neige · règle « Lune 11 » · pose max des étoiles (NPF)', '+1.7 EV on snow · “Looney 11” rule · max star exposure (NPF)'))}
      ${pt(navIcon('flash', 20), L('4. Le flash automatique est irrégulier', '4. Automatic flash is inconsistent'),
        L('En TTL, le flash se dose seul, mais varie d\'une photo à l\'autre, et n\'équilibre pas flash et lumière ambiante comme tu le souhaites (décor sombre ou naturel, débouchage discret en contre-jour). L\'app donne des réglages manuels fixes : chaque photo sort pareille, et tu choisis l\'ambiance.', 'In TTL, the flash sets itself but varies from shot to shot, and doesn\'t balance flash and ambient light the way you want (dark or natural background, subtle fill against the light). The app gives fixed manual settings: every shot comes out the same, and you choose the mood.'),
        L('fond noir ou visage brûlé selon la photo', 'black background or burnt face, shot to shot'), L('puissance fixe (ex. 1/8) · fond sombre ou naturel, au choix', 'fixed power (e.g. 1/8) · dark or natural background, your choice'))}
      ${pt(navIcon('tools', 20), L('5. La régularité', '5. Consistency'),
        L('En mode M avec les réglages de l\'app, l\'exposition ne bouge plus entre deux photos : indispensable pour un panorama, un timelapse, une série de portraits ou un empilement d\'étoiles. En AUTO, chaque photo est un peu différente.', 'In M mode with the app\'s settings, exposure no longer changes between shots: essential for a panorama, a timelapse, a portrait series or star stacking. In AUTO, every shot is slightly different.'),
        L('chaque image un peu différente → raccords visibles', 'every frame slightly different → visible seams'), L('même exposition sur toute la série', 'same exposure across the whole series'))}
      ${pt(navIcon('map', 20), L('6. Il ne voit pas la lumière de demain', '6. It can\'t see tomorrow\'s light'),
        L('L\'appareil mesure l\'instant présent. Lumière prévoit : heure dorée, Lune, Voie lactée, nuages, et le moment où le soleil passe derrière ton sujet.', 'The camera measures the present moment. Lumière forecasts: golden hour, Moon, Milky Way, clouds, and when the sun passes behind your subject.'),
        L('tu découvres la lumière sur place', 'you discover the light on site'), L('tu arrives au bon endroit, à la bonne heure, déjà réglé', 'you arrive at the right place, at the right time, already set up'))}
      ${pt(navIcon('night', 20), L('7. La nuit, il est perdu', '7. At night, it\'s lost'),
        L('Autofocus et cellule n\'y voient plus rien. Lumière donne la mise au point à l\'infini, la pose maximale sans traînée d\'étoiles et les ISO selon la pollution lumineuse.', 'Autofocus and meter can no longer see. Lumière gives infinity focus, the longest exposure without star trails, and ISO based on light pollution.'),
        L('AF qui patine, pose de 30 s → étoiles en traits', 'AF hunting, 30 s exposure → stars as streaks'), L('exemple : f/2.8 · 15 s · ISO 3200, mise au point manuelle', 'e.g. f/2.8 · 15 s · ISO 3200, manual focus'))}
      ${pt(emo('🎓'), L('8. Tu progresses', '8. You learn'),
        L('Chaque réglage est expliqué : tu comprends pourquoi f/4 et pas f/8. Peu à peu, tu n\'as plus besoin de l\'app.', 'Every setting is explained: you understand why f/4 and not f/8. Little by little, you no longer need the app.'),
        L('le résultat, sans savoir pourquoi', 'the result, without knowing why'), L('le résultat et le pourquoi', 'the result and the why'))}
      <div class="note"><b>${L('Honnêtement :', 'Honestly:')}</b> ${L('pour une scène simple en plein jour, les modes A ou P de ton appareil font très bien l\'affaire. Lumière fait la différence quand la lumière est difficile, avec le flash, la nuit, ou pour une série régulière en mode M.', 'for a simple scene in daylight, your camera\'s A or P modes do the job very well. Lumière makes the difference when the light is difficult, with flash, at night, or for a consistent series in M mode.')}</div>

      <h3>${L('Et aussi', 'And also')}</h3>
      <div class="xrow">${emo('🔧')}<span>${L(`<b>Ton appareil, tes menus</b> : ${BODIES.length} boîtiers — Sony, Canon, Nikon, Fujifilm, Panasonic, OM System, Leica, Sigma, Pentax, Ricoh, Hasselblad.`, `<b>Your camera, your menus</b>: ${BODIES.length} cameras — Sony, Canon, Nikon, Fujifilm, Panasonic, OM System, Leica, Sigma, Pentax, Ricoh, Hasselblad.`)}</span></div>
      <div class="xrow">${emo('🔒')}<span>${L('<b>Respectueuse</b> : sans compte, sans publicité, utilisable hors ligne. Tes données restent sur ton téléphone.', '<b>Respectful</b>: no account, no ads, works offline. Your data stays on your phone.')}</span></div>

      <div class="links">
        <button id="ab-intro">📘 ${L('Revoir la présentation', 'See the introduction again')}</button>
        <a id="ab-mail" href="#">✉️ ${L('Donner mon avis', 'Give feedback')}</a>
        <details><summary>📄 ${L('Confidentialité', 'Privacy')}</summary>
          <p>${L('Lumière ne collecte rien : pas de compte, pas de publicité, pas de statistiques. Ton matériel, tes réglages, tes spots et ton carnet sont enregistrés uniquement dans ton téléphone.', 'Lumière collects nothing: no account, no ads, no analytics. Your gear, settings, spots and notebook are stored only on your phone.')}</p>
          <p>${L('Ta position sert aux calculs du soleil, de la Lune et des étoiles, directement dans le téléphone. Pour la météo, elle est envoyée à Open-Meteo ; pour la carte, les tuiles sont chargées depuis OpenStreetMap et les fonds satellite. Ces services ne reçoivent ni ton nom ni ton matériel.', 'Your location is used for sun, Moon and star calculations, directly on the phone. For the weather, it is sent to Open-Meteo; for the map, tiles are loaded from OpenStreetMap and the satellite providers. These services receive neither your name nor your gear.')}</p>
        </details>
      </div>
      <p class="small" style="margin-top:14px">${L('Données : Open-Meteo (météo), OpenStreetMap (cartes), GeoNames (villes). Calculs astronomiques intégrés.', 'Data: Open-Meteo (weather), OpenStreetMap (maps), GeoNames (cities). Built-in astronomical calculations.')}</p>
      <button class="close2" style="margin-top:10px">${L('Fermer', 'Close')}</button>
    </div></div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    const box = document.getElementById('about');
    const close = () => box.remove();
    box.querySelector('.x').addEventListener('click', close);
    box.querySelector('.close2').addEventListener('click', close);
    box.querySelector('#ab-intro').addEventListener('click', () => { close(); showIntro(false); });
    const body = L(`Mon avis sur Lumière (version ${VERSION}, ${CAM}) :\n\n`, `My feedback on Lumière (version ${VERSION}, ${CAM}):\n\n`);
    box.querySelector('#ab-mail').href = 'mailto:?subject=' + encodeURIComponent(L('Avis sur Lumière', 'Lumière feedback')) + '&body=' + encodeURIComponent(body);
  }
  window.openAbout = openAbout;

  /* =================== 3. MÉTÉO DANS L'ONGLET EXPO =================== */
  const rad = d => d * Math.PI / 180;
  const clearGHI = d => { const a = sunPos(d, lat, lng).alt; if (a <= 0) return 0; const s = Math.sin(rad(a)); return 1098 * s * Math.exp(-0.057 / s); };
  const skyBase = a => a >= 20 ? 15 : a >= 6 ? 14 : a >= 0 ? 12 : a >= -4 ? 10 : a >= -6 ? 9 : 4;
  function wxFull(t) {
    if (!wx || !wx.hourly || lat == null || Math.abs(wx.lat - lat) > 0.1 || Math.abs(wx.lng - lng) > 0.1) return null;
    const H = wx.hourly, slot = new Date(t); slot.setMinutes(slot.getMinutes() + 30, 0, 0); slot.setMinutes(0);
    const k = slot.getFullYear() + '-' + String(slot.getMonth() + 1).padStart(2, '0') + '-' + String(slot.getDate()).padStart(2, '0') + 'T' + String(slot.getHours()).padStart(2, '0') + ':00';
    const i = H.time.indexOf(k); if (i < 0) return null;
    const g = (n, d) => H[n] && H[n][i] != null ? H[n][i] : d;
    const code = g('weather_code', 0);
    return { slot, total: g('cloud_cover', 0), low: g('cloud_cover_low', 0), mid: g('cloud_cover_mid', 0), high: g('cloud_cover_high', 0), pp: g('precipitation_probability', 0),
      mm: g('precipitation', 0), code, sw: g('shortwave_radiation', null), wind: g('wind_speed_10m', null), gust: g('wind_gusts_10m', null),
      snowCm: Math.round(g('snow_depth', 0) * 100), vis: g('visibility', null),
      rain: (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95 || g('precipitation', 0) >= 0.3,
      snowing: (code >= 71 && code <= 77) || code === 85 || code === 86,
      fog: code === 45 || code === 48 || (g('visibility', null) != null && g('visibility', null) < 1000) };
  }
  function lightInfo() {
    if (lat == null) return null;
    const t = when || new Date(), alt = sunPos(t, lat, lng).alt, base = skyBase(alt);
    const r = { t, alt, base, night: alt < -6, h: wxFull(t), corr: 0, snow: 0 };
    if (r.h && !r.night) {
      const h = r.h; let corr = null;
      if (h.sw != null && alt >= 3) { // lumière réellement reçue au sol, comparée à un ciel clair sur la même heure
        let m = 0; for (const k of [52.5, 37.5, 22.5, 7.5]) m += clearGHI(new Date(h.slot.getTime() - k * 60000)); m /= 4;
        if (m > 60) { r.k = h.sw / m; corr = Math.log2(Math.min(1, Math.max(0.08, r.k / 0.85))); }
      }
      if (corr == null) { // d'après la couverture nuageuse (les nuages bas comptent le plus)
        const eff = Math.min(100, h.low + 0.6 * h.mid + 0.25 * h.high);
        corr = eff < 25 ? 0 : eff < 50 ? -0.7 : eff < 75 ? -1.3 : -2;
        if (h.rain) corr -= 0.7;
        if (alt < 0) corr *= 0.5;
      }
      r.corr = Math.round(Math.max(-3.3, corr) * 3) / 3;
      if (h.snowCm >= 3 && alt > 0) r.snow = 1; // neige au sol : scène plus claire
    }
    r.ev3 = Math.round((base + r.corr + r.snow) * 3);
    return r;
  }
  const measuredOk = () => !!(ex.measured && ex.measured.ev === ex.ev);
  const srcOf = () => ex.src || 'wx';
  function skyLabel(h, alt) {
    if (h.snowing) return ['🌨️', L('Neige', 'Snow')];
    if (h.rain) return ['🌧️', L('Pluie', 'Rain')];
    if (h.fog) return ['🌫️', L('Brouillard', 'Fog')];
    const c = h.total, night = alt < 0;
    if (c < 20) return [night ? '🌙' : '☀️', L('Dégagé', 'Clear')];
    if (c < 50) return [night ? '🌙' : '🌤️', L('Peu nuageux', 'Few clouds') + ' ' + c + ' %'];
    if (c < 80) return ['⛅', L('Nuageux', 'Cloudy') + ' ' + c + ' %'];
    return ['☁️', L('Couvert', 'Overcast') + ' ' + c + ' %'];
  }
  const hh = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  function wxTips(r) {
    const h = r.h, out = [];
    if (!h || r.night) return out;
    const eff = Math.min(100, h.low + 0.6 * h.mid + 0.25 * h.high);
    if (h.rain || h.pp >= 50) out.push(L('☔ Pluie probable : protège ton boîtier (housse, sac) et essuie la lentille frontale.', '☔ Rain likely: protect your camera (cover, bag) and wipe the front element.'));
    if (h.fog) out.push(L('🌫️ Brouillard : en A, P ou S, corrige de +2/3 IL, sinon la brume sort grise.', '🌫️ Fog: in A, P or S, dial in +2/3 EV, or the mist comes out grey.'));
    if (r.snow) out.push(L(`❄️ Neige au sol (${h.snowCm} cm) : scène plus claire, +1 IL inclus. En A, P ou S, corrige de +1,7 IL, sinon la neige sort grise.`, `❄️ Snow on the ground (${h.snowCm} cm): brighter scene, +1 EV included. In A, P or S, dial in +1.7 EV, or the snow comes out grey.`));
    if (eff >= 75 && r.alt > 0 && !h.rain) out.push(L('💡 Lumière douce, sans ombres dures : idéale pour les portraits. Balance des blancs « Nuageux ».', '💡 Soft light, no harsh shadows: ideal for portraits. White balance “Cloudy”.'));
    else if (eff < 25 && r.alt >= 30 && ex.mode === 'portrait') out.push(L('💡 Soleil haut et ciel clair : ombres dures sur les visages. Place ton modèle à l\'ombre ou débouche au flash.', '💡 High sun and clear sky: harsh shadows on faces. Put your model in the shade or use fill flash.'));
    if ((h.gust || h.wind || 0) >= 40 && (ex.tripod || ex.mode === 'paysage')) out.push(L(`💨 Rafales à ${Math.round(h.gust || h.wind)} km/h : leste le trépied ; en pose longue, feuillages et herbes seront flous.`, `💨 Gusts of ${Math.round(h.gust || h.wind)} km/h: weigh down the tripod; in long exposures, leaves and grass will blur.`));
    return out;
  }
  let open = false;
  function renderChip() {
    const box = document.getElementById('wxchip-box'); if (!box) return;
    box.setAttribute('data-noi18n', '');
    const m = measuredOk(), src = srcOf(), r = lightInfo();
    let ic, txt, full, badge = evStr(ex.ev / 3), cls = '';
    if (m) { ic = '⚪'; txt = L('Mesuré', 'Metered'); full = L('Mesuré avec ton appareil', 'Metered with your camera') + (ex.measured.time ? ' · ' + ex.measured.time : ''); cls = 'meas'; }
    else if (src === 'manual') { ic = '✋'; txt = L('Manuel', 'Manual'); full = L('Lumière choisie à la main', 'Light chosen by hand'); cls = 'man'; }
    else if (!r) { ic = '📍'; txt = ''; full = L('Position non activée : lumière par défaut', 'No location: default light'); cls = 'man'; }
    else if (r.night) { ic = '🌙'; txt = L('Nuit', 'Night'); full = L('Nuit : choisis la situation', 'Night: choose the situation'); }
    else if (src === 'clear') { ic = '☀️'; txt = L('Dégagé', 'Clear'); full = L('Ciel dégagé (choisi)', 'Clear sky (chosen)'); }
    else if (!r.h) { ic = '☀️'; txt = L('Dégagé ?', 'Clear?'); full = L('Ciel dégagé supposé : pas de météo', 'Clear sky assumed: no forecast'); }
    else {
      const s = skyLabel(r.h, r.alt); ic = s[0]; full = s[1] + ' · ' + hh(r.h.slot);
      txt = r.h.snowing || r.h.rain || r.h.fog || r.h.total < 20 ? s[1].replace(/ \d+ %$/, '') : r.h.total + ' %';
      const d = r.corr + r.snow; if (Math.abs(d) > 0.01) badge = dStr(d);
    }
    let det = '';
    if (open) {
      const rows = [], row = (a, b) => rows.push(`<div class="r"><span>${a}</span><span>${b}</span></div>`);
      if (r && r.h && !r.night) {
        const h = r.h;
        row(L('Nuages bas · moyens · hauts', 'Low · mid · high clouds'), `${h.low} · ${h.mid} · ${h.high} %`);
        if (h.sw != null && r.alt > 0) row(L('Lumière au sol', 'Light at ground level'), Math.round(h.sw) + ' W/m²');
        row(L('Pluie · vent', 'Rain · wind'), `${h.pp} % · ${Math.round(h.wind || 0)} km/h`);
        if (h.snowCm >= 1) row(L('Neige au sol', 'Snow on the ground'), h.snowCm + ' cm');
        const wEv = r.base + r.corr + r.snow;
        row(m || src !== 'wx' ? L('Lumière d\'après la météo', 'Light from the weather') : L('Lumière retenue', 'Light used'),
          Math.abs(wEv - r.base) > 0.01 ? L(`${evStr(wEv)} au lieu de ${evStr(r.base)}`, `${evStr(wEv)} instead of ${evStr(r.base)}`) : evStr(wEv));
      } else if (r && r.night) row(L('Soleil sous l\'horizon', 'Sun below the horizon'), L('lumière artificielle : choisis la situation', 'artificial light: choose the situation'));
      else if (r) rows.push(`<p style="margin:0">${L('Pas de prévision pour ce lieu et cette heure (pas de réseau, ou plus de 3 jours) : Lumière suppose un ciel dégagé.', 'No forecast for this place and time (no network, or more than 3 days ahead): Lumière assumes a clear sky.')}</p>`);
      else rows.push(`<p style="margin:0">${L('Active la position (onglet Soleil) pour estimer la lumière d\'après le soleil et la météo.', 'Turn on location (Sun tab) to estimate the light from the sun and the weather.')}</p>`);
      const tips = r ? wxTips(r) : [];
      tips.push(m ? L('⚪ La mesure de ton appareil reste prioritaire. Touche « Météo » pour revenir à l\'estimation.', '⚪ Your camera\'s reading takes priority. Tap “Weather” to go back to the estimate.')
        : L('⚪ Pour plus de précision, mesure avec la boule : la mesure remplace la météo.', '⚪ For more precision, meter with the ball: the reading replaces the weather.'));
      const on = k => !m && src === k ? ' class="on"' : '';
      det = `<div id="wxdet"><div class="ttl">${ic} ${full}</div>${rows.join('')}<div class="tips">${tips.map(t => '<p>' + t + '</p>').join('')}</div>
        <div class="seg2"><button data-src="wx"${on('wx')}>☁️ ${L('Météo', 'Weather')}</button><button data-src="clear"${on('clear')}>☀️ ${L('Ciel dégagé', 'Clear sky')}</button><button data-src="manual"${on('manual')}>✋ ${L('Choisir', 'Choose')}</button></div></div>`;
    }
    let slot = document.getElementById('wxslot');
    if (!slot) { const h2 = box.previousElementSibling; const row = document.createElement('div'); row.id = 'wxrow'; h2.before(row); row.appendChild(h2); slot = document.createElement('span'); slot.id = 'wxslot'; slot.setAttribute('data-noi18n', ''); row.appendChild(slot); }
    slot.innerHTML = `<span id="wxchip" class="${cls}" title="${full.replace(/"/g, '&quot;')}"><span class="ic">${ic}</span><span class="tx">${txt}</span><span class="ev">${badge}</span><span class="ch">${open ? '⌄' : '›'}</span></span>`;
    box.innerHTML = det;
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#wxchip')) { open = !open; renderChip(); return; }
    const b = e.target.closest('#wxdet [data-src]'); if (!b) return;
    const s = b.dataset.src;
    ex.measured = null; ex.src = s;
    if (s === 'manual') {
      renderAll();
      const c = $('cond').closest('.card'); setTimeout(() => c.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    } else syncAutoLight(true);
  });
  // Choix à la main dans « Lumière de la scène » : la météo ne remplace plus la valeur
  ['cond', 'ev'].forEach(id => $(id).addEventListener(id === 'ev' ? 'input' : 'change', () => { ex.src = 'manual'; }, true));
  // Bouton « Estimer » : soleil + météo
  const ob = $('btn-estimate'), nb = ob.cloneNode(false);
  nb.setAttribute('data-noi18n', ''); nb.textContent = L('☁️ Estimer d\'après le soleil et la météo', '☁️ Estimate from the sun and the weather');
  ob.replaceWith(nb);
  nb.addEventListener('click', () => {
    if (lat == null) { alert('Active d\'abord la position dans l\'onglet Soleil.'); return; }
    ex.measured = null; ex.src = 'wx'; syncAutoLight(true);
  });

  let lastTry = 0;
  function maybeFetch() {
    if (lat == null || navigator.onLine === false || typeof fetchWx !== 'function') return;
    const stale = !wx || !wx.hourly || !wx.hourly.shortwave_radiation || Math.abs(wx.lat - lat) > 0.1 || Math.abs(wx.lng - lng) > 0.1 || Date.now() - wx.t > 3600e3;
    if (!stale || Date.now() - lastTry < 5 * 60e3) return;
    lastTry = Date.now();
    fetchWx().catch(() => {});
  }
  function syncAutoLight(force) {
    maybeFetch();
    const src = srcOf();
    if (!measuredOk() && src !== 'manual') {
      const r = lightInfo();
      if (r) {
        const ev3 = src === 'clear' ? Math.round(r.base * 3) : r.ev3;
        if (ev3 !== ex.ev) { ex.ev = ev3; renderAll(); return; }
      }
    }
    if (force) renderAll(); else renderChip();
  }
  window.syncAutoLight = syncAutoLight;
  window.lightInfo = lightInfo;
  // Après chaque calcul de l'onglet Expo, la pastille suit
  const orig = window.renderExpo;
  window.renderExpo = renderExpo = function () { const r = orig.apply(this, arguments); renderChip(); return r; };
  let key = '';
  const tick = () => { const k = [lat, lng, when && when.getTime(), wx && wx.t, Math.floor(Date.now() / 60000)].join('|'); if (k !== key) { key = k; syncAutoLight(); } };
  setInterval(tick, 3000);
  tick(); renderChip();
})();
