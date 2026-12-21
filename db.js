"use strict";
/* Lumière : base de matériel intégrée (fonctionne hors ligne).
   Boîtiers : capteur, définition, ISO, vitesse max de l'obturateur mécanique, synchro flash,
   stabilisation du capteur (IL, 0 = aucune), fonction intervalle (true / false / null = inconnu),
   eOnly = obturateur électronique seulement. */
const BODIES = [
  { brand: 'Sony', mount: 'E', id: 'a6000', flashGN: 6, name: 'Sony a6000', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 160, ibis: 0, interval: false },
  { brand: 'Sony', mount: 'E', id: 'a6100', flashGN: 6, name: 'Sony a6100', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 160, ibis: 0, interval: true },
  { brand: 'Sony', mount: 'E', id: 'a6300', flashGN: 6, name: 'Sony a6300', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 160, ibis: 0, interval: false },
  { brand: 'Sony', mount: 'E', id: 'a6400', flashGN: 6, name: 'Sony a6400', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 160, ibis: 0, interval: true },
  { brand: 'Sony', mount: 'E', id: 'a6500', name: 'Sony a6500', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 160, ibis: 5, interval: false },
  { brand: 'Sony', mount: 'E', id: 'a6600', name: 'Sony a6600', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 160, ibis: 5, interval: true },
  { brand: 'Sony', mount: 'E', id: 'a6700', name: 'Sony a6700', sensor: 'apsc', sensorW: 23.3, px: 6192, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 160, ibis: 5, interval: true },
  { brand: 'Sony', mount: 'E', id: 'zve10', name: 'Sony ZV-E10', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 160, ibis: 0, interval: null },
  { brand: 'Sony', mount: 'E', id: 'zve10ii', name: 'Sony ZV-E10 II', sensor: 'apsc', sensorW: 23.3, px: 6192, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 30, ibis: 0, interval: null, eOnly: true },
  { brand: 'Sony', mount: 'E', id: 'a7', name: 'Sony a7', sensor: 'ff', sensorW: 35.8, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: false },
  { brand: 'Sony', mount: 'E', id: 'a7ii', name: 'Sony a7 II', sensor: 'ff', sensorW: 35.8, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 4.5, interval: false },
  { brand: 'Sony', mount: 'E', id: 'a7iii', name: 'Sony a7 III', sensor: 'ff', sensorW: 35.6, px: 6000, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 250, ibis: 5, interval: false },
  { brand: 'Sony', mount: 'E', id: 'a7iv', name: 'Sony a7 IV', sensor: 'ff', sensorW: 35.9, px: 7008, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 250, ibis: 5.5, interval: true },
  { brand: 'Sony', mount: 'E', id: 'a7c', name: 'Sony a7C', sensor: 'ff', sensorW: 35.6, px: 6000, isoMin: 100, isoMax: 51200, tFast: 1 / 4000, sync: 1 / 160, ibis: 5, interval: null },
  { brand: 'Sony', mount: 'E', id: 'a7cii', name: 'Sony a7C II', sensor: 'ff', sensorW: 35.9, px: 7008, isoMin: 100, isoMax: 51200, tFast: 1 / 4000, sync: 1 / 160, ibis: 7, interval: true },
  { brand: 'Sony', mount: 'E', id: 'a7riv', name: 'Sony a7R IV', sensor: 'ff', sensorW: 35.7, px: 9504, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 250, ibis: 5.5, interval: null },
  { brand: 'Sony', mount: 'E', id: 'a7rv', name: 'Sony a7R V', sensor: 'ff', sensorW: 35.7, px: 9504, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 250, ibis: 8, interval: true },
  { brand: 'Sony', mount: 'E', id: 'a7rii', name: 'Sony a7R II', sensor: 'ff', sensorW: 35.9, px: 7952, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 4.5, interval: false },
  { brand: 'Sony', mount: 'E', id: 'a7riii', name: 'Sony a7R III', sensor: 'ff', sensorW: 35.9, px: 7952, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 250, ibis: 5.5, interval: null },
  { brand: 'Sony', mount: 'E', id: 'a7sii', name: 'Sony a7S II', sensor: 'ff', sensorW: 35.6, px: 4240, isoMin: 100, isoMax: 102400, tFast: 1 / 8000, sync: 1 / 250, ibis: 4.5, interval: false },
  { brand: 'Sony', mount: 'E', id: 'a7siii', name: 'Sony a7S III', sensor: 'ff', sensorW: 35.6, px: 4240, isoMin: 80, isoMax: 102400, tFast: 1 / 8000, sync: 1 / 250, ibis: 5.5, interval: null },
  /* ---- Canon hybrides (monture RF ; APS-C = RF-S, recadrage ×1,6) ---- */
  { brand: 'Canon', mount: 'RF', id: 'eos-r100', name: 'Canon EOS R100', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: null },
  { brand: 'Canon', mount: 'RF', id: 'eos-r50', name: 'Canon EOS R50', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, flashGN: 7 },
  { brand: 'Canon', mount: 'RF', id: 'eos-r10', name: 'Canon EOS R10', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, flashGN: 6 },
  { brand: 'Canon', mount: 'RF', id: 'eos-r7', name: 'Canon EOS R7', sensor: 'apsc', sensorW: 22.3, px: 6960, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 250, ibis: 7, interval: true },
  { brand: 'Canon', mount: 'RF', id: 'eos-rp', name: 'Canon EOS RP', sensor: 'ff', sensorW: 35.9, px: 6240, isoMin: 100, isoMax: 40000, tFast: 1 / 4000, sync: 1 / 180, ibis: 0, interval: false },
  { brand: 'Canon', mount: 'RF', id: 'eos-r', name: 'Canon EOS R', sensor: 'ff', sensorW: 36, px: 6720, isoMin: 100, isoMax: 40000, tFast: 1 / 8000, sync: 1 / 200, ibis: 0, interval: false },
  { brand: 'Canon', mount: 'RF', id: 'eos-r8', name: 'Canon EOS R8', sensor: 'ff', sensorW: 35.9, px: 6000, isoMin: 100, isoMax: 102400, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true },
  { brand: 'Canon', mount: 'RF', id: 'eos-r6', name: 'Canon EOS R6', sensor: 'ff', sensorW: 35.9, px: 5472, isoMin: 100, isoMax: 102400, tFast: 1 / 8000, sync: 1 / 200, ibis: 8, interval: true },
  { brand: 'Canon', mount: 'RF', id: 'eos-r6ii', name: 'Canon EOS R6 Mark II', sensor: 'ff', sensorW: 35.9, px: 6000, isoMin: 100, isoMax: 102400, tFast: 1 / 8000, sync: 1 / 200, ibis: 8, interval: true },
  { brand: 'Canon', mount: 'RF', id: 'eos-r5', name: 'Canon EOS R5', sensor: 'ff', sensorW: 36, px: 8192, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 200, ibis: 8, interval: true },
  { brand: 'Canon', mount: 'RF', id: 'eos-r5ii', name: 'Canon EOS R5 Mark II', sensor: 'ff', sensorW: 36, px: 8192, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 200, ibis: 8.5, interval: true },
  { brand: 'Canon', mount: 'RF', id: 'eos-r3', name: 'Canon EOS R3', sensor: 'ff', sensorW: 36, px: 6000, isoMin: 100, isoMax: 102400, tFast: 1 / 8000, sync: 1 / 200, ibis: 8, interval: true },
  /* ---- Nikon hybrides (monture Z ; DX = APS-C, recadrage ×1,5) ---- */
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z30', name: 'Nikon Z 30', sensor: 'apsc', sensorW: 23.5, px: 5568, isoMin: 100, isoMax: 51200, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z50', name: 'Nikon Z 50', sensor: 'apsc', sensorW: 23.5, px: 5568, isoMin: 100, isoMax: 51200, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, flashGN: 7 },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z50ii', name: 'Nikon Z 50II', sensor: 'apsc', sensorW: 23.5, px: 5568, isoMin: 100, isoMax: 51200, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, flashGN: 7 },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-zfc', name: 'Nikon Z fc', sensor: 'apsc', sensorW: 23.5, px: 5568, isoMin: 100, isoMax: 51200, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z5', name: 'Nikon Z 5', sensor: 'ff', sensorW: 35.9, px: 6016, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 200, ibis: 5, interval: true },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z5ii', name: 'Nikon Z 5II', sensor: 'ff', sensorW: 35.9, px: 6048, isoMin: 100, isoMax: 64000, tFast: 1 / 8000, sync: 1 / 200, ibis: 7.5, interval: true },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z6', name: 'Nikon Z 6', sensor: 'ff', sensorW: 35.9, px: 6048, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 200, ibis: 5, interval: true },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z6ii', name: 'Nikon Z 6II', sensor: 'ff', sensorW: 35.9, px: 6048, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 200, ibis: 5, interval: true },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z6iii', name: 'Nikon Z 6III', sensor: 'ff', sensorW: 35.9, px: 6048, isoMin: 100, isoMax: 64000, tFast: 1 / 8000, sync: 1 / 200, ibis: 8, interval: true },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-zf', name: 'Nikon Z f', sensor: 'ff', sensorW: 35.9, px: 6048, isoMin: 100, isoMax: 64000, tFast: 1 / 8000, sync: 1 / 200, ibis: 8, interval: true },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z7', name: 'Nikon Z 7', sensor: 'ff', sensorW: 35.9, px: 8256, isoMin: 64, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 200, ibis: 5, interval: true },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z7ii', name: 'Nikon Z 7II', sensor: 'ff', sensorW: 35.9, px: 8256, isoMin: 64, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 200, ibis: 5, interval: true },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z8', name: 'Nikon Z 8', sensor: 'ff', sensorW: 35.9, px: 8256, isoMin: 64, isoMax: 25600, tFast: 1 / 32000, sync: 1 / 200, ibis: 6, interval: true, eOnly: true },
  { brand: 'Nikon', mount: 'Z', id: 'nikon-z9', name: 'Nikon Z 9', sensor: 'ff', sensorW: 35.9, px: 8256, isoMin: 64, isoMax: 25600, tFast: 1 / 32000, sync: 1 / 200, ibis: 6, interval: true, eOnly: true },
  /* ---- Fujifilm série X (monture X, APS-C ×1,5) ---- */
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xe4', name: 'Fujifilm X-E4', sensor: 'apsc', sensorW: 23.5, px: 6240, isoMin: 160, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 180, ibis: 0, interval: true },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xt30ii', name: 'Fujifilm X-T30 II', sensor: 'apsc', sensorW: 23.5, px: 6240, isoMin: 160, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 180, ibis: 0, interval: true, flashGN: 5 },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xt50', name: 'Fujifilm X-T50', sensor: 'apsc', sensorW: 23.5, px: 7728, isoMin: 125, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 180, ibis: 7, interval: true, flashGN: 5 },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xs10', name: 'Fujifilm X-S10', sensor: 'apsc', sensorW: 23.5, px: 6240, isoMin: 160, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 180, ibis: 6, interval: true, flashGN: 5 },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xs20', name: 'Fujifilm X-S20', sensor: 'apsc', sensorW: 23.5, px: 6240, isoMin: 160, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 180, ibis: 7, interval: true, flashGN: 5 },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xt3', name: 'Fujifilm X-T3', sensor: 'apsc', sensorW: 23.5, px: 6240, isoMin: 160, isoMax: 12800, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xt4', name: 'Fujifilm X-T4', sensor: 'apsc', sensorW: 23.5, px: 6240, isoMin: 160, isoMax: 12800, tFast: 1 / 8000, sync: 1 / 250, ibis: 6.5, interval: true },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xt5', name: 'Fujifilm X-T5', sensor: 'apsc', sensorW: 23.5, px: 7728, isoMin: 125, isoMax: 12800, tFast: 1 / 8000, sync: 1 / 250, ibis: 7, interval: true },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xpro3', name: 'Fujifilm X-Pro3', sensor: 'apsc', sensorW: 23.5, px: 6240, isoMin: 160, isoMax: 12800, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xh2', name: 'Fujifilm X-H2', sensor: 'apsc', sensorW: 23.5, px: 7728, isoMin: 125, isoMax: 12800, tFast: 1 / 8000, sync: 1 / 250, ibis: 7, interval: true },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xh2s', name: 'Fujifilm X-H2S', sensor: 'apsc', sensorW: 23.5, px: 6240, isoMin: 160, isoMax: 12800, tFast: 1 / 8000, sync: 1 / 250, ibis: 7, interval: true },
  /* ---- Reflex Canon (monture EF ; APS-C = EF-S, recadrage ×1,6) ---- */
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-4000d', name: 'Canon EOS 4000D', sensor: 'apsc', sensorW: 22.3, px: 5184, isoMin: 100, isoMax: 6400, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: false, flashGN: 9.2 },
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-2000d', name: 'Canon EOS 2000D', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 6400, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: false, flashGN: 9.2 },
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-250d', name: 'Canon EOS 250D', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: false, flashGN: 9.8 },
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-800d', name: 'Canon EOS 800D', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: false, flashGN: 12 },
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-850d', name: 'Canon EOS 850D', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: null, flashGN: 12 },
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-80d', name: 'Canon EOS 80D', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 16000, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true, flashGN: 12 },
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-90d', name: 'Canon EOS 90D', sensor: 'apsc', sensorW: 22.3, px: 6960, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true, flashGN: 11 },
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-7dii', name: 'Canon EOS 7D Mark II', sensor: 'apsc', sensorW: 22.4, px: 5472, isoMin: 100, isoMax: 16000, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true },
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-6d', name: 'Canon EOS 6D', sensor: 'ff', sensorW: 35.8, px: 5472, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 180, ibis: 0, interval: null },
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-6dii', name: 'Canon EOS 6D Mark II', sensor: 'ff', sensorW: 35.9, px: 6240, isoMin: 100, isoMax: 40000, tFast: 1 / 4000, sync: 1 / 180, ibis: 0, interval: true },
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-5diii', name: 'Canon EOS 5D Mark III', sensor: 'ff', sensorW: 36, px: 5760, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 200, ibis: 0, interval: null },
  { brand: 'Canon', mount: 'EF', dslr: true, id: 'eos-5div', name: 'Canon EOS 5D Mark IV', sensor: 'ff', sensorW: 36, px: 6720, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 200, ibis: 0, interval: true },
  /* ---- Reflex Nikon (monture F ; DX = APS-C ×1,5, FX = plein format) ---- */
  { brand: 'Nikon', mount: 'F', dslr: true, id: 'nikon-d3500', name: 'Nikon D3500', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: false, flashGN: 7 },
  { brand: 'Nikon', mount: 'F', dslr: true, id: 'nikon-d5600', name: 'Nikon D5600', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, flashGN: 12 },
  { brand: 'Nikon', mount: 'F', dslr: true, id: 'nikon-d7200', name: 'Nikon D7200', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true, flashGN: 12 },
  { brand: 'Nikon', mount: 'F', dslr: true, id: 'nikon-d7500', name: 'Nikon D7500', sensor: 'apsc', sensorW: 23.5, px: 5568, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true, flashGN: 12 },
  { brand: 'Nikon', mount: 'F', dslr: true, id: 'nikon-d500', name: 'Nikon D500', sensor: 'apsc', sensorW: 23.5, px: 5568, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true },
  { brand: 'Nikon', mount: 'F', dslr: true, id: 'nikon-d610', name: 'Nikon D610', sensor: 'ff', sensorW: 35.9, px: 6016, isoMin: 100, isoMax: 6400, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, flashGN: 12 },
  { brand: 'Nikon', mount: 'F', dslr: true, id: 'nikon-d750', name: 'Nikon D750', sensor: 'ff', sensorW: 35.9, px: 6016, isoMin: 100, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, flashGN: 12 },
  { brand: 'Nikon', mount: 'F', dslr: true, id: 'nikon-d780', name: 'Nikon D780', sensor: 'ff', sensorW: 35.9, px: 6048, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 200, ibis: 0, interval: true },
  { brand: 'Nikon', mount: 'F', dslr: true, id: 'nikon-d810', name: 'Nikon D810', sensor: 'ff', sensorW: 35.9, px: 7360, isoMin: 64, isoMax: 12800, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true, flashGN: 12 },
  { brand: 'Nikon', mount: 'F', dslr: true, id: 'nikon-d850', name: 'Nikon D850', sensor: 'ff', sensorW: 35.9, px: 8256, isoMin: 64, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true },
  /* ---- Panasonic Lumix G (Micro 4/3, recadrage ×2, format 4:3) ---- */
  { brand: 'Panasonic', mount: 'MFT', id: 'pana-g100', name: 'Panasonic Lumix G100', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 16000, sync: 1 / 50, ibis: 0, interval: true, eOnly: true, flashGN: 3.6 },
  { brand: 'Panasonic', mount: 'MFT', id: 'pana-g80', name: 'Panasonic Lumix G80 / G85', sensor: 'mft', sensorW: 17.3, px: 4592, isoMin: 200, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 160, ibis: 5, interval: true, flashGN: 6.4 },
  { brand: 'Panasonic', mount: 'MFT', id: 'pana-g90', name: 'Panasonic Lumix G90 / G95', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 5, interval: true },
  { brand: 'Panasonic', mount: 'MFT', id: 'pana-gx9', name: 'Panasonic Lumix GX9', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 4, interval: true },
  { brand: 'Panasonic', mount: 'MFT', id: 'pana-g9', name: 'Panasonic Lumix G9', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 6.5, interval: true },
  { brand: 'Panasonic', mount: 'MFT', id: 'pana-g9ii', name: 'Panasonic Lumix G9 II', sensor: 'mft', sensorW: 17.3, px: 5776, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 8, interval: true },
  { brand: 'Panasonic', mount: 'MFT', id: 'pana-gh5ii', name: 'Panasonic Lumix GH5 II', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 6.5, interval: true },
  { brand: 'Panasonic', mount: 'MFT', id: 'pana-gh6', name: 'Panasonic Lumix GH6', sensor: 'mft', sensorW: 17.3, px: 5776, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 7.5, interval: true },
  { brand: 'Panasonic', mount: 'MFT', id: 'pana-gh7', name: 'Panasonic Lumix GH7', sensor: 'mft', sensorW: 17.3, px: 5776, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 7.5, interval: true },
  /* ---- OM System / Olympus (Micro 4/3) ---- */
  { brand: 'OM System', mount: 'MFT', id: 'om-em10iv', name: 'Olympus OM-D E-M10 Mark IV', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 250, ibis: 4.5, interval: true, flashGN: 5.1 },
  { brand: 'OM System', mount: 'MFT', id: 'om-em5iii', name: 'Olympus OM-D E-M5 Mark III', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 5.5, interval: true },
  { brand: 'OM System', mount: 'MFT', id: 'om-em1iii', name: 'Olympus OM-D E-M1 Mark III', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 7, interval: true },
  { brand: 'OM System', mount: 'MFT', id: 'om-om5', name: 'OM System OM-5', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 6.5, interval: true },
  { brand: 'OM System', mount: 'MFT', id: 'om-om3', name: 'OM System OM-3', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 6, interval: true },
  { brand: 'OM System', mount: 'MFT', id: 'om-om1', name: 'OM System OM-1', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 7, interval: true },
  { brand: 'OM System', mount: 'MFT', id: 'om-om1ii', name: 'OM System OM-1 Mark II', sensor: 'mft', sensorW: 17.3, px: 5184, isoMin: 200, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 250, ibis: 8.5, interval: true },
  /* ---- Monture L : Panasonic Lumix S, Sigma, Leica (plein format sauf Leica CL) ---- */
  { brand: 'Panasonic', mount: 'L', id: 'pana-s5', name: 'Panasonic Lumix S5', sensor: 'ff', sensorW: 35.6, px: 6000, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 250, ibis: 5, interval: true },
  { brand: 'Panasonic', mount: 'L', id: 'pana-s5ii', name: 'Panasonic Lumix S5 II / S5 IIX', sensor: 'ff', sensorW: 35.6, px: 6000, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 250, ibis: 5, interval: true },
  { brand: 'Panasonic', mount: 'L', id: 'pana-s1', name: 'Panasonic Lumix S1', sensor: 'ff', sensorW: 35.6, px: 6000, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 320, ibis: 5.5, interval: true },
  { brand: 'Panasonic', mount: 'L', id: 'pana-s1r', name: 'Panasonic Lumix S1R', sensor: 'ff', sensorW: 36, px: 8368, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 320, ibis: 5.5, interval: true },
  { brand: 'Sigma', mount: 'L', id: 'sigma-fp', name: 'Sigma fp', sensor: 'ff', sensorW: 35.9, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 30, ibis: 0, interval: true, eOnly: true },
  { brand: 'Sigma', mount: 'L', id: 'sigma-fpl', name: 'Sigma fp L', sensor: 'ff', sensorW: 35.9, px: 9520, isoMin: 100, isoMax: 25600, tFast: 1 / 8000, sync: 1 / 15, ibis: 0, interval: true, eOnly: true },
  { brand: 'Leica', mount: 'L', id: 'leica-cl', name: 'Leica CL', sensor: 'apsc', sensorW: 23.6, px: 6000, isoMin: 100, isoMax: 50000, tFast: 1 / 8000, sync: 1 / 180, ibis: 0, interval: null },
  { brand: 'Leica', mount: 'L', id: 'leica-sl2s', name: 'Leica SL2-S', sensor: 'ff', sensorW: 36, px: 6000, isoMin: 100, isoMax: 100000, tFast: 1 / 8000, sync: 1 / 250, ibis: 5, interval: true },
  { brand: 'Leica', mount: 'L', id: 'leica-sl2', name: 'Leica SL2', sensor: 'ff', sensorW: 36, px: 8368, isoMin: 50, isoMax: 50000, tFast: 1 / 8000, sync: 1 / 250, ibis: 5.5, interval: true },
  { brand: 'Leica', mount: 'L', id: 'leica-sl3', name: 'Leica SL3', sensor: 'ff', sensorW: 36, px: 9520, isoMin: 50, isoMax: 100000, tFast: 1 / 8000, sync: 1 / 250, ibis: 5, interval: true },
  /* ---- Compacts experts (objectif intégré, obturateur central = synchro flash à toutes les vitesses) ---- */
  { brand: 'Fujifilm', mount: 'fixed', id: 'fuji-x100v', name: 'Fujifilm X100V', sensor: 'apsc', sensorW: 23.5, px: 6240, isoMin: 160, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 4000, ibis: 0, interval: true, flashGN: 4.4, nd: 4, lens: ['Fujinon 23 mm f/2 (intégré)', 23, 23, 2, 2, 16, 0, 'apsc'] },
  { brand: 'Fujifilm', mount: 'fixed', id: 'fuji-x100vi', name: 'Fujifilm X100VI', sensor: 'apsc', sensorW: 23.5, px: 7728, isoMin: 125, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 4000, ibis: 6, interval: true, flashGN: 4.4, nd: 4, lens: ['Fujinon 23 mm f/2 (intégré)', 23, 23, 2, 2, 16, 0, 'apsc'] },
  { brand: 'Ricoh', mount: 'fixed', id: 'ricoh-gr3', name: 'Ricoh GR III', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 102400, tFast: 1 / 4000, sync: 1 / 4000, ibis: 4, interval: true, nd: 2, lens: ['GR 18,3 mm f/2.8 (intégré, ≈ 28 mm)', 18.3, 18.3, 2.8, 2.8, 16, 0, 'apsc'] },
  { brand: 'Ricoh', mount: 'fixed', id: 'ricoh-gr3x', name: 'Ricoh GR IIIx', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 102400, tFast: 1 / 4000, sync: 1 / 4000, ibis: 4, interval: true, nd: 2, lens: ['GR 26,1 mm f/2.8 (intégré, ≈ 40 mm)', 26.1, 26.1, 2.8, 2.8, 16, 0, 'apsc'] },
  { brand: 'Leica', mount: 'fixed', id: 'leica-q3', name: 'Leica Q3', sensor: 'ff', sensorW: 36, px: 9520, isoMin: 50, isoMax: 100000, tFast: 1 / 2000, sync: 1 / 2000, ibis: 0, interval: true, lens: ['Summilux 28 mm f/1.7 ASPH (intégré, stabilisé)', 28, 28, 1.7, 1.7, 16, 1, 'ff'] },
  { brand: 'Canon', mount: 'fixed', id: 'canon-g7xiii', name: 'Canon PowerShot G7 X Mark III', sensor: 'one', sensorW: 13.2, px: 5472, isoMin: 125, isoMax: 12800, tFast: 1 / 2000, sync: 1 / 2000, ibis: 0, interval: null, noShoe: true, lens: ['Zoom 8,8-36,8 mm f/1.8-2.8 IS (intégré, ≈ 24-100 mm)', 8.8, 36.8, 1.8, 2.8, 11, 1, 'one'] },
  { brand: 'Sony', mount: 'fixed', id: 'rx100vii', name: 'Sony RX100 VII', sensor: 'one', sensorW: 13.2, px: 5472, isoMin: 100, isoMax: 12800, tFast: 1 / 2000, sync: 1 / 2000, ibis: 0, interval: null, noShoe: true, lens: ['Zeiss 9-72 mm f/2.8-4.5 (intégré, stabilisé, ≈ 24-200 mm)', 9, 72, 2.8, 4.5, 11, 1, 'one'] },
  /* ---- Nouveautés et compléments (fiches vérifiées) ---- */
  { brand: 'Sony', mount: 'E', id: 'a7v', name: 'Sony a7 V', sensor: 'ff', sensorW: 35.9, px: 7008, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 250, ibis: 7.5, interval: true },
  { brand: 'Sony', mount: 'E', id: 'a7cr', name: 'Sony a7CR', sensor: 'ff', sensorW: 35.7, px: 9504, isoMin: 100, isoMax: 32000, tFast: 1 / 4000, sync: 1 / 160, ibis: 7, interval: true },
  { brand: 'Sony', mount: 'E', id: 'a9ii', name: 'Sony a9 II', sensor: 'ff', sensorW: 35.6, px: 6000, isoMin: 100, isoMax: 51200, tFast: 1 / 8000, sync: 1 / 250, ibis: 5.5, interval: true },
  { brand: 'Sony', mount: 'E', id: 'a9iii', name: 'Sony a9 III (obturateur global)', sensor: 'ff', sensorW: 35.6, px: 6000, isoMin: 250, isoMax: 25600, tFast: 1 / 80000, sync: 1 / 80000, ibis: 8, interval: true, eOnly: true },
  { brand: 'Sony', mount: 'E', id: 'a1', name: 'Sony a1', sensor: 'ff', sensorW: 35.9, px: 8640, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 400, ibis: 5.5, interval: true },
  { brand: 'Sony', mount: 'E', id: 'a1ii', name: 'Sony a1 II', sensor: 'ff', sensorW: 35.9, px: 8640, isoMin: 100, isoMax: 32000, tFast: 1 / 8000, sync: 1 / 400, ibis: 8.5, interval: true },
  { brand: 'Canon', mount: 'RF', id: 'eos-r6iii', name: 'Canon EOS R6 Mark III', sensor: 'ff', sensorW: 35.9, px: 6960, isoMin: 100, isoMax: 64000, tFast: 1 / 8000, sync: 1 / 250, ibis: 8.5, interval: true },
  { brand: 'Canon', mount: 'RF', id: 'eos-r8ii', name: 'Canon EOS R8 Mark II', sensor: 'ff', sensorW: 35.9, px: 6000, isoMin: 100, isoMax: 102400, tFast: 1 / 4000, sync: 1 / 200, ibis: 7.5, interval: true },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xt30iii', name: 'Fujifilm X-T30 III', sensor: 'apsc', sensorW: 23.5, px: 6240, isoMin: 160, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 180, ibis: 0, interval: true, flashGN: 5 },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xe5', name: 'Fujifilm X-E5', sensor: 'apsc', sensorW: 23.5, px: 7728, isoMin: 125, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 180, ibis: 7, interval: true },
  { brand: 'Fujifilm', mount: 'X', id: 'fuji-xm5', name: 'Fujifilm X-M5', sensor: 'apsc', sensorW: 23.5, px: 6240, isoMin: 160, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 180, ibis: 0, interval: true },
  /* ---- Canon EOS M (monture EF-M, APS-C ×1,6) ---- */
  { brand: 'Canon', mount: 'EFM', id: 'eos-m200', name: 'Canon EOS M200', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: false, flashGN: 5 },
  { brand: 'Canon', mount: 'EFM', id: 'eos-m50', name: 'Canon EOS M50 / M50 Mark II', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, flashGN: 5 },
  { brand: 'Canon', mount: 'EFM', id: 'eos-m6ii', name: 'Canon EOS M6 Mark II', sensor: 'apsc', sensorW: 22.3, px: 6960, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, flashGN: 5 },
  /* ---- Anciens reflex Canon et Nikon ---- */
  { brand: 'Canon', mount: 'EF', id: 'eos-200d', name: 'Canon EOS 200D', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: false, dslr: true, flashGN: 9.8 },
  { brand: 'Canon', mount: 'EF', id: 'eos-77d', name: 'Canon EOS 77D', sensor: 'apsc', sensorW: 22.3, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, dslr: true, flashGN: 12 },
  { brand: 'Canon', mount: 'EF', id: 'eos-5dsr', name: 'Canon EOS 5DS / 5DS R', sensor: 'ff', sensorW: 36, px: 8688, isoMin: 100, isoMax: 6400, tFast: 1 / 8000, sync: 1 / 200, ibis: 0, interval: true, dslr: true },
  { brand: 'Nikon', mount: 'F', id: 'nikon-d3400', name: 'Nikon D3400', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: false, dslr: true, flashGN: 7 },
  { brand: 'Nikon', mount: 'F', id: 'nikon-d5300', name: 'Nikon D5300', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, dslr: true, flashGN: 12 },
  { brand: 'Nikon', mount: 'F', id: 'nikon-d5500', name: 'Nikon D5500', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 25600, tFast: 1 / 4000, sync: 1 / 200, ibis: 0, interval: true, dslr: true, flashGN: 12 },
  { brand: 'Nikon', mount: 'F', id: 'nikon-d7100', name: 'Nikon D7100', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 6400, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true, dslr: true, flashGN: 12 },
  { brand: 'Nikon', mount: 'F', id: 'nikon-d800', name: 'Nikon D800 / D800E', sensor: 'ff', sensorW: 35.9, px: 7360, isoMin: 100, isoMax: 6400, tFast: 1 / 8000, sync: 1 / 250, ibis: 0, interval: true, dslr: true, flashGN: 12 },
  /* ---- Pentax (reflex, monture K ; stabilisation SR dans le boîtier) ---- */
  { brand: 'Pentax', mount: 'K', id: 'pentax-kf', name: 'Pentax KF / K-70', sensor: 'apsc', sensorW: 23.5, px: 6000, isoMin: 100, isoMax: 102400, tFast: 1 / 6000, sync: 1 / 180, ibis: 4.5, interval: true, dslr: true, flashGN: 12 },
  { brand: 'Pentax', mount: 'K', id: 'pentax-k3iii', name: 'Pentax K-3 Mark III', sensor: 'apsc', sensorW: 23.3, px: 6192, isoMin: 100, isoMax: 1600000, tFast: 1 / 8000, sync: 1 / 200, ibis: 5.5, interval: true, dslr: true },
  { brand: 'Pentax', mount: 'K', id: 'pentax-k1ii', name: 'Pentax K-1 Mark II', sensor: 'ff', sensorW: 35.9, px: 7360, isoMin: 100, isoMax: 819200, tFast: 1 / 8000, sync: 1 / 200, ibis: 5, interval: true, dslr: true },
  /* ---- Moyen format (capteur 44 × 33 mm, recadrage ×0,79) ---- */
  { brand: 'Fujifilm', mount: 'G', id: 'fuji-gfx50sii', name: 'Fujifilm GFX50S II', sensor: 'mf', sensorW: 43.8, px: 8256, isoMin: 100, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 125, ibis: 6.5, interval: true },
  { brand: 'Fujifilm', mount: 'G', id: 'fuji-gfx100sii', name: 'Fujifilm GFX100S II', sensor: 'mf', sensorW: 43.8, px: 11648, isoMin: 80, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 125, ibis: 8, interval: true },
  { brand: 'Fujifilm', mount: 'G', id: 'fuji-gfx100ii', name: 'Fujifilm GFX100 II', sensor: 'mf', sensorW: 43.8, px: 11648, isoMin: 80, isoMax: 12800, tFast: 1 / 4000, sync: 1 / 125, ibis: 8, interval: true },
  { brand: 'Hasselblad', mount: 'XCD', id: 'hassel-x1dii', name: 'Hasselblad X1D II 50C (obturateur central)', sensor: 'mf', sensorW: 43.8, px: 8272, isoMin: 100, isoMax: 25600, tFast: 1 / 2000, sync: 1 / 2000, ibis: 0, interval: true },
  { brand: 'Hasselblad', mount: 'XCD', id: 'hassel-x2d', name: 'Hasselblad X2D 100C (obturateur central)', sensor: 'mf', sensorW: 43.8, px: 11656, isoMin: 64, isoMax: 25600, tFast: 1 / 2000, sync: 1 / 2000, ibis: 7, interval: true }
];

