// 058 « Et si chaque pays avait la taille de sa population en 2100 ? » (01/01/2027 16 h 30). Voix : piste 163, départ coupé à 1,4 s (videos/058/mix.py).
// Départ = la carte de 051 (population 2025, surface ∝ habitants, densité de référence du Bangladesh), arrivée = projections 2100 de l'ONU (scénario moyen).
import { G, scene, camera, composer, clamp, ease, easeOut, lerp, face, win, makeCam, applyCam, overlay, captions, pop, pill, viewOffset, ringAt } from './lib.js';
import { buildCarto, drawCarto, tagAt, bars } from './carto.js';
G.setAutoSpin(0); viewOffset(-40);
const DATA = await fetch('/data/cartes-0101.json').then((r) => r.json());
const X = overlay('✓ ONU, World Population Prospects 2024, scénario moyen (via Our World in Data) · Contours : Natural Earth · Image : NASA Earth Observatory');
await Promise.all(['900 20px Archivo', '700 12px Grotesk', '600 11px Inter'].map((x) => document.fonts.load(x)));
document.getElementById('src').style.top = '850px';
const DUR = 21.1, REF = 175.7e6 / 148460;
const AFR = (c) => c.centroid[0] > -20 && c.centroid[0] < 52 && c.centroid[1] > -36 && c.centroid[1] < 36 && !['682', '887', '512', '784', '634', '048', '414', '368', '364', '400', '376', '422', '760', '275', '792', '196', '300', '380', '724', '620', '470'].includes(c.id) && !(c.centroid[1] > 30 && c.centroid[0] > 30);
const timing = (c) => {
  if (c.id === '156') return { t0: 0.9, du: 3.6, col: '#F3D9A4' };
  if (c.id === '076') return { t0: 5.0, du: 1.9, col: '#BFE3B4' };
  if (c.id === '840') return { t0: 3.0, du: 6.0, col: '#8EC5EA' };
  if (c.id === '384') return { t0: 8.6, du: 1.1, col: '#FF8A3D' };
  if (c.id === '566') return { t0: 10.2, du: 1.5, col: '#FFB08A' };
  if (c.id === '180') return { t0: 12.7, du: 2.3, col: '#FF4F1F' };
  if (AFR(c)) return { t0: 7.0, du: 2.2, col: '#F0C9A0' };
  return { t0: 1.0 + ((c.centroid[0] + 180) % 360) / 360 * 2.2, du: 3.2, col: '#EFE6D2' }; };
const LIST = buildCarto({ value: (id) => DATA.pop2100[id] ?? null, value0: (id) => DATA.pop2025[id] ?? null, unit: 1 / REF, cap: 1.4, timing });

