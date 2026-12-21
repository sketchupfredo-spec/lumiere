"use strict";
/* Lumière : base de matériel intégrée (fonctionne hors ligne).
   Boîtiers : capteur, définition, ISO, vitesse max de l'obturateur mécanique, synchro flash,
   stabilisation du capteur (IL, 0 = aucune), fonction intervalle (true / false / null = inconnu),
   eOnly = obturateur électronique seulement. */
const BODIES = [
  { id: 'a6000', name: 'Sony a6000', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 160, ibis: 0, interval: false },
  { id: 'a6100', name: 'Sony a6100', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 160, ibis: 0, interval: true },
  { id: 'a6300', name: 'Sony a6300', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 160, ibis: 0, interval: false },
  { id: 'a6400', name: 'Sony a6400', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 160, ibis: 0, interval: true },
  { id: 'a6500', name: 'Sony a6500', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 160, ibis: 5, interval: false },
  { id: 'a6600', name: 'Sony a6600', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 160, ibis: 5, interval: true },
  { id: 'a6700', name: 'Sony a6700', sensor: 'apsc', sensorW: 23.3, px: 6192, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 160, ibis: 5, interval: true },
  { id: 'zve10', name: 'Sony ZV-E10', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 160, ibis: 0, interval: null },
  { id: 'zve10ii', name: 'Sony ZV-E10 II', sensor: 'apsc', sensorW: 23.3, px: 6192, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 30, ibis: 0, interval: null, eOnly: true },
  { id: 'a7', name: 'Sony a7', sensor: 'ff', sensorW: 35.8, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: false },
  { id: 'a7ii', name: 'Sony a7 II', sensor: 'ff', sensorW: 35.8, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 4.5, interval: false },
  { id: 'a7iii', name: 'Sony a7 III', sensor: 'ff', sensorW: 35.6, px: 6000, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 250, ibis: 5, interval: false },
  { id: 'a7iv', name: 'Sony a7 IV', sensor: 'ff', sensorW: 35.9, px: 7008, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 250, ibis: 5.5, interval: true },
  { id: 'a7c', name: 'Sony a7C', sensor: 'ff', sensorW: 35.6, px: 6000, isoMin: 100, isoMax: 51200, tFast: 1 / 4000, sync: 1 / 160, ibis: 5, interval: null },
  { id: 'a7cii', name: 'Sony a7C II', sensor: 'ff', sensorW: 35.9, px: 7008, isoMin: 100, isoMax: 51200, tFast: 1 / 4000, sync: 1 / 160, ibis: 7, interval: true },
  { id: 'a7riv', name: 'Sony a7R IV', sensor: 'ff', sensorW: 35.7, px: 9504, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 250, ibis: 5.5, interval: null },
  { id: 'a7rv', name: 'Sony a7R V', sensor: 'ff', sensorW: 35.7, px: 9504, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 250, ibis: 8, interval: true },
  { id: 'a7rii', name: 'Sony a7R II', sensor: 'ff', sensorW: 35.9, px: 7952, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 4.5, interval: false },
  { id: 'a7riii', name: 'Sony a7R III', sensor: 'ff', sensorW: 35.9, px: 7952, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 250, ibis: 5.5, interval: null },
  { id: 'a7sii', name: 'Sony a7S II', sensor: 'ff', sensorW: 35.6, px: 4240, isoMin: 100, isoMax: 102400, tFast: 1 / 8000, sync: 1 / 250, ibis: 4.5, interval: false },
  { id: 'a7siii', name: 'Sony a7S III', sensor: 'ff', sensorW: 35.6, px: 4240, isoMin: 80, isoMax: 102400, tFast: 1 / 8000, sync: 1 / 250, ibis: 5.5, interval: null }
];

// Complète un boîtier (de la base ou personnalisé) avec les valeurs dérivées utilisées par les calculs
/* Génération de menus, rafale max (i/s), type d'Eye AF ('btn' = à attribuer à une touche, 'rt' = temps réel en AF-C).
   Intervalle corrigé : a7 III et a7R III l'ont reçu avec le micrologiciel 3.0 ; a7C, a7R IV et ZV-E10 II l'ont (guides d'aide Sony). */