// Complète un boîtier (de la base ou personnalisé) avec les valeurs dérivées utilisées par les calculs
/* Génération de menus, rafale max (i/s), type d'Eye AF ('btn' = à attribuer à une touche, 'rt' = temps réel en AF-C).
   Intervalle corrigé : a7 III et a7R III l'ont reçu avec le micrologiciel 3.0 ; a7C, a7R IV et ZV-E10 II l'ont (guides d'aide Sony). */
const BODY_EXTRA = {
  a6000: ['old', 11, 'btn'], a6100: ['old', 11, 'rt'], a6300: ['old', 11, 'btn'], a6400: ['old', 11, 'rt'], a6500: ['old', 11, 'btn'],
  a6600: ['old', 11, 'rt'], a6700: ['new', 11, 'rt'], zve10: ['old', 11, 'rt'], zve10ii: ['new', 11, 'rt'],
  a7: ['old', 5, 'btn'], a7ii: ['old', 5, 'btn'], a7iii: ['old', 10, 'rt', 'fw3'], a7iv: ['new', 10, 'rt'], a7c: ['old', 10, 'rt'], a7cii: ['new', 10, 'rt'],
  a7riv: ['old', 10, 'rt'], a7rv: ['new', 10, 'rt'], a7rii: ['old', 5, 'btn'], a7riii: ['old', 10, 'rt', 'fw3'], a7sii: ['old', 5, 'btn'], a7siii: ['new', 10, 'rt'],
  'eos-r100': ['canon', 6.5, 'rt'], 'eos-r50': ['canon', 15, 'rt'], 'eos-r10': ['canon', 15, 'rt'], 'eos-r7': ['canon', 15, 'rt'], 'eos-rp': ['canon', 5, 'rt'], 'eos-r': ['canon', 8, 'rt'],
  'eos-r8': ['canon', 6, 'rt'], 'eos-r6': ['canon', 12, 'rt'], 'eos-r6ii': ['canon', 12, 'rt'], 'eos-r5': ['canon', 12, 'rt'], 'eos-r5ii': ['canon', 12, 'rt'], 'eos-r3': ['canon', 12, 'rt'],
  'nikon-z30': ['nikon', 11, 'rt'], 'nikon-z50': ['nikon', 11, 'rt'], 'nikon-z50ii': ['nikon', 11, 'rt'], 'nikon-zfc': ['nikon', 11, 'rt'], 'nikon-z5': ['nikon', 4.5, 'rt'], 'nikon-z5ii': ['nikon', 14, 'rt'],
  'nikon-z6': ['nikon', 12, 'rt'], 'nikon-z6ii': ['nikon', 14, 'rt'], 'nikon-z6iii': ['nikon', 14, 'rt'], 'nikon-zf': ['nikon', 14, 'rt'], 'nikon-z7': ['nikon', 9, 'rt'], 'nikon-z7ii': ['nikon', 10, 'rt'],
  'nikon-z8': ['nikon', 20, 'rt'], 'nikon-z9': ['nikon', 20, 'rt'],
  'fuji-xe4': ['fuji', 8, 'rt'], 'fuji-xt30ii': ['fuji', 8, 'rt'], 'fuji-xt50': ['fuji', 8, 'rt'], 'fuji-xs10': ['fuji', 8, 'rt'], 'fuji-xs20': ['fuji', 8, 'rt'],
  'fuji-xt3': ['fuji', 11, 'rt'], 'fuji-xt4': ['fuji', 15, 'rt'], 'fuji-xt5': ['fuji', 15, 'rt'], 'fuji-xpro3': ['fuji', 11, 'rt'], 'fuji-xh2': ['fuji', 15, 'rt'], 'fuji-xh2s': ['fuji', 15, 'rt'],
  'eos-4000d': ['canondslr', 3, 'ovf'], 'eos-2000d': ['canondslr', 3, 'ovf'], 'eos-250d': ['canondslr', 5, 'ovf'], 'eos-800d': ['canondslr', 6, 'ovf'], 'eos-850d': ['canondslr', 7, 'ovf'],
  'eos-80d': ['canondslr', 7, 'ovf'], 'eos-90d': ['canondslr', 10, 'ovf'], 'eos-7dii': ['canondslr', 10, 'ovf'], 'eos-6d': ['canondslr', 4.5, 'ovf'], 'eos-6dii': ['canondslr', 6.5, 'ovf'],
  'eos-5diii': ['canondslr', 6, 'ovf'], 'eos-5div': ['canondslr', 7, 'ovf'],
  'nikon-d3500': ['nikondslr', 5, 'ovf'], 'nikon-d5600': ['nikondslr', 5, 'ovf'], 'nikon-d7200': ['nikondslr', 6, 'ovf'], 'nikon-d7500': ['nikondslr', 8, 'ovf'], 'nikon-d500': ['nikondslr', 10, 'ovf'],
  'nikon-d610': ['nikondslr', 6, 'ovf'], 'nikon-d750': ['nikondslr', 6.5, 'ovf'], 'nikon-d780': ['nikondslr', 7, 'ovf'], 'nikon-d810': ['nikondslr', 5, 'ovf'], 'nikon-d850': ['nikondslr', 7, 'ovf'],
  'pana-g100': ['pana', 6, 'rt'], 'pana-g80': ['pana', 9, 'rt'], 'pana-g90': ['pana', 9, 'rt'], 'pana-gx9': ['pana', 9, 'rt'], 'pana-g9': ['pana', 12, 'rt'], 'pana-g9ii': ['pana', 14, 'rt'],
  'pana-gh5ii': ['pana', 12, 'rt'], 'pana-gh6': ['pana', 14, 'rt'], 'pana-gh7': ['pana', 14, 'rt'],
  'om-em10iv': ['om', 8.7, 'rt'], 'om-em5iii': ['om', 10, 'rt'], 'om-em1iii': ['om', 15, 'rt'], 'om-om5': ['om', 10, 'rt'], 'om-om3': ['om', 16, 'rt'], 'om-om1': ['om', 10, 'rt'], 'om-om1ii': ['om', 10, 'rt'],
  'pana-s5': ['pana', 7, 'rt'], 'pana-s5ii': ['pana', 9, 'rt'], 'pana-s1': ['pana', 9, 'rt'], 'pana-s1r': ['pana', 9, 'rt'],
  'sigma-fp': ['generic', 12, 'rt'], 'sigma-fpl': ['generic', 10, 'rt'], 'leica-cl': ['generic', 10, 'rt'], 'leica-sl2s': ['generic', 9, 'rt'], 'leica-sl2': ['generic', 10, 'rt'], 'leica-sl3': ['generic', 15, 'rt'],
  'fuji-x100v': ['fuji', 11, 'rt'], 'fuji-x100vi': ['fuji', 11, 'rt'], 'ricoh-gr3': ['generic', 4, 'rt'], 'ricoh-gr3x': ['generic', 4, 'rt'], 'leica-q3': ['generic', 15, 'rt'],
  'canon-g7xiii': ['generic', 20, 'rt'], 'rx100vii': ['old', 20, 'rt'],
  'a7v': ['new', 10, 'rt'], 'a7cr': ['new', 8, 'rt'], 'a9ii': ['old', 10, 'rt'], 'a9iii': ['new', 120, 'rt'], 'a1': ['new', 10, 'rt'], 'a1ii': ['new', 10, 'rt'],
  'eos-r6iii': ['canon', 12, 'rt'], 'eos-r8ii': ['canon', 6, 'rt'], 'fuji-xt30iii': ['fuji', 8, 'rt'], 'fuji-xe5': ['fuji', 8, 'rt'], 'fuji-xm5': ['fuji', 8, 'rt'],
  'eos-m200': ['canon', 6.1, 'rt'], 'eos-m50': ['canon', 10, 'rt'], 'eos-m6ii': ['canon', 14, 'rt'],
  'eos-200d': ['canondslr', 5, 'ovf'], 'eos-77d': ['canondslr', 6, 'ovf'], 'eos-5dsr': ['canondslr', 5, 'ovf'],
  'nikon-d3400': ['nikondslr', 5, 'ovf'], 'nikon-d5300': ['nikondslr', 5, 'ovf'], 'nikon-d5500': ['nikondslr', 5, 'ovf'], 'nikon-d7100': ['nikondslr', 6, 'ovf'], 'nikon-d800': ['nikondslr', 4, 'ovf'],
  'pentax-kf': ['generic', 6, 'ovf'], 'pentax-k3iii': ['generic', 12, 'ovf'], 'pentax-k1ii': ['generic', 4.4, 'ovf'],
  'fuji-gfx50sii': ['fuji', 3, 'rt'], 'fuji-gfx100sii': ['fuji', 7, 'rt'], 'fuji-gfx100ii': ['fuji', 8, 'rt'], 'hassel-x1dii': ['generic', 2.7, 'rt'], 'hassel-x2d': ['generic', 3.3, 'rt'],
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
    loupe: '« Loupe mise au point » ou « Assist. MF » ; assigne-la à une touche personnalisée',
    track: '« Mode mise au point » AF-C + « Zone mise au point » → Suivi',
    meter: 'Touche Fn → « Mode de mesure »',
    brkt: 'Mode d\'entraînement → « Bracket continu », 3 vues, 1,0 IL',
    timer: 'Mode d\'entraînement → Retardateur 2 s',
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
    loupe: '« Loupe mise au point » ou « Assist. MF » ; assigne-la à une touche personnalisée',
    track: '« Mode mise au point » AF-C + « Zone mise au point » → Suivi',
    meter: 'Touche Fn → « Mode de mesure »',
    brkt: 'Mode d\'entraînement → « Bracket continu », 3 vues, 1,0 IL',
    timer: 'Mode d\'entraînement → Retardateur 2 s',
  },
  /* Canon hybrides (EOS R) : onglets rouge (Prise de vue), violet (AF), orange (Fonctions perso.). Noms d'après les modes d'emploi Canon. */
  canon: {
    lv: 'MENU → Prise de vue (rouge) → « Simulation expo. » : Désactivée (l\'écran reste lisible la nuit)',
    zebra: 'MENU → Prise de vue → « Réglages zébra » (selon le modèle ; sinon surveille l\'histogramme et l\'alerte hautes lumières)',
    peak: 'MENU → AF (violet) → « Réglages MF peaking » : Activé, niveau et couleur',
    eyeRt: 'MENU → AF (violet) → « Sujet à détecter » : Personnes, Animaux ou Auto, et « Détection œil » : Auto/Activée',
    eyeBtn: 'MENU → AF (violet) → « Détection œil » : Activée',
    nolens: 'MENU → Fonctions perso. (orange) → « Déclencher sans objectif » : Activé',
    interval: 'MENU → Prise de vue (rouge) → « Minuterie intervallomètre »',
    nr: 'MENU → Prise de vue → « Réduct. bruit expo. longue »',
    ss: 'MENU → Prise de vue → « Mode IS » (stabilisation ; à couper sur trépied) — ou interrupteur IS de l\'objectif',
    raw: 'MENU → Prise de vue → « Qualité image » : RAW + JPEG',
    my: 'MENU → onglet ★ Mon menu → « Ajouter onglet Mon menu », puis « Sélectionner les éléments »',
    rear: 'MENU → Prise de vue → « Contrôle du flash Speedlite externe » → Réglages fonctions flash → Synchro : 2e rideau',
    silent: 'MENU → Prise de vue → « Mode obturateur » : Électronique',
    loupe: 'Touche loupe (🔍) en MF, ou « Grossissement » dans le menu rapide Q',
    track: '« Opération AF » : AF Servo + « Zone AF » : AF zone entière, « Suivi du sujet » activé',
    meter: 'Menu rapide Q → « Mode mesure » (évaluative, partielle, spot, moyenne à prépondérance centrale)',
    burst: 'Touche ou menu rapide Q → « Mode d\'acquisition » : Rafale haute vitesse (+)',
    brkt: 'MENU → Prise de vue → « Corr. expo/AEB » : 3 vues, ±1 IL',
    timer: 'Mode d\'acquisition → Retardateur 2 s',
  },
  /* Nikon hybrides (Z) : menu Prise de vue photo, menu Réglages personnalisés (crayon), menu Configuration. */
  nikon: {
    lv: 'MENU → Réglages perso. (crayon) → d « Appliquer réglages à la visée écran » : Désactivé',
    zebra: 'MENU → Réglages perso. → « Affichage des hautes lumières » (selon le modèle ; sinon surveille l\'histogramme)',
    peak: 'MENU → Réglages perso. → « Mise en relief de la MAP » (niveau et couleur)',
    eyeRt: 'MENU → Prise de vue photo → « Détection du sujet en AF » : Auto ou Personnes, avec le mode de zone AF « Zone automatique » ou « AF zone large »',
    eyeBtn: 'MENU → Prise de vue photo → « Détection du sujet en AF » : Personnes',
    nolens: 'MENU → Configuration → « Objectif sans microprocesseur » : saisis la focale et l\'ouverture de ton objectif manuel',
    interval: 'MENU → Prise de vue photo → « Intervallomètre »',
    nr: 'MENU → Prise de vue photo → « Réduction du bruit en pose longue »',
    ss: 'MENU → Prise de vue photo → « VR » (réduction de vibration ; à couper sur trépied)',
    raw: 'MENU → Prise de vue photo → « Qualité d\'image » : NEF (RAW) + JPEG',
    my: 'MENU → Mon Menu → « Ajouter des éléments »',
    rear: 'MENU → Prise de vue photo → « Mode de flash » : Synchro sur le second rideau',
    silent: 'MENU → Prise de vue photo → « Photographie silencieuse » : Activée (Z 8 et Z 9 : toujours silencieux)',
    loupe: 'Touche loupe (+) pendant la mise au point manuelle',
    track: '« Mode de mise au point » AF-C + « Mode de zone AF » : AF zone automatique ou suivi 3D',
    meter: 'Menu i → « Mesure » (matricielle, pondérée centrale, spot, hautes lumières)',
    burst: 'Mode de déclenchement → « Continu H » (ou « Continu H étendu »)',
    brkt: 'MENU → Prise de vue photo → « Bracketing automatique » : 3 vues, 1,0 IL',
    timer: 'Mode de déclenchement → Retardateur, 2 s (Réglages perso. c3)',
  },
  /* Fujifilm X : menus Qualité d'image, AF/MF, Prise de vue, Flash, Réglage (clé). Noms d'après les modes d'emploi Fujifilm. */
  fuji: {
    lv: 'MENU → Réglage (clé) → Réglage écran → « Aperçu expo./BdB en mode manuel » : Désactivé',
    zebra: 'MENU → Réglage → Réglage écran → « Réglage zébra » (selon le modèle ; sinon active l\'histogramme et l\'alerte hautes lumières)',
    peak: 'MENU → AF/MF → « Assistant MF » : Intensification du contour (couleur et niveau)',
    eyeRt: 'MENU → AF/MF → « Réglage détection visage/yeux » : Visage activé, Œil auto (et « Détection du sujet » pour animaux, oiseaux… selon le modèle)',
    eyeBtn: 'MENU → AF/MF → « Réglage détection visage/yeux » : Visage activé, Œil auto',
    nolens: 'MENU → Réglage → Réglage touche/molette → « Déclencher sans objectif » : Oui',
    interval: 'MENU → Prise de vue → « Prise de vue avec intervallomètre »',
    nr: 'MENU → Qualité d\'image → « Réduct. bruit expo. longue »',
    ss: 'MENU → Prise de vue → « Mode stabilisation » (IBIS / OIS ; à couper sur trépied)',
    raw: 'MENU → Qualité d\'image → « Qualité d\'image » : FINE + RAW',
    my: 'MENU → Réglage → Réglage utilisateur → « Réglage Mon menu » → Ajouter des éléments',
    rear: 'MENU → Réglage flash → « Réglage fonction flash » → Synchro : 2e rideau',
    silent: 'MENU → Prise de vue → « Type d\'obturateur » : Obturateur électronique',
    loupe: 'Appuie sur la molette arrière en MF (loupe de mise au point)',
    track: 'Sélecteur de mise au point sur C + « Mode AF » : Zone ou Large/Suivi',
    meter: 'Menu Q → « Mode de mesure » (multi, pondérée centrale, spot, moyenne)',
    burst: 'Molette ou bouton DRIVE → CH (rafale haute vitesse)',
    brkt: 'Molette ou bouton DRIVE → BKT → Bracketing AE : 3 vues, ±1 IL',
    timer: 'MENU → Prise de vue → « Retardateur » : 2 s',
  },
  /* Panasonic Lumix G : menus Enregistrement, Personnalisé, Configuration. */
  pana: {
    lv: 'MENU → Personnalisé → Écran/Affichage → « Prévisu constante » : OFF (avec le flash en mode M)',
    zebra: 'MENU → Personnalisé → Écran/Affichage → « Motif zébré » : Zébra 1, niveau 100 %',
    peak: 'MENU → Personnalisé → Mise au point → « Focus peaking » : ON (niveau et couleur)',
    eyeRt: 'Mode AF « Détection auto » (visage, œil, corps) ; « Détection du sujet » : Humain ou Animal selon le modèle',
    eyeBtn: 'Mode AF « Détection auto » (visage et œil)',
    nolens: 'MENU → Personnalisé → Objectif/Autres → « Déclencher sans objectif » : ON',
    interval: 'MENU → Enregistrement → « Intervallomètre/Animation » → Intervallomètre',
    nr: 'MENU → Enregistrement → « Réd. bruit obtu. long »',
    ss: 'MENU → Enregistrement → « Stabilisateur » (OFF sur trépied)',
    raw: 'MENU → Enregistrement → « Qualité » : RAW + fine',
    my: 'MENU → Mon menu → « Ajouter »',
    rear: 'MENU → Enregistrement → « Flash » → Mode flash : Synchro 2e rideau',
    silent: 'MENU → Enregistrement → « Mode silencieux » : ON (ou « Type d\'obturateur » : électronique)',
    loupe: 'Touche ou toucher « Assistance MAP » (loupe) pendant la mise au point manuelle',
    track: 'Mode de mise au point AFC + mode AF « Suivi »',
    meter: 'Menu Q → « Mode de mesure » (multiple, pondérée centrale, spot, hautes lumières)',
    burst: 'Touche mode d\'entraînement → Rafale H',
    brkt: 'Mode d\'entraînement → Bracketing → Bracketing d\'exposition : 3 vues, 1 IL',
    timer: 'Mode d\'entraînement → Retardateur 2 s',
  },
  /* OM System / Olympus : menus Prise de vue 1 et 2, AF, Réglages perso. (engrenage), Configuration. */
  om: {
    lv: 'MENU → Réglages perso. (engrenage) → « Boost LV » : activé (l\'écran reste lumineux en mode M avec le flash)',
    zebra: 'MENU → Réglages perso. → « Réglages histogramme » (alerte hautes lumières) ; zébras selon le modèle',
    peak: 'MENU → Réglages perso. → « Réglages peaking » (couleur et intensité), puis active le peaking avec une touche',
    eyeRt: 'MENU → AF → « Priorité visage » : visage et œil (OM-1, OM-5… : « Détection du sujet » pour animaux, oiseaux, véhicules)',
    eyeBtn: 'MENU → AF → « Priorité visage » : visage et œil',
    nolens: 'Objectif manuel : MENU → Réglages perso. → « Infos objectif » (saisis la focale pour que la stabilisation fonctionne)',
    interval: 'MENU → Prise de vue 2 → « Intervallomètre / Time lapse »',
    nr: 'MENU → Réglages perso. → « Réduction du bruit » (pose longue)',
    ss: 'MENU → Prise de vue → « Stabilisateur » : S-IS AUTO (OFF sur trépied)',
    raw: 'MENU → Prise de vue → « Qualité d\'image » : RAW + LF',
    my: 'MENU → onglet Mon menu → ajoute les réglages avec la touche d\'enregistrement',
    rear: 'Panneau de contrôle (OK) → Mode flash : « 2e rideau »',
    silent: 'Mode d\'entraînement → déclenchement silencieux (symbole ♥)',
    loupe: 'Touche loupe (assistance MF) pendant la mise au point manuelle',
    track: 'Mode AF : C-AF + suivi (C-AF+TR)',
    meter: 'Panneau de contrôle (OK) → « Mesure » (ESP, pondérée centrale, spot)',
    burst: 'Mode d\'entraînement → Séquentiel H',
    brkt: 'MENU → Prise de vue 2 → « Bracketing » → AE BKT : 3 vues, 1 IL',
    timer: 'Mode d\'entraînement → Retardateur 2 s',
  },
  /* Autres marques (Sigma, Leica…) : indications générales, les noms exacts varient selon le modèle. */
  generic: {
    lv: 'Menu Prise de vue → « Aperçu de l\'exposition » (ou « Simulation ») : désactivé avec le flash',
    zebra: 'Menu Affichage → « Zébras » ou alerte de surexposition (selon le modèle)',
    peak: 'Menu Mise au point → « Focus peaking » (niveau et couleur)',
    eyeRt: 'Mode AF → détection du visage et des yeux',
    eyeBtn: 'Mode AF → détection du visage et des yeux',
    nolens: 'Objectif manuel : active le déclenchement sans objectif s\'il est proposé',
    interval: 'Menu Prise de vue → « Intervallomètre »',
    nr: 'Menu Prise de vue → « Réduction du bruit en pose longue »',
    ss: 'Stabilisation : à couper sur trépied (menu ou interrupteur de l\'objectif)',
    raw: 'Menu Qualité → RAW (DNG) + JPEG',
    my: 'Menu favoris / personnalisé : ajoute tes réglages préférés',
    rear: 'Réglages flash → synchro sur le 2e rideau',
    silent: 'Obturateur électronique (silencieux)',
    loupe: 'Loupe de mise au point en MF',
    track: 'AF continu + suivi du sujet',
    meter: 'Mode de mesure : multizone, pondérée centrale ou spot',
    burst: 'Mode d\'entraînement → rafale rapide',
    brkt: 'Bracketing d\'exposition : 3 vues, ±1 IL',
    timer: 'Retardateur 2 s',
  },
};
// Reflex : mêmes menus que les hybrides de la marque, sauf ce qui dépend de la visée optique
MENUS.canondslr = Object.assign({}, MENUS.canon, {
  lv: 'En visée écran (Live View) seulement : MENU → Prise de vue → « Simulation expo. » : Désactivée (rien à régler en visée optique)',
  zebra: 'Pas de zébras en photo : active l\'histogramme et l\'alerte de surexposition à la lecture (MENU → Lecture → « Alerte surex. »)',
  peak: 'Pas de focus peaking sur la plupart des reflex : en Live View, grossis ×10 avec la touche loupe',
  eyeRt: 'Visée optique : collimateur AF unique placé sur l\'œil le plus proche ; en Live View, AF « Visage + Suivi » (détection de l\'œil selon le modèle)',
  eyeBtn: 'Visée optique : collimateur AF unique placé sur l\'œil le plus proche',
  nolens: 'Objectif manuel sur bague : mode M ou Av, mise au point à l\'œil ou en Live View',
  ss: 'Interrupteur IS sur l\'objectif (à couper sur trépied)',
  silent: 'Mode d\'acquisition « Déclenchement silencieux » ou prise de vue silencieuse en Live View (selon le modèle)',
  track: '« Opération AF » : AF AI Servo + zone AF large ou zone automatique',
  burst: 'Touche DRIVE → Prise de vue en rafale haute vitesse',
  rear: 'MENU → Prise de vue → « Contrôle du flash » → Réglages fonctions flash → Synchro : 2e rideau',
});
MENUS.nikondslr = Object.assign({}, MENUS.nikon, {
  lv: 'En visée écran (Live View) seulement : Réglages perso. → « Appliquer réglages à la visée écran » (selon le modèle ; rien à régler en visée optique)',
  zebra: 'Pas de zébras en photo : active « Hautes lumières » dans les options d\'affichage de lecture',
  peak: 'En visée écran : Réglages perso. → « Mise en relief de la MAP » (D780, D850… selon le modèle) ; sinon grossis avec la touche loupe',
  eyeRt: 'Visée optique : point AF unique placé sur l\'œil le plus proche ; en visée écran, mode de zone AF « AF priorité visage »',
  eyeBtn: 'Visée optique : point AF unique placé sur l\'œil le plus proche',
  ss: 'Interrupteur VR sur l\'objectif (à couper sur trépied)',
  silent: 'Mode de déclenchement « Q » (discret), ou photographie silencieuse en visée écran (selon le modèle)',
  track: '« Mode de mise au point » AF-C + « Mode de zone AF » : suivi 3D ou AF zone dynamique',
  burst: 'Mode de déclenchement → CH (continu haute vitesse)',
});
// Chemin d'un réglage pour le boîtier choisi (boîtier perso : menus « old » sauf s'il est récent)
function menuPath(key) { const g = (typeof BODY !== 'undefined' && BODY.gen) || 'old'; return (MENUS[g] || MENUS.old)[key] || MENUS.old[key]; }
// Conseil Eye AF adapté au boîtier
function eyeAfTip() {
  const b = typeof BODY !== 'undefined' ? BODY : {}, cam = b.short || 'boîtier';
  if (b.eye === 'ovf') return `Mise au point : collimateur AF unique sur l'œil le plus proche (visée optique)${b.dslr ? ', ou AF visage en visée écran' : ''}.`;
  if (b.eye === 'btn') return `<b>Eye AF</b> : sur le ${cam}, il fonctionne en maintenant un bouton auquel tu l'as attribué (${menuPath('eyeBtn')}).`;
  return `AF-C + <b>Eye AF</b> : le ${cam} suit l'œil tout seul${b.eyeNote === 'fw3' ? ' (micrologiciel 3.0 ou plus ; sinon, Eye AF par bouton)' : ''}.`;
}

