"use strict";
/* Lumière : langue de l'app.
   Français ou anglais selon la langue du téléphone (ou le choix fait dans Matériel).
   En anglais, les textes affichés sont traduits à la volée d'après I18N_EN (i18n-en.js) ;
   dates et nombres passent au format anglais. Chargé en tout premier. */
(function () {
  let pref = 'auto';
  try { pref = JSON.parse(localStorage.getItem('lumiere.lang') || '"auto"'); } catch (e) {}
  const sys = ((navigator.languages && navigator.languages[0]) || navigator.language || 'fr').toLowerCase();
  const LANG = pref === 'fr' || pref === 'en' ? pref : (sys.startsWith('fr') ? 'fr' : 'en');
  window.LANG = LANG; window.LANG_PREF = pref;
  document.documentElement.lang = LANG;
  if (LANG === 'fr' || typeof I18N_EN === 'undefined') { window.tr = s => s; return; }

  /* ---------- Dates : format anglais ---------- */
  const fixLoc = l => (!l || /^fr/i.test(String(l))) ? 'en-GB' : l;
  ['toLocaleDateString', 'toLocaleTimeString', 'toLocaleString'].forEach(m => {
    const orig = Date.prototype[m];
    Date.prototype[m] = function (loc, opt) { return orig.call(this, fixLoc(loc), opt); };
  });

  /* ---------- Moteur de traduction ---------- */
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const keys = Object.keys(I18N_EN).sort((a, b) => b.length - a.length);
  const isWord = k => /^[\p{L}'’-]+$/u.test(k);
  let RE;
  try {
    RE = new RegExp(keys.map(k => isWord(k) ? '(?<![\\p{L}\\d])' + esc(k) + '(?![\\p{L}\\d])' : esc(k)).join('|'), 'gu');
  } catch (e) { // anciens Safari sans « lookbehind »
    RE = new RegExp(keys.map(esc).join('|'), 'g');
  }
  const CARD = { NNO: 'NNW', ONO: 'WNW', OSO: 'WSW', SSO: 'SSW', NO: 'NW', SO: 'SW', O: 'W' };
  let CARD_RE; try { CARD_RE = /(?<![\p{L}\d/])(NNO|ONO|OSO|SSO|NO|SO|O)(?![\p{L}\d])/gu; } catch (e) { CARD_RE = /\b(NNO|ONO|OSO|SSO|NO|SO|O)\b/g; }
  const cache = new Map();
  function tr(s) {
    if (s == null) return s;
    s = String(s);
    if (!s.trim()) return s;
    const hit = cache.get(s); if (hit !== undefined) return hit;
    let t = s;
    if (/[A-Za-zÀ-ÿ]/.test(t)) {
      t = t.replace(RE, m => I18N_EN[m] !== undefined ? I18N_EN[m] : m);
      t = t.replace(/\bIL\b/g, 'EV');
      // petits mots restés entre deux valeurs calculées
      t = t.replace(/\bde ([\d.,]+ ?[a-z]*) à ([\d.,]+)/g, 'from $1 to $2')
        .replace(/(\w|\)) au (\d)/g, '$1 to $2').replace(/\bau (\d)/g, 'at $1')
        .replace(/\bvers (\d\d?:\d\d)/g, 'around $1').replace(/\bvers (\d)/g, 'towards $1')
        .replace(/(^|[\s(])à (\d)/g, '$1at $2').replace(/(^|[\s(])À (\d)/g, '$1At $2').replace(/(^|[\s(])[àÀ] l'/g, '$1at ')
        .replace(/\b(le|Le|du|Du) (a\d|a7|ZV|NEX)/g, (m, w, c) => ({ le: 'the ', Le: 'The ', du: 'of the ', Du: 'Of the ' })[w] + c)
        .replace(/(^|[\s(])(le|la|les|Le|La|Les)(?=\s)/g, (m, p, w) => p + (w[0] === 'L' ? 'The' : 'the'))
        .replace(/\bdès\b/g, 'from');
      t = t.replace(CARD_RE, m => CARD[m]);
      t = t.replace(/« ?/g, '“').replace(/ ?»/g, '”');
      t = t.replace(/(\S) ([:;!?])(?=\s|$|<)/g, '$1$2').replace(/^ ([:;!?])(?=\s|$)/, '$1'); // pas d'espace avant « : » en anglais
    }
    t = t.replace(/(\d),(\d)/g, '$1.$2'); // virgule décimale → point
    if (cache.size > 6000) cache.clear();
    cache.set(s, t);
    return t;
  }
  window.tr = tr;

  /* ---------- Application au DOM ---------- */
  const done = new WeakMap(); // nœud texte → texte déjà traduit
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };
  function doText(n) {
    const p = n.parentNode; if (!p || SKIP[p.nodeName] || (p.closest && p.closest('[data-noi18n]'))) return;
    if (done.get(n) === n.data) return;
    const t = tr(n.data);
    if (t !== n.data) n.data = t;
    done.set(n, n.data);
  }
  function doAttrs(el) {
    for (const a of ['placeholder', 'aria-label', 'title']) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v) { const t = tr(v); if (t !== v) el.setAttribute(a, t); }
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (SKIP[root.nodeName]) return; doAttrs(root); }
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  window.trWalk = walk;
  new MutationObserver(recs => {
    for (const r of recs) {
      if (r.type === 'characterData') doText(r.target);
      else if (r.type === 'attributes') doAttrs(r.target);
      else r.addedNodes.forEach(walk);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title'] });
  document.addEventListener('DOMContentLoaded', () => { walk(document.body); document.title = tr(document.title); });

  /* ---------- Messages, partage, dessin sur canvas ---------- */
  const A = window.alert, C = window.confirm, P = window.prompt;
  window.alert = m => A.call(window, tr(m));
  window.confirm = m => C.call(window, tr(m));
  window.prompt = (m, d) => P.call(window, tr(m), d);
  if (navigator.share) { const S = navigator.share.bind(navigator); navigator.share = d => S(Object.assign({}, d, { title: tr(d.title), text: d.text && tr(d.text) })); }
  const ctx = CanvasRenderingContext2D.prototype, fT = ctx.fillText, mT = ctx.measureText;
  ctx.fillText = function (s, x, y, w) { return w === undefined ? fT.call(this, tr(s), x, y) : fT.call(this, tr(s), x, y, w); };
  ctx.measureText = function (s) { return mT.call(this, tr(s)); };
})();