const BODY_EXTRA = {
  a6000: ['old', 11, 'btn'], a6100: ['old', 11, 'rt'], a6300: ['old', 11, 'btn'], a6400: ['old', 11, 'rt'], a6500: ['old', 11, 'btn'],
  a6600: ['old', 11, 'rt'], a6700: ['new', 11, 'rt'], zve10: ['old', 11, 'rt'], zve10ii: ['new', 11, 'rt'],
  a7: ['old', 5, 'btn'], a7ii: ['old', 5, 'btn'], a7iii: ['old', 10, 'rt', 'fw3'], a7iv: ['new', 10, 'rt'], a7c: ['old', 10, 'rt'], a7cii: ['new', 10, 'rt'],
  a7riv: ['old', 10, 'rt'], a7rv: ['new', 10, 'rt'], a7rii: ['old', 5, 'btn'], a7riii: ['old', 10, 'rt', 'fw3'], a7sii: ['old', 5, 'btn'], a7siii: ['new', 10, 'rt'],
};
const INTERVAL_FIX = { a7iii: true, a7riii: true, a7riv: true, a7c: true, zve10ii: true };
BODIES.forEach(b => {
  const x = BODY_EXTRA[b.id]; if (x) { b.gen = x[0]; b.fps = x[1]; b.eye = x[2]; if (x[3]) b.eyeNote = x[3]; }
  if (INTERVAL_FIX[b.id] != null) b.interval = INTERVAL_FIX[b.id];
});

/* Chemins des menus selon la génération du boîtier.
   'old' : menus à onglets numérotés (a6000 à a6600, a7 à a7 III, a7R II à IV, a7S II, a7C, ZV-E10).
   'new' : nouveaux menus depuis 2020 (a7S III, a7 IV, a7R V, a7C II, a6700, ZV-E10 II), noms d'après les guides d'aide Sony. */
const MENUS = {
  old: {
    lv: 'MENU → ⚙ Réglages perso → « Affichage Live View » : effet des réglages désactivé',
    zebra: 'MENU → ⚙ Réglages perso → « Zébra » : niveau 100+',
    peak: 'MENU → ⚙ Réglages perso → « Niveau d\'intensification » (Élevé ou Moyen) et « Couleur d\'intensification »',
    eyeRt: 'MENU → ⚙ Réglages perso → « Réglage AF visage/yeux » → priorité visage/yeux activée, sujet Humain ou Animal',
    eyeBtn: 'MENU → ⚙ Réglages perso → « Réglage touche perso » → attribue « Eye AF » à un bouton, puis maintiens-le',
    nolens: 'MENU → ⚙ Réglages perso → « Décl. sans objectif » : Activé',
    interval: 'MENU → 📷 Réglages de prise de vue 1 → « Fonction prise de vue par intervalle »',
    nr: 'MENU → 📷 Réglages de prise de vue → « RB expo. longue »',
    ss: 'MENU → 📷 Réglages de prise de vue → « SteadyShot »',
    raw: 'MENU → 📷 Réglages de prise de vue → « Format fichier » : RAW & JPEG',
    my: 'MENU → onglet ★ Mon Menu → « Ajouter élément »',
    rear: 'MENU → 📷 Réglages de prise de vue → « Mode flash » : Sync. arrière',
    silent: 'MENU → 📷 Réglages de prise de vue → « Prise de vue silencieuse » : Activé',
  },
  new: {
    lv: 'MENU → Prise de vue → Affich. pr. de vue → « Régl. Aff. Live View » → Affichage Live View : « Aff. effet désact. »',
    zebra: 'MENU → Exposition/couleur → « Affichage zebra »',
    peak: 'MENU → Mise au point → « Affich. d\'intensif. » (niveau et couleur)',
    eyeRt: 'MENU → Mise au point → AF visage/œil → « Prior. visag/yx AF » : ON et « Dtct suj. vis./yeux » : Humain, Animal ou Oiseau',
    eyeBtn: 'MENU → Mise au point → AF visage/œil → « Prior. visag/yx AF » : ON',
    nolens: 'MENU → Prise de vue → Obturateur → « Déc sans obj. » : Activé',
    interval: 'MENU → Prise de vue → Mode d\'entraînement → « Fnct pdv intervall. »',
    nr: 'MENU → Prise de vue → Réduction du bruit → « RB Pose longue »',
    ss: 'MENU → Prise de vue → Réduction du flou → « SteadyShot (image fixe) »',
    raw: 'MENU → Prise de vue → « Régl. qualité image » → Format fichier : RAW & JPEG',
    my: 'MENU → Mon menu → « Ajouter un élément »',
    rear: 'MENU → Exposition/couleur → Flash → « Mode flash » : Sync. arrière',
    silent: 'MENU → Prise de vue → Obturateur → « Mode silencieux »',
  },
};
// Chemin d'un réglage pour le boîtier choisi (boîtier perso : menus « old » sauf s'il est récent)
function menuPath(key) { const g = (typeof BODY !== 'undefined' && BODY.gen) || 'old'; return MENUS[g][key] || MENUS.old[key]; }
// Conseil Eye AF adapté au boîtier
function eyeAfTip() {
  const b = typeof BODY !== 'undefined' ? BODY : {}, cam = b.short || 'boîtier';
  if (b.eye === 'btn') return `<b>Eye AF</b> : sur le ${cam}, il fonctionne en maintenant un bouton auquel tu l'as attribué (${menuPath('eyeBtn')}).`;
  return `AF-C + <b>Eye AF</b> : le ${cam} suit l'œil tout seul${b.eyeNote === 'fw3' ? ' (micrologiciel 3.0 ou plus ; sinon, Eye AF par bouton)' : ''}.`;
}

