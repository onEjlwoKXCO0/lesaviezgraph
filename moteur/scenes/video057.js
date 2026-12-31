// 057 « Et si chaque pays avait la taille de sa mer ? » (01/01/2027 14 h 30). Voix : piste 162, départ coupé à 0,9 s (videos/057/mix.py).
// Surface de chaque pays = sa zone économique exclusive (km²). Outre-mer français réparti par territoire ; pays sans mer : rétrécissent jusqu'à 0.
import { G, scene, camera, composer, clamp, ease, easeOut, face, win, makeCam, applyCam, overlay, captions, pop, pill, viewOffset, ringAt } from './lib.js';
import { buildCarto, drawCarto, tagAt, bars } from './carto.js';
G.setAutoSpin(0); viewOffset(-40);
const DATA = await fetch('/data/cartes-0101.json').then((r) => r.json());
const X = overlay('✓ ZEE par pays : Wikipédia, d\u2019après Sea Around Us · Outre-mer français par territoire : Wikipédia, d\u2019après maritimelimits.gouv.fr · Terres : CIA World Factbook · Image : NASA Earth Observatory');
await Promise.all(['900 20px Archivo', '700 12px Grotesk', '600 11px Inter'].map((x) => document.fonts.load(x)));
document.getElementById('src').style.top = '850px';
const DUR = 20.4;
// territoires dessinés à part (tableaux par territoire de Wikipédia, km²)
const EXTRA = { '304': 2184254, '234': 260995, '208': 105989, '630': 177685, '316': 221504, '016': 404391, '580': 749268, '850': 33744, '840': 11351000 - 1586592,
  '238': 550872, '060': 450370, '239': 1449532, '612': 836108, '654': 1641294, '086': 638568, '796': 154068, '136': 119137, '826': 773676,
  '540': 1364591, '258': 4793620, '876': 262563, '260': 1649341 };
const LANDLOCKED = '398 496 148 562 466 231 068 894 004 140 728 072 795 860 600 716 854 800 418 112 417 524 762 454 348 031 040 203 688 703 756 064 498 426 051 108 646 807 748 442 020 438 674 336'.split(' ');
const FR = ['250', '258', '540', '876', '260'], US = ['840', '630', '316', '016', '580', '850'];
const value = (id) => LANDLOCKED.includes(id) ? 0 : EXTRA[id] ?? DATA.zee[id] ?? null;
// France (id 250) : métropole et Corse, Caraïbes, Guyane, Réunion, Mayotte (+ îles Éparses voisines)
const frArea = {}; const frTag = (lo, la) => (lo > -7 && lo < 11 && la > 40 ? 'metro' : lo < -59 ? 'carib' : lo < -50 ? 'guy' : lo > 50 ? 'reu' : 'may');
const FRV = { metro: 371096, carib: 138440, guy: 131506, reu: 317356, may: 69238 + 634853 };
// deux passages : d'abord les surfaces par groupe, puis la part de chaque anneau
buildCarto({ value: () => 1, split: (id, ctr, area) => { if (id === '250') { const g = frTag(...ctr); frArea[g] = (frArea[g] || 0) + area; } return undefined; }, timing: () => ({ t0: 0, du: 1 }) });
const pacific = (c) => (c.centroid[0] > 125 || c.centroid[0] < -125) && Math.abs(c.centroid[1]) < 32 && !['840', '036', '554', '608', '360', '598', '392'].includes(c.id);
const timing = (c) => {
  if (c.id === '643') return { t0: 0.3, du: 3.6, col: '#8EC5EA' };
  if (LANDLOCKED.includes(c.id)) return { t0: 4.5, du: 1.3, col: '#EFE6D2' };
  if (c.id === '296') return { t0: 8.3, du: 2.1, col: '#FFB08A' };
  if (FR.includes(c.id)) return { t0: 12.2, du: 2.6, col: '#FF4F1F' };
  if (US.includes(c.id)) return { t0: 13.6, du: 1.8, col: '#8EC5EA' };
  if (pacific(c)) return { t0: 7.4, du: 2.6, col: '#EFE6D2' };
  return { t0: 0.8 + ((c.centroid[0] + 180) % 360) / 360 * 3.2, du: 3.2, col: '#EFE6D2' }; };
const LIST = buildCarto({ value, timing, split: (id, ctr, area) => (id === '250' ? FRV[frTag(...ctr)] * area / frArea[frTag(...ctr)] : undefined) });

