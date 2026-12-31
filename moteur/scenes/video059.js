// 059 « Et si chaque pays avait la taille de ses francophones ? » (01/01/2027 19 h). Voix : piste 164, départ coupé à 1,4 s (videos/059/mix.py).
// Surface ∝ francophones (OIF 2022), densité de référence 4 francophones/km² (sans plafond : les rapports de surface restent exacts,
// ex. Belgique / Canada = 8,8 / 11,1 = 0,8). Pays sans estimation de l'OIF : rétrécissent jusqu'à 0 (dit dans le commentaire épinglé).
import { G, scene, camera, composer, clamp, ease, face, win, makeCam, applyCam, overlay, captions, pop, pill, viewOffset, ringAt } from './lib.js';
import { buildCarto, drawCarto, tagAt, bars } from './carto.js';
G.setAutoSpin(0); viewOffset(-40);
const DATA = await fetch('/data/cartes-0101.json').then((r) => r.json());
const X = overlay('✓ Francophones : OIF, Observatoire de la langue française, estimation 2022 (via Université Laval, CEFAN) · Contours : Natural Earth · Image : NASA Earth Observatory');
await Promise.all(['900 20px Archivo', '700 12px Grotesk', '600 11px Inter'].map((x) => document.fonts.load(x)));
document.getElementById('src').style.top = '850px';
const DUR = 20.4, REF = 4;
const EU = (c) => c.centroid[0] > -12 && c.centroid[0] < 32 && c.centroid[1] > 36 && c.centroid[1] < 71;
const AFR = (c) => c.centroid[0] > -20 && c.centroid[0] < 52 && c.centroid[1] > -36 && c.centroid[1] < 36;
const COL = { '840': '#8EC5EA', '124': '#E8A0A0', '056': '#FFD166', '012': '#FF8A3D', '504': '#FF8A3D', '180': '#FF4F1F', '250': '#F3EEE3' };
const timing = (c) => {
  const col = COL[c.id] || '#D9CDB4';
  if (c.id === '840') return { t0: 0.15, du: 2.3, col };
  if (c.id === '124') return { t0: 4.4, du: 2.4, col };
  if (c.id === '056') return { t0: 5.6, du: 1.8, col };
  if (c.id === '012') return { t0: 9.1, du: 1.4, col };
  if (c.id === '504') return { t0: 9.6, du: 1.2, col };
  if (c.id === '180') return { t0: 11.6, du: 1.8, col };
  if (c.id === '250') return { t0: 14.0, du: 1.6, col };
  if (EU(c)) return { t0: 6.0, du: 2.2, col };
  if (AFR(c)) return { t0: 7.6, du: 1.8, col };
  return { t0: 0.5 + ((c.centroid[0] + 180) % 360) / 360 * 2.2, du: 2.8, col }; };
const LIST = buildCarto({ value: (id) => DATA.franco[id] ?? 0, unit: 1 / REF, timing });