function makeBody(saved) {
  let b = null;
  if (saved && saved.custom) b = saved;
  else b = BODIES.find(x => x.id === (saved && saved.id)) || BODIES.find(x => x.id === 'a6400');
  const ff = b.sensor === 'ff';
  return Object.assign({}, b, {
    short: b.name.replace(/^Sony\s+/i, ''),
    crop: ff ? 1 : 1.5,
    coc: ff ? 0.03 : 0.02,
    isoGood: ff ? 12800 : 6400,
    tLong: 30,
    gen: b.gen || 'old', fps: b.fps || null, eye: b.eye || 'rt',
    mpx: Math.round(b.px * b.px * 2 / 3 / 1e6)
  });
}

/* Objectifs : [nom, focale min, focale max, ouverture max (grand-angle), ouverture max (télé),
   ouverture min, stabilisé (1/0), format ('apsc' ou 'ff'), mise au point manuelle (1/0)] */
const LENS_DB = [
  // ---- Sony APS-C ----
  ['Sony E PZ 16-50 mm f/3.5-5.6 OSS', 16, 50, 3.5, 5.6, 22, 1, 'apsc'],
  ['Sony E PZ 16-50 mm f/3.5-5.6 OSS II', 16, 50, 3.5, 5.6, 22, 1, 'apsc'],
  ['Sony E 18-55 mm f/3.5-5.6 OSS', 18, 55, 3.5, 5.6, 22, 1, 'apsc'],
  ['Sony E 18-135 mm f/3.5-5.6 OSS', 18, 135, 3.5, 5.6, 22, 1, 'apsc'],
  ['Sony E 18-200 mm f/3.5-6.3 OSS LE', 18, 200, 3.5, 6.3, 22, 1, 'apsc'],
  ['Sony E 55-210 mm f/4.5-6.3 OSS', 55, 210, 4.5, 6.3, 22, 1, 'apsc'],
  ['Sony E 70-350 mm f/4.5-6.3 G OSS', 70, 350, 4.5, 6.3, 22, 1, 'apsc'],
  ['Sony E PZ 18-105 mm f/4 G OSS', 18, 105, 4, 4, 22, 1, 'apsc'],
  ['Sony E 16-55 mm f/2.8 G', 16, 55, 2.8, 2.8, 22, 0, 'apsc'],
  ['Sony E 16-70 mm f/4 ZA OSS', 16, 70, 4, 4, 22, 1, 'apsc'],
  ['Sony E 10-18 mm f/4 OSS', 10, 18, 4, 4, 22, 1, 'apsc'],
  ['Sony E PZ 10-20 mm f/4 G', 10, 20, 4, 4, 22, 0, 'apsc'],
  ['Sony E 11 mm f/1.8', 11, 11, 1.8, 1.8, 22, 0, 'apsc'],
  ['Sony E 15 mm f/1.4 G', 15, 15, 1.4, 1.4, 16, 0, 'apsc'],
  ['Sony E 20 mm f/2.8', 20, 20, 2.8, 2.8, 22, 0, 'apsc'],
  ['Sony E 24 mm f/1.8 ZA', 24, 24, 1.8, 1.8, 22, 0, 'apsc'],
  ['Sony E 30 mm f/3.5 Macro', 30, 30, 3.5, 3.5, 22, 0, 'apsc'],
  ['Sony E 35 mm f/1.8 OSS', 35, 35, 1.8, 1.8, 22, 1, 'apsc'],
  ['Sony E 50 mm f/1.8 OSS', 50, 50, 1.8, 1.8, 22, 1, 'apsc'],
  // ---- Sigma APS-C ----
  ['Sigma 10-18 mm f/2.8 DC DN', 10, 18, 2.8, 2.8, 22, 0, 'apsc'],
  ['Sigma 18-50 mm f/2.8 DC DN', 18, 50, 2.8, 2.8, 22, 0, 'apsc'],
  ['Sigma 16 mm f/1.4 DC DN', 16, 16, 1.4, 1.4, 16, 0, 'apsc'],
  ['Sigma 23 mm f/1.4 DC DN', 23, 23, 1.4, 1.4, 16, 0, 'apsc'],
  ['Sigma 30 mm f/1.4 DC DN', 30, 30, 1.4, 1.4, 16, 0, 'apsc'],
  ['Sigma 56 mm f/1.4 DC DN', 56, 56, 1.4, 1.4, 16, 0, 'apsc'],
  // ---- Tamron APS-C ----
  ['Tamron 11-20 mm f/2.8 Di III-A RXD', 11, 20, 2.8, 2.8, 16, 0, 'apsc'],
  ['Tamron 17-70 mm f/2.8 Di III-A VC RXD', 17, 70, 2.8, 2.8, 22, 1, 'apsc'],
  ['Tamron 18-300 mm f/3.5-6.3 Di III-A VC VXD', 18, 300, 3.5, 6.3, 22, 1, 'apsc'],
  // ---- Viltrox APS-C ----
  ['Viltrox AF 13 mm f/1.4', 13, 13, 1.4, 1.4, 16, 0, 'apsc'],
  ['Viltrox AF 23 mm f/1.4', 23, 23, 1.4, 1.4, 16, 0, 'apsc'],
  ['Viltrox AF 33 mm f/1.4', 33, 33, 1.4, 1.4, 16, 0, 'apsc'],
  ['Viltrox AF 35 mm f/1.7', 35, 35, 1.7, 1.7, 16, 0, 'apsc'],
  ['Viltrox AF 56 mm f/1.4', 56, 56, 1.4, 1.4, 16, 0, 'apsc'],
  ['Viltrox AF 75 mm f/1.2 Pro', 75, 75, 1.2, 1.2, 16, 0, 'apsc'],
  // ---- Objectifs manuels APS-C ----
  ['7Artisans 6 mm f/2 Fisheye', 6, 6, 2, 2, 16, 0, 'apsc', 1],
  ['7Artisans 7,5 mm f/2.8 Fisheye II', 7.5, 7.5, 2.8, 2.8, 16, 0, 'apsc', 1],
  ['7Artisans 25 mm f/1.8', 25, 25, 1.8, 1.8, 16, 0, 'apsc', 1],
  ['7Artisans 35 mm f/1.2 II', 35, 35, 1.2, 1.2, 16, 0, 'apsc', 1],
  ['7Artisans 55 mm f/1.4 II', 55, 55, 1.4, 1.4, 16, 0, 'apsc', 1],
  ['TTArtisan 23 mm f/1.4', 23, 23, 1.4, 1.4, 16, 0, 'apsc', 1],
  ['TTArtisan 50 mm f/1.2', 50, 50, 1.2, 1.2, 16, 0, 'apsc', 1],
  ['Samyang 12 mm f/2 NCS CS', 12, 12, 2, 2, 22, 0, 'apsc', 1],
  // ---- Sony plein format (FE) ----
  ['Sony FE 28-60 mm f/4-5.6', 28, 60, 4, 5.6, 22, 0, 'ff'],
  ['Sony FE 28-70 mm f/3.5-5.6 OSS', 28, 70, 3.5, 5.6, 22, 1, 'ff'],
  ['Sony FE 16-35 mm f/4 PZ G', 16, 35, 4, 4, 22, 0, 'ff'],
  ['Sony FE 16-35 mm f/4 ZA OSS', 16, 35, 4, 4, 22, 1, 'ff'],
  ['Sony FE 24-70 mm f/4 ZA OSS', 24, 70, 4, 4, 22, 1, 'ff'],
  ['Sony FE 24-240 mm f/3.5-6.3 OSS', 24, 240, 3.5, 6.3, 22, 1, 'ff'],
  ['Sony FE 70-300 mm f/4.5-5.6 G OSS', 70, 300, 4.5, 5.6, 22, 1, 'ff'],
  ['Sony FE 28 mm f/2', 28, 28, 2, 2, 22, 0, 'ff'],
  ['Sony FE 35 mm f/2.8 ZA', 35, 35, 2.8, 2.8, 22, 0, 'ff'],
  ['Sony FE 55 mm f/1.8 ZA', 55, 55, 1.8, 1.8, 22, 0, 'ff'],
  ['Sony FE 50 mm f/2.8 Macro', 50, 50, 2.8, 2.8, 16, 0, 'ff'],
  ['Samyang AF 24 mm f/2.8 FE', 24, 24, 2.8, 2.8, 22, 0, 'ff'],
  ['Sony FE 20-70 mm f/4 G', 20, 70, 4, 4, 22, 0, 'ff'],
  ['Sony FE 24-70 mm f/2.8 GM II', 24, 70, 2.8, 2.8, 22, 0, 'ff'],
  ['Sony FE 24-105 mm f/4 G OSS', 24, 105, 4, 4, 22, 1, 'ff'],
  ['Sony FE 70-200 mm f/4 Macro G OSS II', 70, 200, 4, 4, 22, 1, 'ff'],
  ['Sony FE 70-200 mm f/2.8 GM OSS II', 70, 200, 2.8, 2.8, 22, 1, 'ff'],
  ['Sony FE 100-400 mm f/4.5-5.6 GM OSS', 100, 400, 4.5, 5.6, 32, 1, 'ff'],
  ['Sony FE 200-600 mm f/5.6-6.3 G OSS', 200, 600, 5.6, 6.3, 32, 1, 'ff'],
  ['Sony FE 20 mm f/1.8 G', 20, 20, 1.8, 1.8, 22, 0, 'ff'],
  ['Sony FE 24 mm f/2.8 G', 24, 24, 2.8, 2.8, 22, 0, 'ff'],
  ['Sony FE 35 mm f/1.8', 35, 35, 1.8, 1.8, 22, 0, 'ff'],
  ['Sony FE 40 mm f/2.5 G', 40, 40, 2.5, 2.5, 22, 0, 'ff'],
  ['Sony FE 50 mm f/1.8', 50, 50, 1.8, 1.8, 22, 0, 'ff'],
  ['Sony FE 50 mm f/1.4 GM', 50, 50, 1.4, 1.4, 16, 0, 'ff'],
  ['Sony FE 85 mm f/1.8', 85, 85, 1.8, 1.8, 22, 0, 'ff'],
  ['Sony FE 85 mm f/1.4 GM II', 85, 85, 1.4, 1.4, 16, 0, 'ff'],
  ['Sony FE 90 mm f/2.8 Macro G OSS', 90, 90, 2.8, 2.8, 22, 1, 'ff'],
  // ---- Sigma plein format (DG DN) ----
  ['Sigma 16-28 mm f/2.8 DG DN', 16, 28, 2.8, 2.8, 22, 0, 'ff'],
  ['Sigma 24-70 mm f/2.8 DG DN Art', 24, 70, 2.8, 2.8, 22, 0, 'ff'],
  ['Sigma 28-70 mm f/2.8 DG DN', 28, 70, 2.8, 2.8, 22, 0, 'ff'],
  ['Sigma 100-400 mm f/5-6.3 DG DN OS', 100, 400, 5, 6.3, 22, 1, 'ff'],
  ['Sigma 35 mm f/1.4 DG DN Art', 35, 35, 1.4, 1.4, 16, 0, 'ff'],
  ['Sigma 85 mm f/1.4 DG DN Art', 85, 85, 1.4, 1.4, 16, 0, 'ff'],
  // ---- Tamron plein format ----
  ['Tamron 17-28 mm f/2.8 Di III RXD', 17, 28, 2.8, 2.8, 22, 0, 'ff'],
  ['Tamron 28-75 mm f/2.8 Di III VXD G2', 28, 75, 2.8, 2.8, 22, 0, 'ff'],
  ['Tamron 28-200 mm f/2.8-5.6 Di III RXD', 28, 200, 2.8, 5.6, 32, 0, 'ff'],
  ['Tamron 70-180 mm f/2.8 Di III VXD', 70, 180, 2.8, 2.8, 22, 0, 'ff'],
  ['Tamron 70-300 mm f/4.5-6.3 Di III RXD', 70, 300, 4.5, 6.3, 32, 0, 'ff'],
  ['Tamron 50-400 mm f/4.5-6.3 Di III VC VXD', 50, 400, 4.5, 6.3, 32, 1, 'ff'],
  // ---- Samyang / Viltrox plein format ----
  ['Samyang AF 35 mm f/1.8 FE', 35, 35, 1.8, 1.8, 22, 0, 'ff'],
  ['Samyang AF 45 mm f/1.8 FE', 45, 45, 1.8, 1.8, 22, 0, 'ff'],
  ['Samyang AF 75 mm f/1.8 FE', 75, 75, 1.8, 1.8, 22, 0, 'ff'],
  ['Samyang AF 85 mm f/1.4 FE II', 85, 85, 1.4, 1.4, 16, 0, 'ff'],
  ['Viltrox AF 24 mm f/1.8 FE', 24, 24, 1.8, 1.8, 16, 0, 'ff'],
  ['Viltrox AF 35 mm f/1.8 FE', 35, 35, 1.8, 1.8, 16, 0, 'ff'],
  ['Viltrox AF 50 mm f/1.8 FE', 50, 50, 1.8, 1.8, 16, 0, 'ff'],
  ['Viltrox AF 85 mm f/1.8 FE II', 85, 85, 1.8, 1.8, 16, 0, 'ff']
].map(r => ({ name: r[0], fmin: r[1], fmax: r[2], nw: r[3], nt: r[4], nmin: r[5], oss: !!r[6], fmt: r[7], mf: !!r[8] }));

