// 062 « Et si chaque pays avait la taille de son nom ? » (02/01/2027 16 h 30). Voix : piste 169, départ coupé à 1,9 s (videos/062/mix.py).
// Surface ∝ nombre de lettres du nom français court (data/noms-fr.json, 195 pays) : 1 lettre = 40 000 km². Carte qui se transforme dès l'image 0.
import { G, scene, camera, composer, clamp, ease, lerp, face, win, makeCam, applyCam, overlay, captions, pop, pill, viewOffset, ringAt } from './lib.js';
import { buildCarto, drawCarto, loadFlagsNum, tagAt } from './carto.js';
G.setAutoSpin(0); viewOffset(-40);
const NOMS = await fetch('/data/noms-fr.json').then((r) => r.json());
const X = overlay('✓ Noms français : Commission nationale de toponymie (CNIG, 2025) · ONU (UNGEGN) · lettres sans espaces ni traits d\u2019union · Contours : Natural Earth · Image : NASA Earth Observatory');
const FLAGS = await loadFlagsNum();
await Promise.all(['900 20px Archivo', '700 12px Grotesk', '600 11px Inter'].map((x) => document.fonts.load(x)));
document.getElementById('src').style.top = '850px';
const DUR = 20.6, UNIT = 40000;
const T = { russie: 2.58, retrecit: 3.04, france: 4.50, chine: 5.06, petite: 5.82, mais: 6.50, belgique: 7.30, grande: 8.52, fou: 10.14, caraibes: 12.06, geant: 13.14, svg: 13.74, teaser: 16.10 };
const CARIB = (c) => c.centroid[0] > -90 && c.centroid[0] < -58 && c.centroid[1] > 9 && c.centroid[1] < 27;
const timing = (c) => {
  if (c.id === '643') return { t0: 0.0, du: 3.6, col: '#8EC5EA' };
  if (c.id === '250') return { t0: 2.0, du: 2.6, col: '#FF4F1F' };
  if (c.id === '156') return { t0: 4.8, du: 1.3, col: '#F2B766' };
  if (c.id === '056') return { t0: 7.7, du: 1.3, col: '#FFD23F' };
  if (c.id === '670') return { t0: 11.3, du: 2.0, col: '#7BE495' };
  if (CARIB(c)) return { t0: 11.2, du: 2.0, col: '#EFE6D2' };
  return { t0: 0.2 + ((c.centroid[0] + 180) % 360) / 360 * 2.2, du: 2.6, col: '#EFE6D2' }; };
const LIST0 = buildCarto({ value: (id) => (NOMS[id] ? NOMS[id][1] : null), unit: UNIT, timing });
const TOP = ['643', '156', '250', '056', '670']; // pays du récit dessinés par-dessus
const LIST = [...LIST0.filter((o) => !TOP.includes(o.id)), ...TOP.flatMap((id) => LIST0.filter((o) => o.id === id))];