const unwrap = (() => { let p = null; return (l) => { if (p !== null) { while (l - p > 180) l -= 360; while (l - p < -180) l += 360; } p = l; return l; }; })();
const US0 = face(unwrap(-102), 38), US = face(unwrap(-98), 42), CA = face(unwrap(-92), 56), AT = face(unwrap(-38), 50), EA = face(unwrap(6), 34), NA = face(unwrap(1), 31), CAF = face(unwrap(18), 6), CD = face(unwrap(22), -2), PB = face(unwrap(9), 38), END = face(unwrap(6), 38);
const cam = makeCam([
  { t: 0, ...US0, d: 5.0, p: 0.02, y: -1.35 }, { t: 1.8, ...US0, d: 2.7, p: 0.18, y: -0.3 }, { t: 3.6, ...US, d: 2.35, p: 0.3, y: 0.2 }, { t: 5.2, ...CA, d: 2.6, p: 0.2, y: -0.1 },
  { t: 6.7, ...AT, d: 3.3, p: 0.05, y: -0.3 }, { t: 8.0, ...EA, d: 2.8, p: 0.14, y: 0.3 }, { t: 10.3, ...NA, d: 2.45, p: 0.3, y: -0.15 },
  { t: 11.8, ...CAF, d: 2.75, p: 0.18, y: -0.3 }, { t: 13.0, ...CD, d: 2.15, p: 0.4, y: 0.35 }, { t: 14.3, ...CD, d: 2.5, p: 0.28, y: -0.35 }, { t: 15.6, ...PB, d: 3.55, p: 0.06, y: 0.0 }, { t: 17.9, ...PB, d: 3.05, p: 0.16, y: 0.5 }, { t: DUR, ...END, d: 3.7, p: 0.04, y: -0.45 },
]);
const T = { usa: 3.8, belgique: 5.3, canada: 6.88, afrique: 9.0, geants: 10.46, congo: 12.0, deuxieme: 13.18, france: 15.42, teaser: 16.4 };

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  X.fillStyle = `rgba(4,10,22,${0.15 + 0.3 * ease(t / 2.2)})`; X.fillRect(0, 0, innerWidth, innerHeight);
  drawCarto(X, LIST, t, { glowOf: (o, tt) => (o.id === '180' && tt > T.congo) || (o.id === '056' && tt > T.canada - 0.3 && tt < 8.6) ? 0.6 + 0.3 * Math.sin(tt * 5) : 0 });
  { const a = win(t, -1, 4.6, 0.1, 0.4); if (a > 0) pill(X, innerWidth / 2, 292, 'francophones = ceux qui parlent français', 'rgba(12,14,20,.85)', '#F3EEE3', 12, 1, a); }
  tagAt(X, [-98, 39], 'États-Unis · 2,2 M', win(t, 1.0, 4.7, 0.4, 0.4));
  tagAt(X, [-100, 58], 'Canada · 11,1 M', win(t, 4.6, 7.0, 0.3, 0.4));
  tagAt(X, [4.5, 50.6], 'Belgique · 8,8 M', win(t, 7.0, 9.0, 0.3, 0.4), { col: '#151515', fg: '#FFD166' });
  bars(X, t, win(t, 5.3, 8.7, 0.3, 0.4), 'FRANCOPHONES (OIF 2022)', [['Canada', 11.06, '11,1 M', '#E8A0A0'], ['Belgique', 8.82, '8,8 M', '#FFD166']], 5.4, 12);
  if (t > T.canada) pill(X, innerWidth / 2, 700, 'presque la même taille', '#FF4F1F', '#fff', 15, pop(t - T.canada) || 1, win(t, T.canada, 8.7, 0.1, 0.4));
  tagAt(X, [2.6, 28], 'Algérie · 14,9 M', win(t, 9.2, 11.5, 0.3, 0.4));
  tagAt(X, [-6.5, 31.8], 'Maroc · 13,5 M', win(t, 9.8, 11.5, 0.3, 0.4), { dy: 34 });
  if (t > T.congo - 0.05) tagAt(X, [23.6, -2.9], 'RD Congo (Kinshasa) · 48,9 M', win(t, T.congo - 0.05, 16.3, 0.1, 0.4), { col: '#FF4F1F', size: 14, sc: pop(t - T.congo) || 1 });
  bars(X, t, win(t, 13.1, 16.3, 0.3, 0.4), 'FRANCOPHONES (OIF 2022)', [['France', 66.4, '66,4 M · 1er', '#F3EEE3'], ['RD Congo', 48.9, '48,9 M · 2e', '#FF4F1F']], 13.2, 70);
  if (t > T.france) tagAt(X, [2.5, 46.5], 'France · 1re', win(t, T.france - 0.1, 17.4, 0.1, 0.4), { col: '#F3EEE3', fg: '#151515', size: 15, dy: 40 });
  if (t > 16.6) [[-95, 40], [10, 50], [105, 35], [138, 36], [-45, -10], [45, 25]].forEach((c, k) => ringAt(X, c, ((t - 16.6 - k * 0.28) % 1.6) / 1.6, '#FFD166', 70, 2.5));
  if (t > 16.9) pill(X, innerWidth / 2, 780, 'Demain midi · la carte de la richesse', 'rgba(21,21,21,.9)', '#F3EEE3', 16, pop(t - 19.44) || 1, clamp((t - 16.9) / 0.5));
}
const cap = captions([
  { t: 0, html: 'Et si chaque pays avait la taille de ses <em>francophones</em> ?', instant: true },
  { t: 3.14, html: 'Les <em>États-Unis</em> disparaissent presque.', step: 0.26 },
  { t: 5.2, html: 'La <em>Belgique</em> devient presque aussi grande que le Canada.', step: 0.2 },
  { t: 7.64, html: 'Mais attends de voir l\u2019<em>Afrique</em>.', step: 0.22 },
  { t: 9.2, html: 'L\u2019Algérie et le Maroc deviennent <em>géants</em>.', step: 0.24 },
  { t: 11.22, html: 'Et le plus fou, c\u2019est le <em>Congo-Kinshasa</em> : deuxième pays francophone du monde, juste derrière la France.', step: 0.22 },
  { t: T.teaser, html: 'Demain midi : la carte du monde si chaque pays avait la taille de sa <em>richesse</em>.', step: 0.2, end: DUR - 0.1 },
]);
window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0; cap(t); document.getElementById('src').style.opacity = clamp((t - 16.6) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