// Recherche tolérante : « 18-135 », « sigma 56 », « fisheye », « 85 1.4 »…
function searchLenses(q) {
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/,/g, '.').replace(/f\//g, '').replace(/\bmm\b/g, ' ');
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return LENS_DB.filter(l => {
    const n = norm(l.name) + ' ' + l.fmin + '-' + l.fmax + ' ' + (l.fmt === 'ff' ? 'plein format fe' : 'aps-c apsc') + (l.mf ? ' manuel' : '');
    return terms.every(t => n.includes(t));
  }).slice(0, 12);
}

/* Flashs : nombre guide officiel (m, ISO 100) mesuré à la position de zoom zRef (mm).
   zMin/zMax : plage de zoom de la tête (absente = tête fixe). sys : système sans fil.
   led : lampe pilote ; hss : synchro haute vitesse. */
const FLASHES = [
  { id: 'it32', name: 'Godox iT32 (+ X5S)', short: 'iT32', gn: 18, sys: 'godox', led: true, hss: true },
  { id: 'tt350s', name: 'Godox TT350S', short: 'TT350S', gn: 36, zRef: 105, zMin: 24, zMax: 105, sys: 'godox', hss: true },
  { id: 'v350s', name: 'Godox V350S', short: 'V350S', gn: 36, zRef: 105, zMin: 24, zMax: 105, sys: 'godox', hss: true },
  { id: 'tt685s', name: 'Godox TT685S II', short: 'TT685S', gn: 60, zRef: 200, zMin: 20, zMax: 200, sys: 'godox', hss: true },
  { id: 'v860iii', name: 'Godox V860III S', short: 'V860III', gn: 60, zRef: 200, zMin: 20, zMax: 200, sys: 'godox', led: true, hss: true },
  { id: 'tt600', name: 'Godox TT600 (manuel)', short: 'TT600', gn: 60, zRef: 200, zMin: 20, zMax: 200, sys: 'godox', hss: true },
  { id: 'v1', name: 'Godox V1 S (tête ronde)', short: 'V1', gn: 76, zRef: 105, zMin: 28, zMax: 105, sys: 'godox', led: true, hss: true },
  { id: 'v1pro', name: 'Godox V1 Pro S (tête ronde)', short: 'V1 Pro', gn: 76, zRef: 105, zMin: 28, zMax: 105, sys: 'godox', led: true, hss: true },
  { id: 'ad200', name: 'Godox AD200Pro (tête speedlite)', short: 'AD200Pro', gn: 52, sys: 'godox', led: true, hss: true },
  { id: 'ad200bb', name: 'Godox AD200Pro (tête bare bulb + réflecteur)', short: 'AD200Pro', gn: 60, sys: 'godox', led: true, hss: true },
  { id: 'luxjr', name: 'Godox Lux Junior (rétro, manuel)', short: 'Lux Junior', gn: 12, sys: 'other', hss: false },
  { id: 'f60rm2', name: 'Sony HVL-F60RM2', short: 'F60RM2', gn: 60, zRef: 200, zMin: 20, zMax: 200, sys: 'sony', hss: true },
  { id: 'f46rm', name: 'Sony HVL-F46RM / F46RMA', short: 'F46RM', gn: 46, zRef: 105, zMin: 24, zMax: 105, sys: 'sony', hss: true },
  { id: 'f45rm', name: 'Sony HVL-F45RM', short: 'F45RM', gn: 45, zRef: 105, zMin: 24, zMax: 105, sys: 'sony', hss: true },
  { id: 'f32m', name: 'Sony HVL-F32M', short: 'F32M', gn: 32, zRef: 105, zMin: 24, zMax: 105, sys: 'sony', hss: true },
  { id: 'f28rm', name: 'Sony HVL-F28RM', short: 'F28RM', gn: 28, zRef: 50, zMin: 24, zMax: 50, sys: 'sony', hss: true },
  { id: 'f20m', name: 'Sony HVL-F20M', short: 'F20M', gn: 20, zRef: 50, zMin: 27, zMax: 50, sys: 'sony', hss: false },
  { id: 'i40', name: 'Nissin i40', short: 'i40', gn: 40, zRef: 105, zMin: 24, zMax: 105, sys: 'nissin', led: true, hss: true },
  { id: 'i60a', name: 'Nissin i60A', short: 'i60A', gn: 60, zRef: 200, zMin: 24, zMax: 200, sys: 'nissin', led: true, hss: true },
  { id: 'di700a', name: 'Nissin Di700A', short: 'Di700A', gn: 54, zRef: 200, zMin: 24, zMax: 200, sys: 'nissin', hss: true },
  { id: 'builtin', name: 'Flash intégré (a6000, a6100, a6300, a6400)', short: 'flash intégré', gn: 6, sys: 'builtin', hss: false }
];

// Menu déroulant de la base d'objectifs, groupé par marque et format
function lensOptionsHTML(placeholder) {
  const groups = {};
  LENS_DB.forEach((l, i) => {
    const brand = l.name.split(' ')[0];
    const key = brand + (l.fmt === 'ff' ? ' · plein format' : ' · APS-C') + (l.mf ? ' (manuels)' : '');
    (groups[key] = groups[key] || []).push(`<option value="${i}">${l.name}</option>`);
  });
  const rank = k => (k.includes('plein format') ? 100 : 0) + (k.startsWith('Sony') ? 0 : 1) + (k.includes('manuels') ? 50 : 0);
  const keys = Object.keys(groups).sort((x, y) => rank(x) - rank(y) || x.localeCompare(y));
  return `<option value="">${placeholder}</option>` + keys.map(k => `<optgroup label="${k}">${groups[k].join('')}</optgroup>`).join('');
}