const unwrap = (() => { let p = null; return (l) => { if (p !== null) { while (l - p > 180) l -= 360; while (l - p < -180) l += 360; } p = l; return l; }; })();
const EA0 = face(unwrap(62), 52), EA = face(unwrap(50), 57), CN = face(unwrap(98), 36), BE = face(unwrap(5), 48), CAR = face(unwrap(-66), 17), PAC = face(unwrap(-140), 6);
const cam = makeCam([
  { t: 0, ...EA0, d: 3.8, p: 0.02, y: -1.1 }, { t: 2.0, ...EA0, d: 2.95, p: 0.2, y: -0.15 }, { t: 4.2, ...EA, d: 3.5, p: 0.08, y: 0.1 },
  { t: 5.7, ...CN, d: 2.7, p: 0.2, y: 0.25 }, { t: 7.5, ...BE, d: 2.05, p: 0.36, y: -0.1 }, { t: 9.8, ...BE, d: 2.3, p: 0.26, y: 0.2 },
  { t: 12.0, ...CAR, d: 2.5, p: 0.16, y: -0.15 }, { t: 14.0, ...CAR, d: 2.05, p: 0.34, y: 0.1 }, { t: 15.9, ...CAR, d: 2.25, p: 0.24, y: -0.1 },
  { t: DUR, ...PAC, d: 3.3, p: 0.06, y: 0.0 },
]);
const dimFrom = (W) => (o, t) => { let d = 0; for (const [a, b, S] of W) { const w = win(t, a, b, 0.4, 0.4); if (w > 0 && !S.has(o.id)) d = Math.max(d, w); } return d; };
const dimOf = dimFrom([[2.4, 5.0, new Set(['643', '250'])], [5.0, 6.5, new Set(['156'])], [6.5, 10.1, new Set(['056', '250', '756', '012', '504'])], [10.1, 16.1, new Set(['670'])]]);
const glowOf = (o, t) => (o.id === '056' && t > T.grande - 0.3 && t < 10.5) || (o.id === '670' && t > T.geant - 0.4) ? 0.6 + 0.3 * Math.sin(t * 5) : 0;

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  X.fillStyle = 'rgba(4,10,22,.12)'; X.fillRect(0, 0, innerWidth, innerHeight);
  drawCarto(X, LIST, t, { glowOf, dimOf, flags: FLAGS, colOf: (o) => (o.id === '250' && o.ctr[0] < -20 ? '#EFE6D2' : o.col) });
  pill(X, innerWidth / 2, 335, '1 lettre = la même surface', 'rgba(12,14,20,.88)', '#F3EEE3', 17, 1, win(t, -1, 2.6, 0.1, 0.4));
  ringAt(X, [92, 62], (t - T.retrecit) / 1.0, '#8EC5EA', 80, 3); ringAt(X, [2.5, 46.6], (t - T.france) / 0.9, '#FF4F1F', 50, 3);
  tagAt(X, [86, 60], 'Russie · 6 lettres', win(t, 0.8, 5.0, 0.3, 0.4), { size: 15 });
  tagAt(X, [2.5, 46.6], 'France · 6 lettres', win(t, 3.4, 10.0, 0.3, 0.4), { col: '#FF4F1F', size: 14, dy: 34 });
  if (t > T.france) pill(X, innerWidth / 2, 700, '6 = 6', '#FF4F1F', '#fff', 24, pop(t - T.france) || 1, win(t, T.france, 5.6, 0.1, 0.3));
  ringAt(X, [104, 35], (t - T.petite) / 0.9, '#F2B766', 60, 3); tagAt(X, [104, 35], 'Chine · 5 lettres', win(t, 5.2, 7.2, 0.3, 0.4), { size: 14 });
  // pays de notre public dans la vue Europe
  tagAt(X, [8.2, 46.8], 'Suisse · 6', win(t, 7.0, 10.2, 0.3, 0.4), { size: 12, dy: -32 }); tagAt(X, [3, 30], 'Algérie · 7', win(t, 7.1, 10.2, 0.3, 0.4), { size: 12 });
  tagAt(X, [-6, 32], 'Maroc · 5', win(t, 7.2, 10.2, 0.3, 0.4), { size: 12, dy: 30 });
  if (t > T.belgique) tagAt(X, [4.6, 50.6], 'Belgique · 8 lettres', win(t, T.belgique, 10.6, 0.1, 0.4), { col: '#FFD23F', fg: '#151515', size: 16, sc: pop(t - T.grande) || 1, dy: -48 });
  if (t > T.caraibes - 0.3) ringAt(X, [-61.2, 13.2], ((t - T.caraibes + 0.3) % 1.3) / 1.3, '#7BE495', 70, 3);
  if (t > T.geant) pill(X, innerWidth / 2, 700, '27 lettres', '#7BE495', '#151515', 24, pop(t - T.geant) || 1, win(t, T.geant, 16.3, 0.1, 0.4));
  tagAt(X, [-61.2, 13.2], 'Saint-Vincent-et-les-Grenadines', win(t, T.svg - 0.1, 16.4, 0.3, 0.4), { col: '#7BE495', fg: '#151515', size: 15, dy: -64 });
  tagAt(X, [-61.2, 13.2], '389 km² en vrai', win(t, 14.6, 16.4, 0.3, 0.4), { size: 12, dy: 60 });
  if (t > 16.4) pill(X, innerWidth / 2, 780, 'Ce soir · le Pacifique', 'rgba(21,21,21,.9)', '#F3EEE3', 16, 1, clamp((t - 16.4) / 0.5));
}
const cap = captions([
  { t: 0, html: 'Et si chaque pays avait la taille de son <em>nom</em> ?', instant: true },
  { t: T.russie, html: 'La Russie rétrécit : pile la taille de la <em>France</em>.', step: 0.24 },
  { t: 4.96, html: 'La <em>Chine</em>, encore plus petite.', step: 0.24 },
  { t: T.mais, html: 'Mais attends de voir la <em>Belgique</em>.', step: 0.2 },
  { t: 7.74, html: 'La Belgique devient plus <em>grande</em> que la France.', step: 0.22 },
  { t: T.fou, html: 'Et le plus fou : un minuscule pays des Caraïbes devient un <em>géant</em>…', step: 0.22 },
  { t: T.svg - 0.1, html: '<em>Saint-Vincent-et-les-Grenadines</em>', step: 0.3 },
  { t: T.teaser, html: 'Ce soir : combien de pays tiennent dans le <em>Pacifique</em> ?', step: 0.24, end: DUR - 0.1 },
]);
window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0; cap(t); document.getElementById('src').style.opacity = clamp((t - 16.2) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
