"use strict";
/* Lumière : l'app dans un boîtier de posemètre.
   Dôme blanc en haut (toucher = mesurer la lumière avec le Sony), corps noir laqué, écran encastré
   (onglets + contenu qui défile), touches de fonction et bouton MENU en bas.
   Désactivable dans Matériel (« Habillage posemètre »). */
(function () {

  document.head.insertAdjacentHTML('beforeend', `<style>
html,body{height:100%;overflow:hidden}
body{padding:0!important;background:#000!important}
#dev{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;padding:env(safe-area-inset-top) 6px env(safe-area-inset-bottom);background:radial-gradient(90% 50% at 50% 0%,#1b1c20,#000 70%)}
#dev-dome{flex:none;height:62px;width:100%;display:flex;justify-content:center;align-items:flex-end;position:relative;z-index:2;margin-bottom:-18px}
#dev-dome .collar{width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#3a3c42,#141518 62%,#0a0a0b);box-shadow:0 4px 10px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;transform:translateY(34px);cursor:pointer}
#dev-dome .ball{width:70px;height:70px;border-radius:50%;background:radial-gradient(circle at 40% 32%,#fff 0%,#f4f5f7 35%,#d9dbe0 70%,#b9bcc3 100%);box-shadow:inset 0 -4px 10px rgba(0,0,0,.18),0 0 0 3px #0b0b0c}
#dev-dome .ball{transition:background .15s,box-shadow .15s}
#dev-dome .collar.press .ball{background:radial-gradient(circle at 40% 32%,#ffe2bd 0%,#ffc27a 30%,#ff9f2e 65%,#c46d0f 100%);box-shadow:inset 0 -4px 10px rgba(0,0,0,.25),0 0 0 3px #0b0b0c,0 0 18px rgba(255,159,46,.55)}
#dev-body{flex:1;min-height:0;width:100%;max-width:470px;display:flex;flex-direction:column;align-items:stretch;position:relative;border-radius:38px 38px 46px 46px;background:linear-gradient(165deg,#2a2b30 0%,#121316 22%,#060607 60%,#121316 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 0 0 1px rgba(255,255,255,.05),0 10px 30px rgba(0,0,0,.8);padding:44px 26px 8px 12px}
#dev-body::before,#dev-body::after{content:'';position:absolute;top:22%;width:5px;height:60px;border-radius:3px;background:linear-gradient(#2c2e33,#0d0e10);box-shadow:inset 0 1px 0 rgba(255,255,255,.1)}
#dev-body::before{left:-4px}#dev-body::after{right:-4px;top:30%}
#dev-brand{flex:none;text-align:center;font-weight:800;line-height:1.35;padding-top:3px;letter-spacing:5px;font-size:15px;margin:0 0 8px;background:linear-gradient(180deg,#f4f5f7,#a9adb5 55%,#e6e8eb);-webkit-background-clip:text;background-clip:text;color:transparent}
#dev-screen{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;border-radius:14px;background:#060607;border:6px solid #0b0c0e;outline:1px solid #2c2e34;box-shadow:inset 0 0 18px rgba(0,0,0,.9);position:relative}
#dev-screen #topbar{padding-top:0;border-radius:8px 8px 0 0}
#dev-screen #topbar header{display:none}
#dev-screen #topbar nav{padding-top:8px}
#dev-screen .card{margin:10px 8px}
#dev-scroll{position:absolute;right:3px;width:20px;z-index:3;touch-action:none;cursor:pointer}
#dev-scroll::before{content:'';position:absolute;left:7px;top:2px;bottom:2px;width:5px;border-radius:3px;background:linear-gradient(90deg,#6f737b,#b9bdc4 50%,#6f737b);box-shadow:inset 0 1px 2px rgba(0,0,0,.7),0 0 0 1px #000}
#dev-thumb{position:absolute;left:2px;width:15px;min-height:44px;border-radius:8px;background:repeating-linear-gradient(0deg,rgba(255,255,255,0) 0 2px,rgba(255,255,255,.18) 2px 3px),linear-gradient(90deg,#9ea2aa 0%,#f4f5f7 35%,#ffffff 50%,#d4d7dc 65%,#8d9199 100%);border:1px solid #c9ccd2;box-shadow:0 0 0 1px #000,0 2px 6px rgba(0,0,0,.9),inset 0 1px 0 #fff}
#dev-scroll.drag #dev-thumb,#dev-thumb:active{background:repeating-linear-gradient(0deg,rgba(255,255,255,0) 0 2px,rgba(255,255,255,.25) 2px 3px),linear-gradient(90deg,#c46d0f,#ffc27a 45%,#ff9f2e 60%,#c46d0f);border-color:#ffb766}
#dev-scroll[hidden]{display:none}
html.night #dev-scroll::before{background:#2a0000}
html.night #dev-thumb{background:#8a1a12;border-color:#a8241c}
html.night #dev-scroll.drag #dev-thumb{background:#ff3b2f}
#dev-keys{flex:none;display:flex;gap:6px;margin:10px 4px 0}
#dev-keys button{flex:1;margin:0;height:42px;padding:0;border-radius:10px;font-size:13px;font-weight:700;letter-spacing:.5px;color:#e8eaee;background:linear-gradient(#3b3d44,#202227);border:1px solid #4a4d55;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 2px 3px rgba(0,0,0,.7)}
#dev-keys button.on{color:#ff9f2e}
#dev-low{flex:none;display:flex;flex-direction:column;align-items:center;margin-top:8px}
#dev-menu{width:58px;height:58px;margin:0;padding:0;border-radius:50%;font-size:11px;font-weight:800;letter-spacing:1px;color:#f0f1f3;background:radial-gradient(circle at 50% 35%,#3a3c42,#141518 70%);border:2px solid #4b4e56;box-shadow:0 0 0 4px #0b0b0c,inset 0 1px 0 rgba(255,255,255,.2),0 3px 6px rgba(0,0,0,.8)}
#dev-model{font-size:9.5px;letter-spacing:2.5px;color:#9a9ea8;margin-top:7px;font-weight:700;text-transform:uppercase}
#dev-menu-pop{position:absolute;left:14px;right:14px;bottom:118px;z-index:5;background:linear-gradient(#22242a,#141519);border:1px solid #3a3d45;border-radius:16px;padding:8px;box-shadow:0 10px 30px rgba(0,0,0,.8)}
#dev-menu-pop button{margin:4px 0;text-align:left}
/* Mode nuit */
html.night #dev{background:#000}
html.night #dev-dome .ball{background:radial-gradient(circle at 40% 32%,#5a0f0a,#2a0402 70%,#150100);box-shadow:0 0 0 3px #000}
html.night #dev-dome .collar.press .ball{background:radial-gradient(circle at 40% 32%,#ff6a5c,#ff3b2f 55%,#8a1a12);box-shadow:0 0 0 3px #000,0 0 14px rgba(255,59,47,.5)}
html.night #dev-dome .collar,html.night #dev-menu{background:#0a0000;box-shadow:none;border-color:#3a0000;color:#ff3b2f}
html.night #dev-body{background:#050000;box-shadow:inset 0 0 0 1px #2a0000}
html.night #dev-body::before,html.night #dev-body::after{background:#120000;box-shadow:none}
html.night #dev-brand{background:none;color:#ff3b2f}
html.night #dev-screen{border-color:#000;outline-color:#2a0000}
html.night #dev-keys button{background:#120000;border-color:#3a0000;color:#ff3b2f;box-shadow:none}
html.night #dev-model{color:#7a1a14}
html.night #dev-menu-pop{background:#0a0000;border-color:#3a0000}
</style>`);

  // Construire le boîtier et y ranger l'app (les fenêtres plein écran restent dehors)
  const dev = document.createElement('div'); dev.id = 'dev';
  dev.innerHTML = `<div id="dev-dome"><div class="collar" role="button" aria-label="Mesurer la lumière avec le Sony"><div class="ball"></div></div></div>
    <div id="dev-body">
      <div id="dev-brand">LUMIÈRE</div>
      <div id="dev-screen"></div>
      <div id="dev-scroll" aria-hidden="true"><div id="dev-thumb"></div></div>
      <div id="dev-keys"><button id="dk-ar" aria-label="Réalité augmentée">🔭 RA</button><button id="dk-now" aria-label="Maintenant et position">⟳</button><button id="dk-gear" aria-label="Mon matériel">🔧</button></div>
      <div id="dev-low"><button id="dev-menu">MENU</button><div id="dev-model"></div></div>
    </div>`;
  const screenEl = dev.querySelector('#dev-screen');
  // Curseur de défilement à droite de l'écran (iOS cache la barre de défilement)
  (function () {
    const tr = dev.querySelector('#dev-scroll'), th = dev.querySelector('#dev-thumb');
    let drag = null;
    function upd() {
      const sh = screenEl.scrollHeight, ch = screenEl.clientHeight;
      tr.style.top = screenEl.offsetTop + 'px'; tr.style.height = screenEl.offsetHeight + 'px';
      if (sh <= ch + 4) { tr.hidden = true; return; }
      tr.hidden = false;
      const H = screenEl.offsetHeight, tH = Math.max(34, H * ch / sh);
      th.style.height = tH + 'px';
      th.style.top = ((H - tH) * screenEl.scrollTop / (sh - ch)) + 'px';
    }
    function go(y) {
      const r = tr.getBoundingClientRect(), tH = th.offsetHeight;
      const k = Math.min(1, Math.max(0, (y - r.top - tH / 2) / (r.height - tH)));
      screenEl.scrollTop = k * (screenEl.scrollHeight - screenEl.clientHeight);
    }
    tr.addEventListener('pointerdown', e => { e.preventDefault(); drag = e.pointerId; tr.setPointerCapture(e.pointerId); tr.classList.add('drag'); go(e.clientY); });
    tr.addEventListener('pointermove', e => { if (drag === e.pointerId) go(e.clientY); });
    const end = e => { if (drag === e.pointerId) { drag = null; tr.classList.remove('drag'); } };
    tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
    screenEl.addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    if (window.ResizeObserver) new ResizeObserver(upd).observe(screenEl);
    new MutationObserver(() => requestAnimationFrame(upd)).observe(screenEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'style'] });
    setInterval(upd, 1500); setTimeout(upd, 300);
  })();
  const kids = [...document.body.children];
  document.body.insertBefore(dev, document.body.firstChild);
  kids.forEach(el => {
    if (el === dev || /^(SCRIPT|STYLE|LINK|NOSCRIPT)$/.test(el.nodeName)) return;
    const pos = getComputedStyle(el).position;
    if (pos === 'fixed' || el.classList.contains('sheet') || el.id === 'ar' || el.id === 'stick' || el.id === 'pop') return;
    screenEl.appendChild(el);
  });
  $('dev-model').textContent = 'Lumière Pro · ' + (BODY.short || CAM).replace(/^Sony\s+/i, '');

  // Le défilement se fait dans l'écran
  const _scrollTo = window.scrollTo.bind(window);
  window.scrollTo = function (a, b) {
    if (typeof a === 'object') screenEl.scrollTo(a); else screenEl.scrollTo(a || 0, b || 0);
  };
  screenEl.addEventListener('scroll', () => { if (typeof refreshStick === 'function') refreshStick(); }, { passive: true });
  // Le bandeau « résultat » se cale sous les onglets de l'écran
  const setH = () => { const tb = $('topbar'); if (tb) document.documentElement.style.setProperty('--topH', Math.round(tb.getBoundingClientRect().bottom) + 'px'); };
  setH(); addEventListener('resize', setH); setTimeout(setH, 400); setInterval(setH, 2000);
  document.head.insertAdjacentHTML('beforeend', `<style>#stick{top:calc(var(--topH,160px) + 4px)!important;left:max(22px,calc(50% - 213px))!important;right:max(22px,calc(50% - 213px))!important}</style>`);

  // Dôme : comme sur un posemètre, on mesure la lumière (avec le Sony)
  { // le dôme s'allume en orange quand on le touche (rouge en mode nuit), comme le curseur
    const col = dev.querySelector('.collar'); let t0 = 0, tm;
    col.addEventListener('pointerdown', () => { clearTimeout(tm); t0 = Date.now(); col.classList.add('press'); });
    const off = () => { tm = setTimeout(() => col.classList.remove('press'), Math.max(0, 350 - (Date.now() - t0))); };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => col.addEventListener(ev, off));
  }
  dev.querySelector('.collar').addEventListener('click', () => { const c = dev.querySelector('.collar'); c.classList.add('press'); setTimeout(() => c.classList.remove('press'), 350); showTab('expo'); openMeter('expo'); });
  // Touches de fonction
  $('dk-ar').addEventListener('click', () => openAR({ time: when || null }));
  $('dk-now').addEventListener('click', () => {
    if (when) $('btn-now').click();
    if (typeof requestLocation === 'function') requestLocation();
    pop('Calculs remis à <b>maintenant</b>, position GPS actualisée.');
  });
  $('dk-gear').addEventListener('click', () => showTab('gear'));
  // MENU : accès rapide
  $('dev-menu').addEventListener('click', e => {
    e.stopPropagation();
    const old = $('dev-menu-pop'); if (old) { old.remove(); return; }
    $('dev-body').insertAdjacentHTML('beforeend', `<div id="dev-menu-pop">
      <button data-go="meter">📷 Mesurer la lumière avec le Sony</button>
      <button data-go="ar">🔭 Réalité augmentée</button>
      <button data-go="level">📐 Niveau</button>
      <button data-go="log">📓 Carnet</button>
      <button data-go="help">📘 Aide-mémoire Sony</button>
      <button data-go="gear">🔧 Mon matériel et langue</button>
      <p class="small mut" style="text-align:center;margin:6px 0 2px">Version 54</p></div>`);
    $('dev-menu-pop').addEventListener('click', ev => {
      const b = ev.target.closest('[data-go]'); if (!b) return;
      $('dev-menu-pop').remove();
      const g = b.dataset.go;
      if (g === 'meter') { showTab('expo'); openMeter('expo'); }
      else if (g === 'ar') openAR({ time: when || null });
      else if (g === 'level') showTab('level');
      else if (g === 'gear') showTab('gear');
      else { showTab('tools'); const d = $(g === 'log' ? 'tool-log' : 'tool-help'); document.querySelectorAll('#tab-tools details.tool').forEach(x => { x.open = x === d; }); setTimeout(() => d.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }
    });
  });
  document.addEventListener('click', e => { const p = $('dev-menu-pop'); if (p && !e.target.closest('#dev-menu-pop')) p.remove(); });
})();

