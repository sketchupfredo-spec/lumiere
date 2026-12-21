"use strict";
/* Lumière : accueil au premier lancement, partage de l'app, export / import du matériel. */

const appUrl = () => location.origin + location.pathname;
// Ancien lien de matériel éventuel : on l'ignore et on nettoie l'adresse
if (/setup=/.test(location.search)) history.replaceState(null, '', appUrl());

/* ---------- Carte « Partager » dans l'onglet Matériel ---------- */
$('tab-gear').insertAdjacentHTML('beforeend', `
  <div class="card">
    <h2>Partager</h2>
    <button class="primary" id="sh-app">📤 Envoyer l'app à un ami</button>
    <p class="small mut" style="margin:6px 0 0">Ton ami choisira son propre boîtier et ses objectifs au premier lancement. Ses réglages restent sur son téléphone.</p>
  </div>`);
async function shareOrCopy(title, text, url) {
  try { if (navigator.share) { await navigator.share({ title, text, url }); return; } }
  catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url || text); alert('Copié ! Colle-le dans un message.'); }
  catch (e) { prompt('Copie ce texte :', url || text); }
}
$('sh-app').addEventListener('click', () => shareOrCopy('Lumière – assistant photo',
  'Une app pour régler ton appareil photo : soleil, expo, flash, étoiles… Ouvre le lien dans Safari (iPhone) puis Partager → « Sur l\'écran d\'accueil ». Sur Android : Chrome → menu ⋮ → « Installer l\'application ».', appUrl()));

/* ---------- Écran d'accueil au premier lancement ---------- */
(function welcome() {
  if (store.get('welcomed', false) || store.get('myLensesV1', false) || store.get('body', null)) return;
  let picked = [];
  document.body.insertAdjacentHTML('beforeend', `
  <div class="sheet" id="welcome" style="align-items:stretch;z-index:30">
    <div class="card" style="max-height:none;margin:calc(8px + env(safe-area-inset-top)) 8px 8px;overflow:auto">
      <h1 style="margin:0 0 4px;font-size:26px">Bienvenue 👋</h1>
      <p class="mut" style="margin-top:0">Lumière t'aide à régler ton appareil : lumière du soleil, exposition, flash, étoiles… Dis-moi d'abord quel matériel tu as.</p>
      <h2 style="margin-top:16px">1 · Ton boîtier</h2>
      <select id="w-body"><option value="">— Choisis ton appareil —</option>${bodyOptionsHTML()}<option value="other">Un autre appareil (à régler ensuite dans Matériel)</option></select>
      <div id="w-lens-box"><h2 style="margin-top:18px">2 · Tes objectifs</h2>
      <select id="w-browse"></select>
      <p class="small mut" style="margin:8px 0 4px">…ou cherche par nom :</p>
      <input type="search" id="w-search" placeholder="Cherche : « 28-70 », « 85 1.8 », « sigma »…" autocomplete="off" style="font:inherit;font-size:16px;color:var(--txt);background:#11131a;border:1px solid var(--line);border-radius:10px;padding:10px;width:100%">
      <div id="w-results"></div>
      <div id="w-picked" class="small" style="margin-top:8px"></div>
      <p class="small mut">Un objectif absent ? Tu pourras le saisir à la main dans l'onglet Matériel.</p></div>
      <p class="small mut" id="w-fixed" hidden></p>
      <h2 style="margin-top:18px">3 · Ton flash <span class="mut" style="text-transform:none;letter-spacing:0">(facultatif)</span></h2>
      <select id="w-flash"></select>
      <button class="primary" id="w-go" style="margin-top:16px">C'est parti</button>
    </div>
  </div>`);
  // Les listes d'objectifs et de flashs suivent le boîtier choisi (monture et marque)
  let wb = null;
  const fillLists = () => {
    const v = $('w-body').value;
    wb = v && v !== 'other' ? makeBody({ id: v }) : null;
    window.LUM_BRAND = wb ? wb.brand : 'Sony';
    $('w-browse').innerHTML = lensOptionsHTML(wb ? '— Objectifs pour ton ' + wb.short + ' —' : '— Choisis dans la liste —', wb || { mount: null, brand: 'Sony' });
    const fls = wb ? flashesFor(wb) : FLASH_ALL;
    $('w-flash').innerHTML = '<option value="">Pas de flash / je verrai plus tard</option>' + fls.map(f => `<option value="${f.id}">${esc(f.name)}</option>`).join('') + '<option value="custom">Un autre flash (nombre guide à saisir)</option>';
    picked = picked.filter(l => lensFits(l, wb)); renderPicked();
    $('w-lens-box').hidden = !!(wb && wb.fixedLens); $('w-fixed').hidden = !(wb && wb.fixedLens);
    if (wb && wb.fixedLens) $('w-fixed').innerHTML = '2 · Objectif intégré : <b>' + esc(wb.fixedLens.name) + '</b>';
    if ($('w-search').value) $('w-search').dispatchEvent(new Event('input'));
  };
  $('w-body').addEventListener('change', fillLists);
  const renderPicked = () => {
    $('w-picked').innerHTML = picked.length ? '<b>Ajoutés :</b> ' + picked.map(l => esc(l.name)).join(' · ') : '';
  };
  fillLists();
  $('w-browse').addEventListener('change', e => {
    if (e.target.value === '') return;
    const l = LENS_DB[+e.target.value];
    if (!picked.some(p => p.name === l.name)) picked.push(Object.assign({ id: 'l' + Date.now() + picked.length }, l));
    e.target.value = ''; renderPicked();
  });
  $('w-search').addEventListener('input', () => {
    const res = searchLenses($('w-search').value, wb || { mount: null });
    $('w-results').innerHTML = res.map((l, i) => `<div class="row"><div><b>${esc(l.name)}</b><br><span class="small mut">${fmtLabel(l)}${l.oss ? ' · stabilisé' : ''}${l.mf ? ' · manuel' : ''}${wb && lensAdapter(l, wb) ? ' · avec ' + lensAdapter(l, wb) : ''}</span></div>
      <button class="del" style="background:#2f3340;color:var(--acc)" data-w="${i}">${picked.some(p => p.name === l.name) ? '✓' : 'Ajouter'}</button></div>`).join('')
      || ($('w-search').value.trim() ? '<p class="small mut">Rien trouvé : essaie autrement.</p>' : '');
    document.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => {
      const l = res[+b.dataset.w];
      if (!picked.some(p => p.name === l.name)) picked.push(Object.assign({ id: 'l' + Date.now() + picked.length }, l));
      b.textContent = '✓'; renderPicked();
    }));
  });
  $('w-go').addEventListener('click', () => {
    const v = $('w-body').value;
    if (!v) { alert('Choisis ton boîtier (ou « Un autre appareil »).'); return; }
    if (v !== 'other') store.set('body', { id: v, brand: wb ? wb.brand : 'Sony' });
    store.set('lenses', picked);
    store.set('welcomed', true);
    if ($('w-flash').value) store.set('flash', { flashId: $('w-flash').value });
    const e = store.get('expo2', {}); delete e.lensId; store.set('expo2', e);
    if (v === 'other') store.set('openGear', true);
    location.reload();
  });
})();
if (store.get('openGear', false)) { store.set('openGear', false); showTab('gear'); $('body-sel').value = 'custom'; $('body-custom').hidden = false; $('btn-body').hidden = false; }