// ── caméra : Russie → Asie centrale → Pacifique (Kiribati, Polynésie, Nouvelle-Calédonie, Hawaï) → recul ──
const unwrap = (() => { let p = null; return (l) => { if (p !== null) { while (l - p > 180) l -= 360; while (l - p < -180) l += 360; } p = l; return l; }; })();
const RU0 = face(unwrap(80), 52), RU = face(unwrap(92), 60), KZ = face(unwrap(70), 45), MID = face(unwrap(125), 20), KI = face(unwrap(-176), 0), KI2 = face(unwrap(-170), -4), SP = face(unwrap(-168), -2), SP2 = face(unwrap(-165), 1), END = face(unwrap(-150), 5);
const cam = makeCam([
  { t: 0, ...RU0, d: 3.1, p: 0.05, y: -0.6 }, { t: 2.8, ...RU, d: 2.6, p: 0.24, y: -0.1 }, { t: 4.6, ...KZ, d: 2.4, p: 0.3, y: 0.2 },
  { t: 6.5, ...MID, d: 3.0, p: 0.1, y: 0.0 }, { t: 8.4, ...KI, d: 2.75, p: 0.18, y: -0.2 }, { t: 10.8, ...KI2, d: 2.45, p: 0.32, y: 0.2 },
  { t: 12.6, ...SP, d: 3.15, p: 0.1, y: -0.12 }, { t: 14.5, ...SP2, d: 2.8, p: 0.26, y: -0.32 }, { t: 16.6, ...SP, d: 3.0, p: 0.18, y: 0.3 }, { t: DUR, ...END, d: 3.6, p: 0.05, y: 0.1 },
]);
const T = { russie: 2.82, sansmer: 5.4, pacifique: 7.28, kiribati: 8.68, geantes: 10.18, france: 12.02, iles: 13.02, usa: 14.8, place: 15.84, teaser: 17.14 };

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  X.fillStyle = `rgba(4,10,22,${0.25 + 0.45 * ease(t / 2.2)})`; X.fillRect(0, 0, innerWidth, innerHeight);
  drawCarto(X, LIST, t, { glowOf: (o, tt) => (o.id === '296' && tt > T.kiribati) || (FR.includes(o.id) && tt > T.iles) ? 0.6 + 0.3 * Math.sin(tt * 5) : 0 });
  // image 0 : ce que veut dire « sa mer »
  { const a = win(t, -1, 4.4, 0.1, 0.4); if (a > 0) pill(X, innerWidth / 2, 252, 'sa mer = la zone maritime qu\u2019il possède (ZEE)', 'rgba(12,14,20,.85)', '#F3EEE3', 12, 1, a); }
  tagAt(X, [96, 62], 'Russie · 17,1 → 7,6 M km²', win(t, 1.0, 4.4, 0.4, 0.4));
  tagAt(X, [67, 48], 'Kazakhstan · 0 km² de mer', win(t, 4.9, 6.7, 0.3, 0.4), { col: '#151515', fg: '#FFB08A' });
  tagAt(X, [103, 46], 'Mongolie · 0', win(t, 5.3, 6.7, 0.3, 0.4), { size: 11 });
  tagAt(X, [-171, 0], 'Kiribati · 811 km² de terres', win(t, 7.9, 10.1, 0.4, 0.2));
  if (t > T.geantes - 0.05) tagAt(X, [-171, 0], 'Kiribati · 3,4 M km² de mer', win(t, T.geantes - 0.05, 12.4, 0.1, 0.4), { col: '#FF4F1F', size: 15, sc: pop(t - T.geantes) || 1 });
  if (t > 8.4 && t < 11.6) [[-157, 2], [-172, -3], [173, 1.5]].forEach((c, k) => ringAt(X, c, ((t - 8.4 - k * 0.35) % 1.3) / 1.3, '#FFB08A', 60, 2.5));
  if (t > 12.6 && t < 16.8) [[-146, -17], [166, -21], [-176, -13.5], [-140, -10], [-151, -16]].forEach((c, k) => ringAt(X, c, ((t - 12.6 - k * 0.3) % 1.4) / 1.4, '#FF8A5B', 70, 2.5));
  tagAt(X, [-146, -17], 'Polynésie · France', win(t, 12.9, 17.0, 0.3, 0.4), { col: '#FF4F1F' });
  tagAt(X, [166, -21], 'Nouvelle-Calédonie · France', win(t, 13.3, 17.0, 0.3, 0.4), { col: '#FF4F1F', size: 12 });
  tagAt(X, [-170.7, -14.3], 'Samoa américaines · États-Unis', win(t, 14.6, 17.0, 0.3, 0.4), { col: '#2F6E99', size: 12, dy: 34 });
  bars(X, t, win(t, 13.9, 17.3, 0.35, 0.4), 'SA MER (zone économique exclusive)', [['France', 11.0, '10,2 à 11,7 M km²', '#FF4F1F', [10.19, 11.69]], ['États-Unis', 11.35, '11,4 M km²', '#8EC5EA']], 14.1, 12);
  if (t > T.place) pill(X, innerWidth / 2, 700, 'la 1re place se joue entre les deux', '#FF4F1F', '#fff', 15, pop(t - T.place) || 1, win(t, T.place, 17.3, 0.1, 0.4));
  if (t > 17.6) pill(X, innerWidth / 2, 780, 'Cet après-midi · la carte en 2100', 'rgba(21,21,21,.9)', '#F3EEE3', 16, pop(t - 19.2) || 1, clamp((t - 17.6) / 0.5));
}
const cap = captions([
  { t: 0, html: 'Et si chaque pays avait la taille de sa <em>mer</em> ?', instant: true },
  { t: 2.72, html: 'La <em>Russie</em> fond de plus de la moitié.', step: 0.22 },
  { t: 4.68, html: 'Les pays sans mer <em>disparaissent</em>.', step: 0.24 },
  { t: 6.56, html: 'Mais attends de voir le <em>Pacifique</em>.', step: 0.22 },
  { t: 8.2, html: 'Les îles de <em>Kiribati</em>, minuscules, deviennent géantes.', step: 0.3 },
  { t: 11.18, html: 'Et le plus fou, c\u2019est la <em>France</em> : grâce à ses îles lointaines, elle rivalise avec les États-Unis pour la première place.', step: 0.2 },
  { t: T.teaser, html: 'Cet après-midi : la carte du monde en <em>2100</em>.', step: 0.3, end: DUR - 0.1 },
]);
window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0; cap(t); document.getElementById('src').style.opacity = clamp((t - 17.4) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
