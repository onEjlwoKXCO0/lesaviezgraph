// 060 « Et si chaque pays avait la taille de sa richesse ? » (02/01/2027 12 h 30). Voix : piste 166, départ coupé à 1,5 s (videos/060/mix.py).
// Surface ∝ PIB 2025 (Banque mondiale, dollars courants ; passé de 2024 à 2025 le 02/01 : la Russie repasse devant l'Italie, phrase « plus petite que l'Italie » coupée) : 1 milliard $ = 300 km². La carte se transforme dès l'image 0 (leçon : chute 3-6 s).
import { G, scene, camera, composer, clamp, ease, lerp, face, win, makeCam, applyCam, overlay, captions, pop, pill, viewOffset, ringAt } from './lib.js';
import { buildCarto, drawCarto, loadFlagsNum, tagAt, bars } from './carto.js';
G.setAutoSpin(0); viewOffset(-40);
const DATA = await fetch('/data/cartes-0101.json').then((r) => r.json());
const GDP = DATA.gdp2025;
const X = overlay('✓ PIB 2025 en dollars courants : Banque mondiale (NY.GDP.MKTP.CD) · FMI, World Economic Outlook · Contours : Natural Earth · Image : NASA Earth Observatory');
const FLAGS = await loadFlagsNum();
await Promise.all(['900 20px Archivo', '700 12px Grotesk', '600 11px Inter'].map((x) => document.fonts.load(x)));
document.getElementById('src').style.top = '850px';
const DUR = 19.1, UNIT = 300; // km² par milliard de dollars
const EU = new Set(['040', '056', '100', '191', '196', '203', '208', '233', '246', '250', '276', '300', '348', '372', '380', '428', '440', '442', '470', '528', '616', '620', '642', '703', '705', '724', '752']);
const T = { russie: 2.92, fond: 3.40, italie: 4.48, canada: 5.24, australie: 5.88, mais: 7.0, europe: 8.10, belgique: 8.90, grosse: 9.72, argentine: 10.34, fou: 11.28, usa: 12.32, gros: 13.44, ue: 14.30, teaser: 15.40 };
const timing = (c) => {
  if (c.id === '643') return { t0: 0.0, du: 3.6, col: '#F2B766' }; // Russie : fond dès l'image 0
    if (c.id === '124') return { t0: 4.1, du: 1.4, col: '#C9B6E4' };
  if (c.id === '036') return { t0: 4.9, du: 1.2, col: '#C9B6E4' };
  if (c.id === '056') return { t0: 8.5, du: 1.3, col: '#FFD23F' };
  if (c.id === '032') return { t0: 8.9, du: 1.4, col: '#8EC5EA' };
  if (c.id === '840') return { t0: 11.3, du: 2.2, col: '#FF4F1F' };
  if (EU.has(c.id)) return { t0: 0.3 + ((c.centroid[0] + 20) / 60) * 0.8, du: 2.6, col: '#EFE6D2', eu: true };
  return { t0: 0.2 + ((c.centroid[0] + 180) % 360) / 360 * 2.2, du: 2.6, col: '#EFE6D2' }; };
const LIST = buildCarto({ value: (id) => GDP[id] ?? null, unit: UNIT, timing });