const unwrap = (() => { let p = null; return (l) => { if (p !== null) { while (l - p > 180) l -= 360; while (l - p < -180) l += 360; } p = l; return l; }; })();
const CN0 = face(unwrap(108), 26), CN = face(unwrap(104), 33), MID = face(unwrap(30), 5), BR = face(unwrap(-52), -12), AF = face(unwrap(15), 6), WA = face(unwrap(0), 8), AF2 = face(unwrap(12), 4), CD = face(unwrap(22), -2), CD2 = face(unwrap(24), -4), EU = face(unwrap(10), 22), END = face(unwrap(4), 26);
const cam = makeCam([
  { t: 0, ...CN0, d: 4.8, p: 0.03, y: -1.3 }, { t: 1.8, ...CN0, d: 2.5, p: 0.2, y: -0.2 }, { t: 3.8, ...CN, d: 2.3, p: 0.32, y: 0.15 }, { t: 5.0, ...MID, d: 3.5, p: 0.05, y: 0.0 }, { t: 6.4, ...BR, d: 2.45, p: 0.22, y: -0.2 },
  { t: 8.0, ...AF, d: 2.8, p: 0.12, y: -0.25 }, { t: 9.7, ...WA, d: 1.9, p: 0.42, y: 0.45 }, { t: 10.8, ...WA, d: 2.2, p: 0.3, y: -0.2 }, { t: 11.9, ...AF2, d: 2.6, p: 0.2, y: -0.45 },
  { t: 13.6, ...CD, d: 2.0, p: 0.42, y: -0.1 }, { t: 15.0, ...CD2, d: 2.3, p: 0.3, y: 0.55 }, { t: 16.5, ...CD, d: 1.85, p: 0.5, y: -0.35 }, { t: 18.4, ...EU, d: 2.9, p: 0.12, y: 0.0 }, { t: DUR, ...END, d: 3.2, p: 0.06, y: -0.1 },
]);
const T = { an: 2.76, chine: 4.0, bresil: 5.9, afrique: 8.0, triple: 9.6, nigeria: 10.66, usa: 11.64, congo: 13.38, quatre: 14.78, teaser: 17.04 };

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  X.fillStyle = `rgba(4,10,22,${0.15 + 0.3 * ease(t / 1.6)})`; X.fillRect(0, 0, innerWidth, innerHeight);
  drawCarto(X, LIST, t, { pre: { t0: 0.0, du: 1.2 }, glowOf: (o, tt) => (o.id === '180' && tt > T.congo) || (o.id === '384' && tt > T.triple - 0.3 && tt < 12) ? 0.6 + 0.3 * Math.sin(tt * 5) : 0 });
  // année qui défile de 2025 à 2100 (image 0 : 2025 déjà affiché)
  { const k = ease((t - 0.2) / 2.56), yr = Math.round(lerp(2025, 2100, k)); const a = win(t, -1, 7.0, 0.1, 0.5);
    if (a > 0) pill(X, innerWidth / 2, 335, String(yr), yr === 2100 ? '#FF4F1F' : 'rgba(12,14,20,.88)', '#fff', 26, yr === 2100 ? pop(t - T.an) || 1 : 1, a); }
  ringAt(X, [104, 34], (t - 4.0) / 1.0, '#F3D9A4', 70, 2.5); ringAt(X, [-52, -10], (t - 5.9) / 1.0, '#BFE3B4', 60, 2.5); ringAt(X, [-5.5, 7.6], (t - 9.6) / 1.0, '#FF8A3D', 60, 3); ringAt(X, [8, 9.6], (t - 10.66) / 1.0, '#FFB08A', 60, 3);
  if (t > T.congo && t < 17) ringAt(X, [23.6, -2.9], ((t - T.congo) % 1.2) / 1.2, '#FF4F1F', 80, 3);
  tagAt(X, [101, 31], 'Chine · 1,42 milliard → 633 M', win(t, 1.6, 4.6, 0.4, 0.4));
  tagAt(X, [-52, -10], 'Brésil · 213 → 163 M', win(t, 5.6, 7.6, 0.3, 0.4));
  if (t > T.triple - 0.05) tagAt(X, [-5.5, 7.6], 'Côte d\u2019Ivoire · 33 → 104 M', win(t, T.triple - 0.05, 12.0, 0.1, 0.4), { col: '#FF4F1F', sc: pop(t - T.triple) || 1, dy: -48 });
  tagAt(X, [8, 9.6], 'Nigeria · 477 M', win(t, 10.5, 13.0, 0.3, 0.4), { dy: 36 });
  bars(X, t, win(t, 10.9, 13.2, 0.3, 0.4), 'HABITANTS EN 2100 (ONU)', [['Nigeria', 477, '477 M', '#FFB08A'], ['États-Unis', 421, '421 M', '#8EC5EA']], 11.0, 480);
  if (t > T.congo - 0.05) tagAt(X, [23.6, -2.9], 'RD Congo (Kinshasa)', win(t, T.congo - 0.05, 17.2, 0.1, 0.4), { col: '#FF4F1F', size: 15 });
  bars(X, t, win(t, 13.5, 17.0, 0.3, 0.4), 'RD CONGO (KINSHASA) · HABITANTS', [['2025', 113, '113 M', '#F0C9A0'], ['2100', 431, '431 M', '#FF4F1F']], 13.7, 440);
  if (t > T.quatre) pill(X, innerWidth / 2, 700, '× 3,8', '#FF4F1F', '#fff', 22, pop(t - T.quatre) || 1, win(t, T.quatre, 17.1, 0.1, 0.4));
  if (t > 17.6) pill(X, innerWidth / 2, 780, 'Ce soir · la carte des francophones', 'rgba(21,21,21,.9)', '#F3EEE3', 16, pop(t - 20.8) || 1, clamp((t - 17.6) / 0.5));
}
const cap = captions([
  { t: 0, html: 'Et si chaque pays avait la taille de sa population en <em>2100</em> ?', instant: true },
  { t: 3.84, html: 'La <em>Chine</em> fond de plus de la moitié.', step: 0.22 },
  { t: 5.74, html: 'Le <em>Brésil</em> rétrécit.', step: 0.3 },
  { t: 7.36, html: 'Mais attends de voir l\u2019<em>Afrique</em>.', step: 0.22 },
  { t: 8.88, html: 'La Côte d\u2019Ivoire <em>triple</em>.', step: 0.2 },
  { t: 10.52, html: 'Le <em>Nigeria</em> dépasse les États-Unis.', step: 0.24 },
  { t: 12.44, html: 'Et le plus fou, c\u2019est le <em>Congo-Kinshasa</em> : presque quatre fois plus peuplé qu\u2019aujourd\u2019hui.', step: 0.24 },
  { t: T.teaser, html: 'Ce soir : la carte du monde si chaque pays avait la taille de ses <em>francophones</em>.', step: 0.2, end: DUR - 0.1 },
]);
window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0; cap(t); document.getElementById('src').style.opacity = clamp((t - 17.4) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