function makeBody(saved) {
  let b = null;
  if (saved && saved.custom) b = saved;
  else b = BODIES.find(x => x.id === (saved && saved.id)) || BODIES.find(x => x.id === 'a6400');
  const ff = b.sensor === 'ff', mft = b.sensor === 'mft', one = b.sensor === 'one', mf = b.sensor === 'mf', brand = b.brand || 'Sony';
  const crop = ff ? 1 : mf ? 0.79 : mft ? 2 : one ? 2.7 : Math.round(36 / (b.sensorW || 23.5) * 100) / 100;
  const B = Object.assign({}, b, {
    brand, mount: b.mount || (b.custom ? null : 'E'),
    short: b.name.replace(/^(Sony|Canon PowerShot|Canon|Nikon|Fujifilm|Panasonic Lumix|Panasonic|OM System|Olympus OM-D|Olympus|Sigma|Leica|Ricoh|Pentax|Hasselblad)\s+/i, '').replace(/\s*\(.*\)$/, ''),
    crop: ff ? 1 : mft || one || mf ? crop : (crop > 1.55 ? 1.6 : 1.5),
    apsCrop: brand === 'Canon' ? 1.6 : 1.5, // recadrage d'un objectif APS-C sur un plein format
    coc: ff ? 0.03 : mf ? 0.038 : mft ? 0.015 : one ? 0.011 : 0.02,
    isoGood: ff || mf ? 12800 : mft ? 3200 : one ? 1600 : 6400,
    aspect: mft || mf ? 3 / 4 : 2 / 3, // hauteur / largeur du capteur
    tLong: 30,
    gen: b.gen || (brand === 'Canon' ? (b.mount === 'EF' ? 'canondslr' : 'canon') : brand === 'Nikon' ? (b.mount === 'F' ? 'nikondslr' : 'nikon') : brand === 'Fujifilm' ? 'fuji' : brand === 'Panasonic' ? 'pana' : brand === 'OM System' ? 'om' : brand === 'Sony' ? 'old' : 'generic'), fps: b.fps || null, eye: b.eye || 'rt',
    mpx: Math.round(b.px * b.px * (mft || mf ? 3 / 4 : 2 / 3) / 1e6)
  });
  if (b.lens) { const r = b.lens; B.fixedLens = { id: 'fixed', name: r[0], fmin: r[1], fmax: r[2], nw: r[3], nt: r[4], nmin: r[5], oss: !!r[6], fmt: r[7], fixed: true }; }
  FLASHES = flashesFor(B);
  return B;
}
// Format d'un objectif, en clair
function fmtLabel(l) { return l.fmt === 'ff' ? 'Plein format' : l.fmt === 'mft' ? 'Micro 4/3' : l.fmt === 'one' ? 'Capteur 1 pouce' : l.fmt === 'mf' ? 'Moyen format' : 'APS-C'; }
// Liste des boîtiers groupés par marque
function bodyOptionsHTML() {
  const g = {}; BODIES.forEach(b => { const k = b.lens ? 'Compacts experts' : b.sensor === 'mf' ? 'Moyen format' : b.mount === 'EFM' ? 'Canon · EOS M' : b.brand + (b.brand === 'Canon' || b.brand === 'Nikon' ? (b.dslr ? ' · reflex' : ' · hybrides') : ''); (g[k] = g[k] || []).push(`<option value="${b.id}">${b.name}</option>`); });
  return Object.keys(g).map(k => `<optgroup label="${k}">${g[k].join('')}</optgroup>`).join('');
}
// Objectif utilisable sur ce boîtier : même monture (objectif saisi à la main ou boîtier perso = toujours)
function lensMount(l) { // objectifs enregistrés avant l'ajout des montures : déduite du nom
  if (l.mount) return l.mount;
  const n = l.name || '';
  return /^Sony F?E\b/.test(n) ? 'E' : /^Canon RF/.test(n) ? 'RF' : /^Nikon Z/.test(n) ? 'Z' : /^Fujifilm X[FC]\b/.test(n) ? 'X' : /^Canon EF/.test(n) ? 'EF' : /^Nikon AF/.test(n) ? 'F' : /^Canon EF-M/.test(n) ? 'EFM' : /^(Panasonic Lumix S|Leica)\b/.test(n) ? 'L' : /^Pentax/.test(n) ? 'K' : /^Fujifilm GF/.test(n) ? 'G' : /^Hasselblad/.test(n) ? 'XCD' : /^(Panasonic|OM System|Olympus)\b/.test(n) ? 'MFT' : null;
}
// Bagues d'adaptation du fabricant : EF → RF (bague EF-EOS R), F → Z (FTZ)
const ADAPT = { RF: ['EF', 'bague EF-EOS R'], Z: ['F', 'bague FTZ'], EFM: ['EF', 'bague EF-EOS M'] };
function lensFits(l, b, strict) {
  b = b || (typeof BODY !== 'undefined' ? BODY : null); const m = lensMount(l);
  if (!b || !b.mount || !m) return true;
  const ms = m.split(',');
  if (ms.includes(b.mount)) return true;
  return !strict && ADAPT[b.mount] && ms.includes(ADAPT[b.mount][0]) ? 'adapt' : false;
}
// Texte de la bague nécessaire (ou '' si l'objectif se monte directement)
function lensAdapter(l, b) { b = b || (typeof BODY !== 'undefined' ? BODY : null); return lensFits(l, b) === 'adapt' ? ADAPT[b.mount][1] : ''; }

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
  ['Sigma 10-18 mm f/2.8 DC DN', 10, 18, 2.8, 2.8, 22, 0, 'apsc', 0, 'E,RF,X,L'],
  ['Sigma 18-50 mm f/2.8 DC DN', 18, 50, 2.8, 2.8, 22, 0, 'apsc', 0, 'E,RF,X,L'],
  ['Sigma 16 mm f/1.4 DC DN', 16, 16, 1.4, 1.4, 16, 0, 'apsc', 0, 'E,RF,Z,X,MFT,L,EFM'],
  ['Sigma 23 mm f/1.4 DC DN', 23, 23, 1.4, 1.4, 16, 0, 'apsc', 0, 'E,RF,X,L'],
  ['Sigma 30 mm f/1.4 DC DN', 30, 30, 1.4, 1.4, 16, 0, 'apsc', 0, 'E,RF,Z,X,MFT,L,EFM'],
  ['Sigma 56 mm f/1.4 DC DN', 56, 56, 1.4, 1.4, 16, 0, 'apsc', 0, 'E,RF,Z,X,MFT,L,EFM'],
  // ---- Tamron APS-C ----
  ['Tamron 11-20 mm f/2.8 Di III-A RXD', 11, 20, 2.8, 2.8, 16, 0, 'apsc', 0, 'E,X'],
  ['Tamron 17-70 mm f/2.8 Di III-A VC RXD', 17, 70, 2.8, 2.8, 22, 1, 'apsc', 0, 'E,X'],
  ['Tamron 18-300 mm f/3.5-6.3 Di III-A VC VXD', 18, 300, 3.5, 6.3, 22, 1, 'apsc', 0, 'E,X'],
  // ---- Viltrox APS-C ----
  ['Viltrox AF 13 mm f/1.4', 13, 13, 1.4, 1.4, 16, 0, 'apsc', 0, 'E,Z,X'],
  ['Viltrox AF 23 mm f/1.4', 23, 23, 1.4, 1.4, 16, 0, 'apsc', 0, 'E,Z,X'],
  ['Viltrox AF 33 mm f/1.4', 33, 33, 1.4, 1.4, 16, 0, 'apsc', 0, 'E,Z,X'],
  ['Viltrox AF 35 mm f/1.7', 35, 35, 1.7, 1.7, 16, 0, 'apsc'],
  ['Viltrox AF 56 mm f/1.4', 56, 56, 1.4, 1.4, 16, 0, 'apsc', 0, 'E,Z,X'],
  ['Viltrox AF 75 mm f/1.2 Pro', 75, 75, 1.2, 1.2, 16, 0, 'apsc', 0, 'E,X'],
  // ---- Objectifs manuels APS-C ----
  ['7Artisans 6 mm f/2 Fisheye', 6, 6, 2, 2, 16, 0, 'apsc', 1, 'E,RF,Z,X'],
  ['7Artisans 7,5 mm f/2.8 Fisheye II', 7.5, 7.5, 2.8, 2.8, 16, 0, 'apsc', 1, 'E,RF,Z,X,MFT'],
  ['7Artisans 25 mm f/1.8', 25, 25, 1.8, 1.8, 16, 0, 'apsc', 1, 'E,RF,Z,X,MFT,EFM'],
  ['7Artisans 35 mm f/1.2 II', 35, 35, 1.2, 1.2, 16, 0, 'apsc', 1, 'E,RF,Z,X,MFT,EFM'],
  ['7Artisans 55 mm f/1.4 II', 55, 55, 1.4, 1.4, 16, 0, 'apsc', 1, 'E,RF,Z,X,MFT,EFM'],
  ['TTArtisan 23 mm f/1.4', 23, 23, 1.4, 1.4, 16, 0, 'apsc', 1, 'E,RF,Z,X,MFT,EFM'],
  ['TTArtisan 50 mm f/1.2', 50, 50, 1.2, 1.2, 16, 0, 'apsc', 1, 'E,RF,Z,X,MFT,EFM'],
  ['Samyang 12 mm f/2 NCS CS', 12, 12, 2, 2, 22, 0, 'apsc', 1, 'E,X,MFT'],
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
  ['Sigma 16-28 mm f/2.8 DG DN', 16, 28, 2.8, 2.8, 22, 0, 'ff', 0, 'E,L'],
  ['Sigma 24-70 mm f/2.8 DG DN Art', 24, 70, 2.8, 2.8, 22, 0, 'ff', 0, 'E,L'],
  ['Sigma 28-70 mm f/2.8 DG DN', 28, 70, 2.8, 2.8, 22, 0, 'ff', 0, 'E,L'],
  ['Sigma 100-400 mm f/5-6.3 DG DN OS', 100, 400, 5, 6.3, 22, 1, 'ff', 0, 'E,L'],
  ['Sigma 35 mm f/1.4 DG DN Art', 35, 35, 1.4, 1.4, 16, 0, 'ff', 0, 'E,L'],
  ['Sigma 85 mm f/1.4 DG DN Art', 85, 85, 1.4, 1.4, 16, 0, 'ff', 0, 'E,L'],
  // ---- Tamron plein format ----
  ['Tamron 17-28 mm f/2.8 Di III RXD', 17, 28, 2.8, 2.8, 22, 0, 'ff'],
  ['Tamron 28-75 mm f/2.8 Di III VXD G2', 28, 75, 2.8, 2.8, 22, 0, 'ff', 0, 'E,Z'],
  ['Tamron 28-200 mm f/2.8-5.6 Di III RXD', 28, 200, 2.8, 5.6, 32, 0, 'ff'],
  ['Tamron 70-180 mm f/2.8 Di III VXD', 70, 180, 2.8, 2.8, 22, 0, 'ff'],
  ['Tamron 70-300 mm f/4.5-6.3 Di III RXD', 70, 300, 4.5, 6.3, 32, 0, 'ff', 0, 'E,Z'],
  ['Tamron 50-400 mm f/4.5-6.3 Di III VC VXD', 50, 400, 4.5, 6.3, 32, 1, 'ff'],
  // ---- Samyang / Viltrox plein format ----
  ['Samyang AF 35 mm f/1.8 FE', 35, 35, 1.8, 1.8, 22, 0, 'ff'],
  ['Samyang AF 45 mm f/1.8 FE', 45, 45, 1.8, 1.8, 22, 0, 'ff'],
  ['Samyang AF 75 mm f/1.8 FE', 75, 75, 1.8, 1.8, 22, 0, 'ff'],
  ['Samyang AF 85 mm f/1.4 FE II', 85, 85, 1.4, 1.4, 16, 0, 'ff'],
  ['Viltrox AF 24 mm f/1.8 FE', 24, 24, 1.8, 1.8, 16, 0, 'ff'],
  ['Viltrox AF 35 mm f/1.8 FE', 35, 35, 1.8, 1.8, 16, 0, 'ff'],
  ['Viltrox AF 50 mm f/1.8 FE', 50, 50, 1.8, 1.8, 16, 0, 'ff'],
  ['Viltrox AF 85 mm f/1.8 FE II', 85, 85, 1.8, 1.8, 16, 0, 'ff'],
  // ---- Canon RF-S (APS-C) ----
  ['Canon RF-S 18-45 mm f/4.5-6.3 IS STM', 18, 45, 4.5, 6.3, 22, 1, 'apsc', 0, 'RF'],
  ['Canon RF-S 18-150 mm f/3.5-6.3 IS STM', 18, 150, 3.5, 6.3, 22, 1, 'apsc', 0, 'RF'],
  ['Canon RF-S 55-210 mm f/5-7.1 IS STM', 55, 210, 5, 7.1, 32, 1, 'apsc', 0, 'RF'],
  ['Canon RF-S 10-18 mm f/4.5-6.3 IS STM', 10, 18, 4.5, 6.3, 22, 1, 'apsc', 0, 'RF'],
  // ---- Canon RF (plein format) ----
  ['Canon RF 24-105 mm f/4-7.1 IS STM', 24, 105, 4, 7.1, 32, 1, 'ff', 0, 'RF'],
  ['Canon RF 24-105 mm f/4L IS USM', 24, 105, 4, 4, 22, 1, 'ff', 0, 'RF'],
  ['Canon RF 24-50 mm f/4.5-6.3 IS STM', 24, 50, 4.5, 6.3, 22, 1, 'ff', 0, 'RF'],
  ['Canon RF 28-70 mm f/2.8 IS STM', 28, 70, 2.8, 2.8, 22, 1, 'ff', 0, 'RF'],
  ['Canon RF 24-70 mm f/2.8L IS USM', 24, 70, 2.8, 2.8, 22, 1, 'ff', 0, 'RF'],
  ['Canon RF 15-35 mm f/2.8L IS USM', 15, 35, 2.8, 2.8, 22, 1, 'ff', 0, 'RF'],
  ['Canon RF 14-35 mm f/4L IS USM', 14, 35, 4, 4, 22, 1, 'ff', 0, 'RF'],
  ['Canon RF 15-30 mm f/4.5-6.3 IS STM', 15, 30, 4.5, 6.3, 22, 1, 'ff', 0, 'RF'],
  ['Canon RF 24-240 mm f/4-6.3 IS USM', 24, 240, 4, 6.3, 22, 1, 'ff', 0, 'RF'],
  ['Canon RF 70-200 mm f/4L IS USM', 70, 200, 4, 4, 32, 1, 'ff', 0, 'RF'],
  ['Canon RF 70-200 mm f/2.8L IS USM', 70, 200, 2.8, 2.8, 32, 1, 'ff', 0, 'RF'],
  ['Canon RF 100-400 mm f/5.6-8 IS USM', 100, 400, 5.6, 8, 32, 1, 'ff', 0, 'RF'],
  ['Canon RF 100-500 mm f/4.5-7.1L IS USM', 100, 500, 4.5, 7.1, 32, 1, 'ff', 0, 'RF'],
  ['Canon RF 16 mm f/2.8 STM', 16, 16, 2.8, 2.8, 22, 0, 'ff', 0, 'RF'],
  ['Canon RF 24 mm f/1.8 Macro IS STM', 24, 24, 1.8, 1.8, 22, 1, 'ff', 0, 'RF'],
  ['Canon RF 28 mm f/2.8 STM', 28, 28, 2.8, 2.8, 22, 0, 'ff', 0, 'RF'],
  ['Canon RF 35 mm f/1.8 Macro IS STM', 35, 35, 1.8, 1.8, 22, 1, 'ff', 0, 'RF'],
  ['Canon RF 50 mm f/1.8 STM', 50, 50, 1.8, 1.8, 22, 0, 'ff', 0, 'RF'],
  ['Canon RF 50 mm f/1.2L USM', 50, 50, 1.2, 1.2, 16, 0, 'ff', 0, 'RF'],
  ['Canon RF 85 mm f/2 Macro IS STM', 85, 85, 2, 2, 29, 1, 'ff', 0, 'RF'],
  ['Canon RF 85 mm f/1.2L USM', 85, 85, 1.2, 1.2, 16, 0, 'ff', 0, 'RF'],
  ['Canon RF 100 mm f/2.8L Macro IS USM', 100, 100, 2.8, 2.8, 32, 1, 'ff', 0, 'RF'],
  // ---- Nikon Z DX (APS-C) ----
  ['Nikon Z DX 16-50 mm f/3.5-6.3 VR', 16, 50, 3.5, 6.3, 22, 1, 'apsc', 0, 'Z'],
  ['Nikon Z DX 18-140 mm f/3.5-6.3 VR', 18, 140, 3.5, 6.3, 22, 1, 'apsc', 0, 'Z'],
  ['Nikon Z DX 50-250 mm f/4.5-6.3 VR', 50, 250, 4.5, 6.3, 22, 1, 'apsc', 0, 'Z'],
  ['Nikon Z DX 12-28 mm f/3.5-5.6 PZ VR', 12, 28, 3.5, 5.6, 22, 1, 'apsc', 0, 'Z'],
  ['Nikon Z DX 24 mm f/1.7', 24, 24, 1.7, 1.7, 16, 0, 'apsc', 0, 'Z'],
  // ---- Nikon Z (plein format) ----
  ['Nikon Z 24-70 mm f/4 S', 24, 70, 4, 4, 22, 0, 'ff', 0, 'Z'],
  ['Nikon Z 24-70 mm f/2.8 S', 24, 70, 2.8, 2.8, 22, 0, 'ff', 0, 'Z'],
  ['Nikon Z 24-120 mm f/4 S', 24, 120, 4, 4, 22, 0, 'ff', 0, 'Z'],
  ['Nikon Z 24-200 mm f/4-6.3 VR', 24, 200, 4, 6.3, 22, 1, 'ff', 0, 'Z'],
  ['Nikon Z 24-50 mm f/4-6.3', 24, 50, 4, 6.3, 22, 0, 'ff', 0, 'Z'],
  ['Nikon Z 14-30 mm f/4 S', 14, 30, 4, 4, 22, 0, 'ff', 0, 'Z'],
  ['Nikon Z 17-28 mm f/2.8', 17, 28, 2.8, 2.8, 22, 0, 'ff', 0, 'Z'],
  ['Nikon Z 28-75 mm f/2.8', 28, 75, 2.8, 2.8, 22, 0, 'ff', 0, 'Z'],
  ['Nikon Z 70-200 mm f/2.8 VR S', 70, 200, 2.8, 2.8, 22, 1, 'ff', 0, 'Z'],
  ['Nikon Z 100-400 mm f/4.5-5.6 VR S', 100, 400, 4.5, 5.6, 32, 1, 'ff', 0, 'Z'],
  ['Nikon Z 180-600 mm f/5.6-6.3 VR', 180, 600, 5.6, 6.3, 32, 1, 'ff', 0, 'Z'],
  ['Nikon Z 20 mm f/1.8 S', 20, 20, 1.8, 1.8, 16, 0, 'ff', 0, 'Z'],
  ['Nikon Z 24 mm f/1.8 S', 24, 24, 1.8, 1.8, 16, 0, 'ff', 0, 'Z'],
  ['Nikon Z 26 mm f/2.8', 26, 26, 2.8, 2.8, 16, 0, 'ff', 0, 'Z'],
  ['Nikon Z 28 mm f/2.8', 28, 28, 2.8, 2.8, 16, 0, 'ff', 0, 'Z'],
  ['Nikon Z 35 mm f/1.8 S', 35, 35, 1.8, 1.8, 16, 0, 'ff', 0, 'Z'],
  ['Nikon Z 40 mm f/2', 40, 40, 2, 2, 16, 0, 'ff', 0, 'Z'],
  ['Nikon Z 50 mm f/1.8 S', 50, 50, 1.8, 1.8, 16, 0, 'ff', 0, 'Z'],
  ['Nikon Z 50 mm f/1.2 S', 50, 50, 1.2, 1.2, 16, 0, 'ff', 0, 'Z'],
  ['Nikon Z 85 mm f/1.8 S', 85, 85, 1.8, 1.8, 16, 0, 'ff', 0, 'Z'],
  ['Nikon Z MC 105 mm f/2.8 VR S', 105, 105, 2.8, 2.8, 32, 1, 'ff', 0, 'Z'],
  // ---- Fujifilm X (Fujinon XF / XC) ----
  ['Fujifilm XC 15-45 mm f/3.5-5.6 OIS PZ', 15, 45, 3.5, 5.6, 22, 1, 'apsc', 0, 'X'],
  ['Fujifilm XC 50-230 mm f/4.5-6.7 OIS II', 50, 230, 4.5, 6.7, 22, 1, 'apsc', 0, 'X'],
  ['Fujifilm XF 18-55 mm f/2.8-4 R LM OIS', 18, 55, 2.8, 4, 22, 1, 'apsc', 0, 'X'],
  ['Fujifilm XF 16-80 mm f/4 R OIS WR', 16, 80, 4, 4, 22, 1, 'apsc', 0, 'X'],
  ['Fujifilm XF 18-135 mm f/3.5-5.6 R LM OIS WR', 18, 135, 3.5, 5.6, 22, 1, 'apsc', 0, 'X'],
  ['Fujifilm XF 16-50 mm f/2.8-4.8 R LM WR', 16, 50, 2.8, 4.8, 22, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 10-24 mm f/4 R OIS WR', 10, 24, 4, 4, 22, 1, 'apsc', 0, 'X'],
  ['Fujifilm XF 8-16 mm f/2.8 R LM WR', 8, 16, 2.8, 2.8, 22, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 16-55 mm f/2.8 R LM WR', 16, 55, 2.8, 2.8, 22, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 50-140 mm f/2.8 R LM OIS WR', 50, 140, 2.8, 2.8, 22, 1, 'apsc', 0, 'X'],
  ['Fujifilm XF 55-200 mm f/3.5-4.8 R LM OIS', 55, 200, 3.5, 4.8, 22, 1, 'apsc', 0, 'X'],
  ['Fujifilm XF 70-300 mm f/4-5.6 R LM OIS WR', 70, 300, 4, 5.6, 22, 1, 'apsc', 0, 'X'],
  ['Fujifilm XF 150-600 mm f/5.6-8 R LM OIS WR', 150, 600, 5.6, 8, 22, 1, 'apsc', 0, 'X'],
  ['Fujifilm XF 14 mm f/2.8 R', 14, 14, 2.8, 2.8, 22, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 16 mm f/1.4 R WR', 16, 16, 1.4, 1.4, 16, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 16 mm f/2.8 R WR', 16, 16, 2.8, 2.8, 22, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 18 mm f/1.4 R LM WR', 18, 18, 1.4, 1.4, 16, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 23 mm f/1.4 R LM WR', 23, 23, 1.4, 1.4, 16, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 23 mm f/2 R WR', 23, 23, 2, 2, 16, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 27 mm f/2.8 R WR', 27, 27, 2.8, 2.8, 16, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 33 mm f/1.4 R LM WR', 33, 33, 1.4, 1.4, 16, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 35 mm f/1.4 R', 35, 35, 1.4, 1.4, 16, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 35 mm f/2 R WR', 35, 35, 2, 2, 16, 0, 'apsc', 0, 'X'],
  ['Fujifilm XC 35 mm f/2', 35, 35, 2, 2, 16, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 50 mm f/2 R WR', 50, 50, 2, 2, 16, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 56 mm f/1.2 R WR', 56, 56, 1.2, 1.2, 16, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 60 mm f/2.4 R Macro', 60, 60, 2.4, 2.4, 22, 0, 'apsc', 0, 'X'],
  ['Fujifilm XF 80 mm f/2.8 R LM OIS WR Macro', 80, 80, 2.8, 2.8, 22, 1, 'apsc', 0, 'X'],
  ['Fujifilm XF 90 mm f/2 R LM WR', 90, 90, 2, 2, 16, 0, 'apsc', 0, 'X'],
  // ---- Canon EF-S (reflex APS-C) ----
  ['Canon EF-S 18-55 mm f/4-5.6 IS STM', 18, 55, 4, 5.6, 22, 1, 'apsc', 0, 'EF'],
  ['Canon EF-S 18-55 mm f/3.5-5.6 III', 18, 55, 3.5, 5.6, 22, 0, 'apsc', 0, 'EF'],
  ['Canon EF-S 18-135 mm f/3.5-5.6 IS USM', 18, 135, 3.5, 5.6, 22, 1, 'apsc', 0, 'EF'],
  ['Canon EF-S 15-85 mm f/3.5-5.6 IS USM', 15, 85, 3.5, 5.6, 22, 1, 'apsc', 0, 'EF'],
  ['Canon EF-S 17-55 mm f/2.8 IS USM', 17, 55, 2.8, 2.8, 22, 1, 'apsc', 0, 'EF'],
  ['Canon EF-S 10-18 mm f/4.5-5.6 IS STM', 10, 18, 4.5, 5.6, 22, 1, 'apsc', 0, 'EF'],
  ['Canon EF-S 55-250 mm f/4-5.6 IS STM', 55, 250, 4, 5.6, 22, 1, 'apsc', 0, 'EF'],
  ['Canon EF-S 24 mm f/2.8 STM', 24, 24, 2.8, 2.8, 22, 0, 'apsc', 0, 'EF'],
  // ---- Canon EF (reflex plein format) ----
  ['Canon EF 50 mm f/1.8 STM', 50, 50, 1.8, 1.8, 22, 0, 'ff', 0, 'EF'],
  ['Canon EF 50 mm f/1.4 USM', 50, 50, 1.4, 1.4, 22, 0, 'ff', 0, 'EF'],
  ['Canon EF 40 mm f/2.8 STM', 40, 40, 2.8, 2.8, 22, 0, 'ff', 0, 'EF'],
  ['Canon EF 35 mm f/2 IS USM', 35, 35, 2, 2, 22, 1, 'ff', 0, 'EF'],
  ['Canon EF 85 mm f/1.8 USM', 85, 85, 1.8, 1.8, 22, 0, 'ff', 0, 'EF'],
  ['Canon EF 100 mm f/2.8L Macro IS USM', 100, 100, 2.8, 2.8, 32, 1, 'ff', 0, 'EF'],
  ['Canon EF 135 mm f/2L USM', 135, 135, 2, 2, 32, 0, 'ff', 0, 'EF'],
  ['Canon EF 16-35 mm f/4L IS USM', 16, 35, 4, 4, 22, 1, 'ff', 0, 'EF'],
  ['Canon EF 24-70 mm f/4L IS USM', 24, 70, 4, 4, 22, 1, 'ff', 0, 'EF'],
  ['Canon EF 24-70 mm f/2.8L II USM', 24, 70, 2.8, 2.8, 22, 0, 'ff', 0, 'EF'],
  ['Canon EF 24-105 mm f/3.5-5.6 IS STM', 24, 105, 3.5, 5.6, 22, 1, 'ff', 0, 'EF'],
  ['Canon EF 24-105 mm f/4L IS II USM', 24, 105, 4, 4, 22, 1, 'ff', 0, 'EF'],
  ['Canon EF 70-200 mm f/4L IS II USM', 70, 200, 4, 4, 32, 1, 'ff', 0, 'EF'],
  ['Canon EF 70-200 mm f/2.8L IS III USM', 70, 200, 2.8, 2.8, 32, 1, 'ff', 0, 'EF'],
  ['Canon EF 70-300 mm f/4-5.6 IS II USM', 70, 300, 4, 5.6, 32, 1, 'ff', 0, 'EF'],
  ['Canon EF 100-400 mm f/4.5-5.6L IS II USM', 100, 400, 4.5, 5.6, 32, 1, 'ff', 0, 'EF'],
  // ---- Nikon DX (reflex APS-C, monture F) ----
  ['Nikon AF-P DX 18-55 mm f/3.5-5.6G VR', 18, 55, 3.5, 5.6, 22, 1, 'apsc', 0, 'F'],
  ['Nikon AF-S DX 18-105 mm f/3.5-5.6G ED VR', 18, 105, 3.5, 5.6, 22, 1, 'apsc', 0, 'F'],
  ['Nikon AF-S DX 18-140 mm f/3.5-5.6G ED VR', 18, 140, 3.5, 5.6, 22, 1, 'apsc', 0, 'F'],
  ['Nikon AF-S DX 16-80 mm f/2.8-4E ED VR', 16, 80, 2.8, 4, 22, 1, 'apsc', 0, 'F'],
  ['Nikon AF-P DX 10-20 mm f/4.5-5.6G VR', 10, 20, 4.5, 5.6, 29, 1, 'apsc', 0, 'F'],
  ['Nikon AF-P DX 70-300 mm f/4.5-6.3G ED VR', 70, 300, 4.5, 6.3, 22, 1, 'apsc', 0, 'F'],
  ['Nikon AF-S DX 35 mm f/1.8G', 35, 35, 1.8, 1.8, 22, 0, 'apsc', 0, 'F'],
  // ---- Nikon FX (reflex plein format, monture F) ----
  ['Nikon AF-S 50 mm f/1.8G', 50, 50, 1.8, 1.8, 16, 0, 'ff', 0, 'F'],
  ['Nikon AF-S 50 mm f/1.4G', 50, 50, 1.4, 1.4, 16, 0, 'ff', 0, 'F'],
  ['Nikon AF-S 35 mm f/1.8G ED', 35, 35, 1.8, 1.8, 16, 0, 'ff', 0, 'F'],
  ['Nikon AF-S 85 mm f/1.8G', 85, 85, 1.8, 1.8, 16, 0, 'ff', 0, 'F'],
  ['Nikon AF-S 20 mm f/1.8G ED', 20, 20, 1.8, 1.8, 16, 0, 'ff', 0, 'F'],
  ['Nikon AF-S 105 mm f/2.8G Micro VR', 105, 105, 2.8, 2.8, 32, 1, 'ff', 0, 'F'],
  ['Nikon AF-S 14-24 mm f/2.8G ED', 14, 24, 2.8, 2.8, 22, 0, 'ff', 0, 'F'],
  ['Nikon AF-S 16-35 mm f/4G ED VR', 16, 35, 4, 4, 22, 1, 'ff', 0, 'F'],
  ['Nikon AF-S 24-70 mm f/2.8E ED VR', 24, 70, 2.8, 2.8, 22, 1, 'ff', 0, 'F'],
  ['Nikon AF-S 24-85 mm f/3.5-4.5G ED VR', 24, 85, 3.5, 4.5, 22, 1, 'ff', 0, 'F'],
  ['Nikon AF-S 24-120 mm f/4G ED VR', 24, 120, 4, 4, 22, 1, 'ff', 0, 'F'],
  ['Nikon AF-S 70-200 mm f/4G ED VR', 70, 200, 4, 4, 32, 1, 'ff', 0, 'F'],
  ['Nikon AF-S 70-200 mm f/2.8E FL ED VR', 70, 200, 2.8, 2.8, 22, 1, 'ff', 0, 'F'],
  ['Nikon AF-P 70-300 mm f/4.5-5.6E ED VR', 70, 300, 4.5, 5.6, 32, 1, 'ff', 0, 'F'],
  ['Nikon AF-S 200-500 mm f/5.6E ED VR', 200, 500, 5.6, 5.6, 32, 1, 'ff', 0, 'F'],
  // ---- Autres marques pour reflex (versions Canon EF et Nikon F) ----
  ['Sigma 18-35 mm f/1.8 DC HSM Art', 18, 35, 1.8, 1.8, 16, 0, 'apsc', 0, 'EF,F,K'],
  ['Sigma 17-50 mm f/2.8 EX DC OS HSM', 17, 50, 2.8, 2.8, 22, 1, 'apsc', 0, 'EF,F,K'],
  ['Sigma 35 mm f/1.4 DG HSM Art', 35, 35, 1.4, 1.4, 16, 0, 'ff', 0, 'EF,F,K'],
  ['Sigma 50 mm f/1.4 DG HSM Art', 50, 50, 1.4, 1.4, 16, 0, 'ff', 0, 'EF,F,K'],
  ['Sigma 150-600 mm f/5-6.3 DG OS HSM Contemporary', 150, 600, 5, 6.3, 22, 1, 'ff', 0, 'EF,F,K'],
  ['Tamron SP 24-70 mm f/2.8 Di VC USD G2', 24, 70, 2.8, 2.8, 22, 1, 'ff', 0, 'EF,F'],
  ['Tamron SP 70-200 mm f/2.8 Di VC USD G2', 70, 200, 2.8, 2.8, 32, 1, 'ff', 0, 'EF,F'],
  ['Samyang 14 mm f/2.8 ED AS IF UMC', 14, 14, 2.8, 2.8, 22, 0, 'ff', 1, 'EF,F,K'],
  // ---- Panasonic Lumix G / Leica DG (Micro 4/3) ----
  ['Panasonic Lumix G Vario 12-32 mm f/3.5-5.6 OIS', 12, 32, 3.5, 5.6, 22, 1, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G Vario 14-42 mm f/3.5-5.6 II OIS', 14, 42, 3.5, 5.6, 22, 1, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G Vario 12-60 mm f/3.5-5.6 OIS', 12, 60, 3.5, 5.6, 22, 1, 'mft', 0, 'MFT'],
  ['Panasonic Leica DG 12-60 mm f/2.8-4 OIS', 12, 60, 2.8, 4, 22, 1, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G Vario 14-140 mm f/3.5-5.6 II OIS', 14, 140, 3.5, 5.6, 22, 1, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G Vario 45-150 mm f/4-5.6 OIS', 45, 150, 4, 5.6, 22, 1, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G Vario 100-300 mm f/4-5.6 II OIS', 100, 300, 4, 5.6, 22, 1, 'mft', 0, 'MFT'],
  ['Panasonic Leica DG 100-400 mm f/4-6.3 OIS', 100, 400, 4, 6.3, 22, 1, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G X 12-35 mm f/2.8 II OIS', 12, 35, 2.8, 2.8, 22, 1, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G X 35-100 mm f/2.8 II OIS', 35, 100, 2.8, 2.8, 22, 1, 'mft', 0, 'MFT'],
  ['Panasonic Leica DG 8-18 mm f/2.8-4', 8, 18, 2.8, 4, 22, 0, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G Vario 7-14 mm f/4', 7, 14, 4, 4, 22, 0, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G 20 mm f/1.7 II', 20, 20, 1.7, 1.7, 16, 0, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G 25 mm f/1.7', 25, 25, 1.7, 1.7, 22, 0, 'mft', 0, 'MFT'],
  ['Panasonic Leica DG 15 mm f/1.7', 15, 15, 1.7, 1.7, 16, 0, 'mft', 0, 'MFT'],
  ['Panasonic Leica DG 25 mm f/1.4 II', 25, 25, 1.4, 1.4, 16, 0, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G 42,5 mm f/1.7 OIS', 42.5, 42.5, 1.7, 1.7, 22, 1, 'mft', 0, 'MFT'],
  ['Panasonic Lumix G 30 mm f/2.8 Macro OIS', 30, 30, 2.8, 2.8, 22, 1, 'mft', 0, 'MFT'],
  // ---- OM System / Olympus M.Zuiko (Micro 4/3) ----
  ['OM System M.Zuiko 14-42 mm f/3.5-5.6 EZ', 14, 42, 3.5, 5.6, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 14-150 mm f/4-5.6 II', 14, 150, 4, 5.6, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 12-45 mm f/4 Pro', 12, 45, 4, 4, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 12-40 mm f/2.8 Pro II', 12, 40, 2.8, 2.8, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 12-100 mm f/4 IS Pro', 12, 100, 4, 4, 22, 1, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 12-200 mm f/3.5-6.3', 12, 200, 3.5, 6.3, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 40-150 mm f/4-5.6 R', 40, 150, 4, 5.6, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 40-150 mm f/4 Pro', 40, 150, 4, 4, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 40-150 mm f/2.8 Pro', 40, 150, 2.8, 2.8, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 75-300 mm f/4.8-6.7 II', 75, 300, 4.8, 6.7, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 100-400 mm f/5-6.3 IS', 100, 400, 5, 6.3, 22, 1, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 7-14 mm f/2.8 Pro', 7, 14, 2.8, 2.8, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 9-18 mm f/4-5.6', 9, 18, 4, 5.6, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 8 mm f/1.8 Fisheye Pro', 8, 8, 1.8, 1.8, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 12 mm f/2', 12, 12, 2, 2, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 17 mm f/1.8', 17, 17, 1.8, 1.8, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 25 mm f/1.8', 25, 25, 1.8, 1.8, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 45 mm f/1.8', 45, 45, 1.8, 1.8, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 75 mm f/1.8', 75, 75, 1.8, 1.8, 22, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 17 mm f/1.2 Pro', 17, 17, 1.2, 1.2, 16, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 25 mm f/1.2 Pro', 25, 25, 1.2, 1.2, 16, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 45 mm f/1.2 Pro', 45, 45, 1.2, 1.2, 16, 0, 'mft', 0, 'MFT'],
  ['OM System M.Zuiko 60 mm f/2.8 Macro', 60, 60, 2.8, 2.8, 22, 0, 'mft', 0, 'MFT'],
  // ---- Monture L : Panasonic Lumix S et Leica SL ----
  ['Panasonic Lumix S 20-60 mm f/3.5-5.6', 20, 60, 3.5, 5.6, 22, 0, 'ff', 0, 'L'],
  ['Panasonic Lumix S 24-105 mm f/4 Macro OIS', 24, 105, 4, 4, 22, 1, 'ff', 0, 'L'],
  ['Panasonic Lumix S 28-200 mm f/4-7.1 Macro OIS', 28, 200, 4, 7.1, 22, 1, 'ff', 0, 'L'],
  ['Panasonic Lumix S 70-300 mm f/4.5-5.6 Macro OIS', 70, 300, 4.5, 5.6, 22, 1, 'ff', 0, 'L'],
  ['Panasonic Lumix S 18-40 mm f/4.5-6.3', 18, 40, 4.5, 6.3, 22, 0, 'ff', 0, 'L'],
  ['Panasonic Lumix S 14-28 mm f/4-5.6 Macro', 14, 28, 4, 5.6, 22, 0, 'ff', 0, 'L'],
  ['Panasonic Lumix S Pro 24-70 mm f/2.8', 24, 70, 2.8, 2.8, 22, 0, 'ff', 0, 'L'],
  ['Panasonic Lumix S Pro 70-200 mm f/4 OIS', 70, 200, 4, 4, 22, 1, 'ff', 0, 'L'],
  ['Panasonic Lumix S 18 mm f/1.8', 18, 18, 1.8, 1.8, 16, 0, 'ff', 0, 'L'],
  ['Panasonic Lumix S 24 mm f/1.8', 24, 24, 1.8, 1.8, 16, 0, 'ff', 0, 'L'],
  ['Panasonic Lumix S 35 mm f/1.8', 35, 35, 1.8, 1.8, 16, 0, 'ff', 0, 'L'],
  ['Panasonic Lumix S 50 mm f/1.8', 50, 50, 1.8, 1.8, 16, 0, 'ff', 0, 'L'],
  ['Panasonic Lumix S 85 mm f/1.8', 85, 85, 1.8, 1.8, 16, 0, 'ff', 0, 'L'],
  ['Panasonic Lumix S Pro 50 mm f/1.4', 50, 50, 1.4, 1.4, 16, 0, 'ff', 0, 'L'],
  ['Panasonic Lumix S 100 mm f/2.8 Macro', 100, 100, 2.8, 2.8, 22, 0, 'ff', 0, 'L'],
  ['Leica Vario-Elmarit-SL 24-90 mm f/2.8-4 ASPH', 24, 90, 2.8, 4, 22, 1, 'ff', 0, 'L'],
  ['Leica Vario-Elmarit-SL 24-70 mm f/2.8 ASPH', 24, 70, 2.8, 2.8, 22, 0, 'ff', 0, 'L'],
  ['Leica APO-Summicron-SL 50 mm f/2 ASPH', 50, 50, 2, 2, 22, 0, 'ff', 0, 'L'],
  // ---- Canon EF-M ----
  ['Canon EF-M 15-45 mm f/3.5-6.3 IS STM', 15, 45, 3.5, 6.3, 22, 1, 'apsc', 0, 'EFM'],
  ['Canon EF-M 18-150 mm f/3.5-6.3 IS STM', 18, 150, 3.5, 6.3, 22, 1, 'apsc', 0, 'EFM'],
  ['Canon EF-M 55-200 mm f/4.5-6.3 IS STM', 55, 200, 4.5, 6.3, 22, 1, 'apsc', 0, 'EFM'],
  ['Canon EF-M 11-22 mm f/4-5.6 IS STM', 11, 22, 4, 5.6, 22, 1, 'apsc', 0, 'EFM'],
  ['Canon EF-M 22 mm f/2 STM', 22, 22, 2, 2, 22, 0, 'apsc', 0, 'EFM'],
  ['Canon EF-M 32 mm f/1.4 STM', 32, 32, 1.4, 1.4, 16, 0, 'apsc', 0, 'EFM'],
  // ---- Pentax K ----
  ['Pentax DA 18-55 mm f/3.5-5.6 AL WR', 18, 55, 3.5, 5.6, 22, 0, 'apsc', 0, 'K'],
  ['Pentax DA 18-135 mm f/3.5-5.6 ED AL DC WR', 18, 135, 3.5, 5.6, 22, 0, 'apsc', 0, 'K'],
  ['Pentax HD DA 16-85 mm f/3.5-5.6 ED DC WR', 16, 85, 3.5, 5.6, 22, 0, 'apsc', 0, 'K'],
  ['Pentax HD DA 55-300 mm f/4.5-6.3 ED PLM WR RE', 55, 300, 4.5, 6.3, 22, 0, 'apsc', 0, 'K'],
  ['Pentax HD DA* 16-50 mm f/2.8 ED PLM AW', 16, 50, 2.8, 2.8, 22, 0, 'apsc', 0, 'K'],
  ['Pentax DA 35 mm f/2.4 AL', 35, 35, 2.4, 2.4, 22, 0, 'apsc', 0, 'K'],
  ['Pentax HD DA 21 mm f/3.2 AL Limited', 21, 21, 3.2, 3.2, 22, 0, 'apsc', 0, 'K'],
  ['Pentax HD D FA 24-70 mm f/2.8 ED SDM WR', 24, 70, 2.8, 2.8, 22, 0, 'ff', 0, 'K'],
  ['Pentax HD D FA 28-105 mm f/3.5-5.6 ED DC WR', 28, 105, 3.5, 5.6, 22, 0, 'ff', 0, 'K'],
  ['Pentax HD D FA 70-210 mm f/4 ED SDM WR', 70, 210, 4, 4, 22, 0, 'ff', 0, 'K'],
  ['Pentax HD FA 50 mm f/1.4 SDM AW', 50, 50, 1.4, 1.4, 16, 0, 'ff', 0, 'K'],
  // ---- Fujifilm GF (moyen format) ----
  ['Fujifilm GF 35-70 mm f/4.5-5.6 WR', 35, 70, 4.5, 5.6, 32, 0, 'mf', 0, 'G'],
  ['Fujifilm GF 32-64 mm f/4 R LM WR', 32, 64, 4, 4, 32, 0, 'mf', 0, 'G'],
  ['Fujifilm GF 45-100 mm f/4 R LM OIS WR', 45, 100, 4, 4, 32, 1, 'mf', 0, 'G'],
  ['Fujifilm GF 100-200 mm f/5.6 R LM OIS WR', 100, 200, 5.6, 5.6, 32, 1, 'mf', 0, 'G'],
  ['Fujifilm GF 23 mm f/4 R LM WR', 23, 23, 4, 4, 32, 0, 'mf', 0, 'G'],
  ['Fujifilm GF 45 mm f/2.8 R WR', 45, 45, 2.8, 2.8, 32, 0, 'mf', 0, 'G'],
  ['Fujifilm GF 55 mm f/1.7 R WR', 55, 55, 1.7, 1.7, 22, 0, 'mf', 0, 'G'],
  ['Fujifilm GF 63 mm f/2.8 R WR', 63, 63, 2.8, 2.8, 32, 0, 'mf', 0, 'G'],
  ['Fujifilm GF 80 mm f/1.7 R WR', 80, 80, 1.7, 1.7, 22, 0, 'mf', 0, 'G'],
  ['Fujifilm GF 110 mm f/2 R LM WR', 110, 110, 2, 2, 22, 0, 'mf', 0, 'G'],
  ['Fujifilm GF 120 mm f/4 R LM OIS WR Macro', 120, 120, 4, 4, 32, 1, 'mf', 0, 'G'],
  // ---- Hasselblad XCD (obturateur central dans l'objectif) ----
  ['Hasselblad XCD 28P f/4', 28, 28, 4, 4, 32, 0, 'mf', 0, 'XCD'],
  ['Hasselblad XCD 38V f/2.5', 38, 38, 2.5, 2.5, 32, 0, 'mf', 0, 'XCD'],
  ['Hasselblad XCD 45P f/4', 45, 45, 4, 4, 32, 0, 'mf', 0, 'XCD'],
  ['Hasselblad XCD 55V f/2.5', 55, 55, 2.5, 2.5, 32, 0, 'mf', 0, 'XCD'],
  ['Hasselblad XCD 90V f/2.5', 90, 90, 2.5, 2.5, 32, 0, 'mf', 0, 'XCD'],
  ['Hasselblad XCD 35-75 mm f/3.5-4.5', 35, 75, 3.5, 4.5, 32, 0, 'mf', 0, 'XCD']
].map(r => ({ name: r[0], fmin: r[1], fmax: r[2], nw: r[3], nt: r[4], nmin: r[5], oss: !!r[6], fmt: r[7], mf: !!r[8], mount: r[9] || 'E' }));

// Recherche tolérante : « 18-135 », « sigma 56 », « fisheye », « 85 1.4 »…
function searchLenses(q, body) {
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/,/g, '.').replace(/f\//g, '').replace(/\bmm\b/g, ' ');
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return LENS_DB.filter(l => {
    if (!lensFits(l, body)) return false;
    const n = norm(l.name) + ' ' + l.fmin + '-' + l.fmax + ' ' + (l.fmt === 'ff' ? 'plein format fe fx' : l.fmt === 'mft' ? 'micro 4/3 m43 mft m.zuiko lumix' : 'aps-c apsc dx rf-s fujinon') + ' ' + lensMount(l) + (l.mf ? ' manuel' : '');
    return terms.every(t => n.includes(t));
  }).slice(0, 12);
}

/* Flashs : nombre guide officiel (m, ISO 100) mesuré à la position de zoom zRef (mm).
   zMin/zMax : plage de zoom de la tête (absente = tête fixe). sys : système sans fil.
   led : lampe pilote ; hss : synchro haute vitesse. */
const FLASH_ALL = [
  { id: 'it32', name: 'Godox iT32 (+ X5S)', short: 'iT32', gn: 18, sys: 'godox', led: true, hss: true },
  { id: 'tt350s', name: 'Godox TT350S', short: 'TT350S', gn: 36, zRef: 105, zMin: 24, zMax: 105, sys: 'godox', hss: true },
  { id: 'v350s', name: 'Godox V350S', short: 'V350S', gn: 36, zRef: 105, zMin: 24, zMax: 105, sys: 'godox', hss: true },
  { id: 'tt685s', name: 'Godox TT685S II', short: 'TT685S', gn: 60, zRef: 200, zMin: 20, zMax: 200, sys: 'godox', hss: true },
  { id: 'v860iii', name: 'Godox V860III S', short: 'V860III', gn: 60, zRef: 200, zMin: 20, zMax: 200, sys: 'godox', led: true, hss: true },
  { id: 'tt600', name: 'Godox TT600 (manuel)', short: 'TT600', gn: 60, zRef: 200, zMin: 20, zMax: 200, sys: 'godox', hss: true },
  { id: 'v1', name: 'Godox V1 S (tête ronde)', short: 'V1', gn: 76, zRef: 105, zMin: 28, zMax: 105, sys: 'godox', led: true, hss: true },
  { id: 'v1pro', name: 'Godox V1 Pro S (tête ronde)', short: 'V1 Pro', gn: 76, zRef: 105, zMin: 28, zMax: 105, sys: 'godox', led: true, hss: true },
  { brand: 'Sony', mount: 'E', id: 'ad200', name: 'Godox AD200Pro (tête speedlite)', short: 'AD200Pro', gn: 52, sys: 'godox', led: true, hss: true },
  { brand: 'Sony', mount: 'E', id: 'ad200bb', name: 'Godox AD200Pro (tête bare bulb + réflecteur)', short: 'AD200Pro', gn: 60, sys: 'godox', led: true, hss: true },
  { id: 'luxjr', name: 'Godox Lux Junior (rétro, manuel)', short: 'Lux Junior', gn: 12, sys: 'other', hss: false },
  { brand: 'Sony', id: 'f60rm2', name: 'Sony HVL-F60RM2', short: 'F60RM2', gn: 60, zRef: 200, zMin: 20, zMax: 200, sys: 'sony', hss: true },
  { brand: 'Sony', id: 'f46rm', name: 'Sony HVL-F46RM / F46RMA', short: 'F46RM', gn: 46, zRef: 105, zMin: 24, zMax: 105, sys: 'sony', hss: true },
  { brand: 'Sony', id: 'f45rm', name: 'Sony HVL-F45RM', short: 'F45RM', gn: 45, zRef: 105, zMin: 24, zMax: 105, sys: 'sony', hss: true },
  { brand: 'Sony', id: 'f32m', name: 'Sony HVL-F32M', short: 'F32M', gn: 32, zRef: 105, zMin: 24, zMax: 105, sys: 'sony', hss: true },
  { brand: 'Sony', id: 'f28rm', name: 'Sony HVL-F28RM', short: 'F28RM', gn: 28, zRef: 50, zMin: 24, zMax: 50, sys: 'sony', hss: true },
  { brand: 'Sony', id: 'f20m', name: 'Sony HVL-F20M', short: 'F20M', gn: 20, zRef: 50, zMin: 27, zMax: 50, sys: 'sony', hss: false },
  { id: 'i40', name: 'Nissin i40', short: 'i40', gn: 40, zRef: 105, zMin: 24, zMax: 105, sys: 'nissin', led: true, hss: true },
  { id: 'i60a', name: 'Nissin i60A', short: 'i60A', gn: 60, zRef: 200, zMin: 24, zMax: 200, sys: 'nissin', led: true, hss: true },
  { id: 'di700a', name: 'Nissin Di700A', short: 'Di700A', gn: 54, zRef: 200, zMin: 24, zMax: 200, sys: 'nissin', hss: true },
  { brand: 'Canon', id: 'el1', name: 'Canon Speedlite EL-1', short: 'EL-1', gn: 60, zRef: 200, zMin: 24, zMax: 200, sys: 'canon', led: true, hss: true },
  { brand: 'Canon', id: 'el5', name: 'Canon Speedlite EL-5', short: 'EL-5', gn: 60, zRef: 200, zMin: 24, zMax: 200, sys: 'canon', led: true, hss: true },
  { brand: 'Canon', id: 'el100', name: 'Canon Speedlite EL-100', short: 'EL-100', gn: 26, zRef: 50, zMin: 24, zMax: 50, sys: 'canon', hss: true },
  { brand: 'Canon', id: 'c600', name: 'Canon Speedlite 600EX II-RT', short: '600EX II', gn: 60, zRef: 200, zMin: 20, zMax: 200, sys: 'canon', hss: true },
  { brand: 'Canon', id: 'c430', name: 'Canon Speedlite 430EX III-RT', short: '430EX III', gn: 43, zRef: 105, zMin: 24, zMax: 105, sys: 'canon', hss: true },
  { brand: 'Nikon', id: 'sb5000', name: 'Nikon SB-5000', short: 'SB-5000', gn: 34.5, zRef: 35, zMin: 24, zMax: 200, sys: 'nikon', hss: true },
  { brand: 'Nikon', id: 'sb700', name: 'Nikon SB-700', short: 'SB-700', gn: 28, zRef: 35, zMin: 24, zMax: 120, sys: 'nikon', hss: true },
  { brand: 'Nikon', id: 'sb500', name: 'Nikon SB-500', short: 'SB-500', gn: 24, sys: 'nikon', led: true, hss: true },
  { brand: 'Fujifilm', id: 'ef60', name: 'Fujifilm EF-60', short: 'EF-60', gn: 60, zRef: 200, zMin: 24, zMax: 200, sys: 'fuji', hss: true },
  { brand: 'Fujifilm', id: 'efx500', name: 'Fujifilm EF-X500', short: 'EF-X500', gn: 50, zRef: 105, zMin: 24, zMax: 105, sys: 'fuji', led: true, hss: true },
  { brand: 'Panasonic', id: 'fl580l', name: 'Panasonic DMW-FL580L', short: 'FL580L', gn: 58, zRef: 105, zMin: 24, zMax: 105, sys: 'pana', led: true, hss: true },
  { brand: 'Panasonic', id: 'fl360l', name: 'Panasonic DMW-FL360L', short: 'FL360L', gn: 36, zRef: 105, zMin: 24, zMax: 105, sys: 'pana', hss: true },
  { brand: 'Panasonic', id: 'fl200l', name: 'Panasonic DMW-FL200L', short: 'FL200L', gn: 20, sys: 'pana', hss: false },
  { brand: 'OM System', id: 'fl700wr', name: 'OM System FL-700WR', short: 'FL-700WR', gn: 42, zRef: 150, zMin: 24, zMax: 150, sys: 'om', led: true, hss: true },
  { brand: 'Sigma', id: 'ef630', name: 'Sigma EF-630', short: 'EF-630', gn: 63, zRef: 200, zMin: 24, zMax: 200, sys: 'other', hss: true },
  { brand: 'Fujifilm', id: 'efx8', name: 'Fujifilm EF-X8 (petit flash fourni)', short: 'EF-X8', gn: 8, sys: 'fuji', hss: false },
  { brand: 'Pentax', id: 'af540', name: 'Pentax AF540FGZ II', short: 'AF540FGZ II', gn: 54, zRef: 85, zMin: 24, zMax: 85, sys: 'other', hss: true },
  { brand: 'Pentax', id: 'af360', name: 'Pentax AF360FGZ II', short: 'AF360FGZ II', gn: 36, zRef: 85, zMin: 24, zMax: 85, sys: 'other', hss: true },
  { brand: 'Nikon', id: 'sb300', name: 'Nikon SB-300', short: 'SB-300', gn: 18, sys: 'nikon', hss: false }
];
let FLASHES = FLASH_ALL;
// Flashs proposés pour un boîtier : ceux de sa marque + Godox, Nissin… (et son flash intégré s'il en a un)
function flashesFor(b) {
  const brand = (b && b.brand) || 'Sony';
  const godoxTTL = ['it32', 'tt350s', 'v350s', 'tt685s', 'v860iii', 'v1', 'v1pro'];
  const list = b && b.noShoe ? [] : FLASH_ALL.filter(f => (!f.brand || f.brand === brand || brand === 'Autre') && !((brand === 'Sigma' || brand === 'Leica' || brand === 'Ricoh' || brand === 'Hasselblad') && (godoxTTL.includes(f.id) || f.sys === 'nissin')));
  if (b && b.flashGN) list.push({ id: 'builtin', name: 'Flash intégré (' + (b.short || b.name) + ')', short: 'flash intégré', gn: b.flashGN, sys: 'builtin', hss: false });
  return list;
}

// Menu déroulant de la base d'objectifs, groupé par marque et format
function lensOptionsHTML(placeholder, body) {
  const groups = {}; body = body || (typeof BODY !== 'undefined' ? BODY : null);
  const own = (body && body.brand) || 'Sony';
  LENS_DB.forEach((l, i) => {
    if (!lensFits(l, body)) return;
    const brand = l.name.split(' ')[0];
    const ad = lensFits(l, body) === 'adapt';
    const key = (/^(OM|Olympus)$/.test(brand) ? 'OM System' : brand) + (l.fmt === 'ff' ? ' · plein format' : l.fmt === 'mft' ? ' · Micro 4/3' : l.fmt === 'mf' ? ' · moyen format' : ' · APS-C') + (l.mf ? ' (manuels)' : '') + (ad ? ' · avec ' + ADAPT[body.mount][1] : '');
    (groups[key] = groups[key] || []).push(`<option value="${i}">${l.name}</option>`);
  });
  const rank = k => (k.includes('plein format') ? 100 : 0) + (k.startsWith(own) ? 0 : 1) + (k.includes('manuels') ? 50 : 0) + (k.includes(' avec ') ? 300 : 0);
  const keys = Object.keys(groups).sort((x, y) => rank(x) - rank(y) || x.localeCompare(y));
  return `<option value="">${placeholder}</option>` + keys.map(k => `<optgroup label="${k}">${groups[k].join('')}</optgroup>`).join('');
}