const unwrap = (() => { let p = null; return (l) => { if (p !== null) { while (l - p > 180) l -= 360; while (l - p < -180) l += 360; } p = l; return l; }; })();
const RU0 = face(unwrap(60), 50), RU = face(unwrap(54), 54), CA = face(unwrap(-98), 56), AU = face(unwrap(134), -26), EU1 = face(unwrap(12), 48), BE = face(unwrap(4), 49), ATL = face(unwrap(-64), 42), FR = face(unwrap(2), 46);
const cam = makeCam([
  { t: 0, ...RU0, d: 3.8, p: 0.02, y: -1.1 }, { t: 2.0, ...RU0, d: 2.95, p: 0.2, y: -0.15 }, { t: 4.1, ...RU, d: 3.25, p: 0.14, y: 0.1 },
  { t: 5.3, ...CA, d: 2.9, p: 0.12, y: -0.1 }, { t: 6.3, ...AU, d: 2.8, p: 0.18, y: 0.2 }, { t: 8.0, ...EU1, d: 2.35, p: 0.28, y: -0.15 },
  { t: 9.3, ...BE, d: 1.85, p: 0.42, y: 0.2 }, { t: 10.9, ...BE, d: 2.1, p: 0.3, y: -0.2 }, { t: 12.5, ...ATL, d: 3.6, p: 0.1, y: 0.0 },
  { t: 15.2, ...ATL, d: 3.4, p: 0.16, y: 0.15 }, { t: DUR, ...FR, d: 2.1, p: 0.3, y: -0.1 },
]);
const dimFrom = (W) => (o, t) => { let d = 0; for (const [a, b, S] of W) { const w = win(t, a, b, 0.4, 0.4); if (w > 0 && !S.has(o.id)) d = Math.max(d, w); } return d; };
const AUDS = new Set(['056', '032', '250', '756', '012', '504']);
const dimOf = dimFrom([[2.6, 4.9, new Set(['643'])], [4.9, 7.0, new Set(['124', '036'])], [7.0, 8.8, EU], [8.8, 11.2, AUDS], [11.2, 15.4, new Set(['840', ...EU])]]);
const colOf = (o, t) => (o.eu && t > T.europe ? '#8EC5EA' : o.id === '840' && t < T.usa - 0.3 ? '#EFE6D2' : o.id === '056' && t < T.belgique - 0.3 ? (t > T.europe ? '#8EC5EA' : '#EFE6D2') : o.col);
const glowOf = (o, t) => (o.id === '056' && t > T.belgique && t < 10.5) || (o.id === '840' && t > T.usa && t < 15) ? 0.6 + 0.3 * Math.sin(t * 5) : (o.eu && t > T.europe && t < 9.0 ? 0.5 : 0);

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  X.fillStyle = 'rgba(4,10,22,.12)'; X.fillRect(0, 0, innerWidth, innerHeight);
  drawCarto(X, LIST, t, { colOf, glowOf, flags: FLAGS, dimOf });
  // règle du jeu visible dès l'image 0
  pill(X, innerWidth / 2, 335, 'richesse = tout ce que le pays produit en un an (PIB)', 'rgba(12,14,20,.88)', '#F3EEE3', 14, 1, win(t, -1, 2.9, 0.1, 0.4));
  ringAt(X, [90, 62], (t - T.fond) / 1.0, '#F2B766', 80, 3); 
  tagAt(X, [84, 60], 'Russie · 2 561 milliards $', win(t, 0.9, 4.9, 0.3, 0.4), { size: 14 });
  tagAt(X, [-100, 58], 'Canada · 2 321', win(t, 4.9, 6.6, 0.2, 0.3)); tagAt(X, [134, -25], 'Australie · 1 805', win(t, 5.6, 7.9, 0.2, 0.4));
  // jauge qui reste pendant le voyage Canada → Australie → Europe (retour utilisateur du 02/01 : « on n'a pas le temps de voir les nombres »)
  bars(X, t, win(t, 4.8, 8.6, 0.3, 0.4), 'PIB 2025 · MILLIARDS DE DOLLARS (BANQUE MONDIALE)', [['Russie', 2561, '2 561', '#F2B766'], ['Canada', 2321, '2 321', '#C9B6E4'], ['Australie', 1805, '1 805', '#C9B6E4']], 4.9, 2700);
  // pays de notre public, pendant la vue Europe
  tagAt(X, [2.5, 46.5], 'France · 3 380', win(t, 7.6, 10.9, 0.3, 0.4), { dy: 30, size: 12 }); tagAt(X, [8.2, 46.8], 'Suisse · 1 044', win(t, 7.8, 10.9, 0.3, 0.4), { dy: -34, size: 12 });
  tagAt(X, [3, 30], 'Algérie · 287', win(t, 7.9, 9.1, 0.3, 0.4), { size: 12 }); tagAt(X, [-6, 32], 'Maroc · 184', win(t, 8.0, 9.1, 0.3, 0.4), { dy: 30, size: 12 });
  if (t > T.belgique) tagAt(X, [4.6, 50.6], 'Belgique · 725', win(t, T.belgique, 11.4, 0.1, 0.4), { col: '#FFD23F', fg: '#151515', size: 16, sc: pop(t - T.grosse) || 1, dy: -46 });
  bars(X, t, win(t, 9.0, 11.5, 0.3, 0.4), 'PIB 2025 · MILLIARDS DE DOLLARS (BANQUE MONDIALE)', [['Belgique', 725, '725', '#FFD23F'], ['Argentine', 685, '685', '#8EC5EA']], 9.1, 760);
  if (t > T.usa) tagAt(X, [-98, 40], 'États-Unis · 30 770', win(t, T.usa, 15.5, 0.2, 0.4), { col: '#FF4F1F', size: 16 });
  if (t > T.ue) tagAt(X, [12, 50], 'Union européenne · 21 325', win(t, T.ue, 15.5, 0.2, 0.4), { col: '#8EC5EA', fg: '#151515', size: 14 });
  bars(X, t, win(t, 12.5, 15.5, 0.3, 0.4), 'PIB 2025 · MILLIARDS DE DOLLARS (BANQUE MONDIALE)', [['États-Unis', 30770, '30 770', '#FF4F1F'], ['UE (27 pays)', 21325, '21 325', '#8EC5EA']], 12.6, 31000);
  if (t > T.gros) pill(X, innerWidth / 2, 700, '× 1,4', '#FF4F1F', '#fff', 22, pop(t - T.gros) || 1, win(t, T.gros, 15.5, 0.1, 0.4));
  if (t > 15.6) pill(X, innerWidth / 2, 780, 'Cet après-midi · ta région', 'rgba(21,21,21,.9)', '#F3EEE3', 16, 1, clamp((t - 15.6) / 0.5));
}
const cap = captions([
  { t: 0, html: 'Et si chaque pays avait la taille de sa <em>richesse</em> ?', instant: true },
  { t: 2.92, html: 'La Russie <em>fond</em>.', step: 0.2 },
  { t: 5.16, html: 'Le Canada et l\u2019<em>Australie</em> aussi.', step: 0.24 },
  { t: 7.0, html: 'Mais attends de voir l\u2019<em>Europe</em>.', step: 0.24 },
  { t: 8.8, html: 'La <em>Belgique</em> devient plus grosse que l\u2019Argentine.', step: 0.22 },
  { t: 11.28, html: 'Et le plus fou, ce sont les <em>États-Unis</em> : plus gros que toute l\u2019Union européenne.', step: 0.24 },
  { t: T.teaser, html: 'Cet après-midi : ta <em>région</em> fait la taille de quel pays ?', step: 0.22, end: DUR - 0.1 },
]);
// la voix est recollée (coupe de « plus petite que l'Italie », 1,05 s) : le temps de la scène saute en douceur entre 3,0 et 4,3 s
const CUT = 1.05; const remap = (t) => t + CUT * (t <= 3.0 ? 0 : t >= 4.3 ? 1 : ((u) => u * u * (3 - 2 * u))((t - 3.0) / 1.3));
window.seek = function (tt) { const t = remap(tt); applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0; cap(t); document.getElementById('src').style.opacity = clamp((t - 15.4) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
