// 051 « Le monde redimensionné : la population » (30/12/2026). Voix : piste 147 resserrée par videos/051/mix.py.
// Cartogramme sans contiguïté : chaque pays rétrécit autour de son centre jusqu'à une surface proportionnelle à sa population
// (facteur linéaire √(densité / densité du Bangladesh), plafonné à 1,15) ; la vraie carte reste visible en fantôme dessous.
// Rythme par le mouvement : la carte se déforme pendant tout le début, la caméra voyage Canada → Russie → Australie → Asie.
import { G, scene, camera, composer, byId, clamp, ease, easeOut, lerp, D, face, win, makeCam, applyCam, overlay, captions, P, proj, frameAt, local, onSphere, pop, pill, viewOffset } from './lib.js';
G.setAutoSpin(0); viewOffset(-40);
const POP = (await (await fetch('/data/population-2025.json')).json()).pays;
const X = overlay('✓ Population : ONU, World Population Prospects 2024 (estimations 2025) · Surfaces : CIA World Factbook · Image : NASA Earth Observatory');
document.getElementById('src').style.top = '300px';
// temps de la voix (mix.py) : voir temps.json
const T = { canada: 3.80, russie: 4.72, australie: 6.26, asie: 8.24, inde: 9.98, bangladesh: 12.78, barres: 13.88, plusgrand: 16.40, teaser: 17.78 }, DUR = 21.0;
const REF = 175.7e6 / 148460; // densité du Bangladesh (hab./km²)
const SPECIAL = { '124': { t0: -0.8, du: 3.4, col: '#8EC5EA' }, '643': { t0: 3.3, du: 1.9, col: '#8EC5EA' }, '036': { t0: 3.0, du: 3.3, col: '#8EC5EA' },
  '356': { t0: 7.0, du: 2.0, col: '#FF8A3D' }, '050': { t0: 7.0, du: 2.0, col: '#FF4F1F' }, '156': { t0: 7.0, du: 2.0, col: '#F3D9A4' } };
// centres corrigés : la Russie traverse l'antiméridien (son centre calculé tombe dans le Pacifique)
const CENTRE = { '643': [96, 62] };
// pays : anneaux en coordonnées locales autour du centre de la masse principale
const LIST = [];
for (const c of G.COUNTRIES) { const d = POP[c.id]; if (!d) continue; const f = Math.min(1.15, Math.sqrt((d[0] / d[1]) / REF)); const ctr = CENTRE[c.id] || c.centroid; const Fr = frameAt(...ctr);
  const rings = c.rings.filter((r) => r.length > 3).map((r) => r.map(([lo, la]) => local(Fr, lo, la)));
  const asia = c.centroid[0] > 60 && c.centroid[0] < 150 && c.centroid[1] > -12 && c.centroid[1] < 50;
  const sp = SPECIAL[c.id] || (asia ? { t0: 7.0, du: 2.2, col: '#EFE6D2' } : { t0: 1.4 + ((c.centroid[0] + 180) % 360) / 360 * 1.6, du: 2.6, col: '#EFE6D2' }); LIST.push({ id: c.id, c, ctr, f, Fr, rings, ...sp }); }
const kOf = (o, t) => ease((t - o.t0) / o.du);
function ghost(o, t) { const k = kOf(o, t); if (k < 0.01 || Math.abs(1 - o.f) < 0.03) return; X.save(); X.globalAlpha = Math.min(1, k * 4); X.strokeStyle = 'rgba(243,238,227,.55)'; X.lineWidth = 1; X.setLineDash([4, 4]); X.beginPath();
  for (const r of o.rings) { let pen = false; for (const [x, y] of r) { const [px, py, v] = proj(onSphere(o.Fr, x, y, 1.005)); if (!v) { pen = false; continue; } if (pen) X.lineTo(px, py); else { X.moveTo(px, py); pen = true; } } } X.fillStyle = 'rgba(243,238,227,.26)'; X.fill(); X.stroke(); X.restore(); }
function drawCountry(o, t, alpha = 1, glow = 0) { ghost(o, t); const k = kOf(o, t), sc = lerp(1, o.f, k); X.beginPath(); let any = false;
  for (const r of o.rings) { let pen = false; for (const [x, y] of r) { const [px, py, v] = proj(onSphere(o.Fr, x * sc, y * sc, 1.006)); if (!v) { pen = false; continue; } any = true; if (pen) X.lineTo(px, py); else { X.moveTo(px, py); pen = true; } } X.closePath(); }
  if (!any) return; X.save(); X.globalAlpha = alpha; if (glow) { X.shadowColor = o.col; X.shadowBlur = 16 * glow; } X.fillStyle = (o.id === '356' || o.id === '050') && t < T.asie ? '#EFE6D2' : o.col; X.fill(); X.shadowBlur = 0; X.lineWidth = 0.8; X.strokeStyle = 'rgba(20,24,30,.55)'; X.stroke(); X.restore(); }
const byIdL = Object.fromEntries(LIST.map((o) => [o.id, o]));
// étiquette attachée à un pays (au centre de sa forme rétrécie)
function tag(id, txt, t, a, col = 'rgba(12,14,20,.85)', fg = '#fff', big = false, popAt = null) { if (a <= 0) return; const o = byIdL[id]; const [x, y, v] = P(...o.ctr, 1.01); if (!v) return;
  if (popAt !== null) { pill(X, x, y - 34, txt, col, fg, big ? 19 : 14, pop(t - popAt) || 1, a); return; }
  X.save(); X.globalAlpha = a; X.font = `900 ${big ? 17 : 13}px Archivo`; X.textAlign = 'center'; X.textBaseline = 'middle'; const w = X.measureText(txt).width + 18; X.translate(0, (1 - a) * 10); X.fillStyle = col; X.beginPath(); X.roundRect(x - w / 2, y - 46, w, 26, 9); X.fill(); X.fillStyle = fg; X.fillText(txt, x, y - 33); X.restore(); }
// comparaison du bas : surface (Bangladesh < Tunisie), puis habitants (Bangladesh > Russie) ; les barres montent pendant la phrase
function compare(t) { const a = win(t, T.barres - 0.2, T.teaser + 0.4, 0.35, 0.5); if (a <= 0) return; const x = 60, w = innerWidth - 120, y = 780;
  const hab = t > 15.5; const rows = hab ? [['Bangladesh', 175.7, '176 M hab.', '#FF4F1F'], ['Russie', 144.0, '144 M hab.', '#8EC5EA']] : [['Bangladesh', 148460, '148 460 km²', '#FF4F1F'], ['Tunisie', 163610, '163 610 km²', '#EFE6D2']];
  const t0 = hab ? 15.6 : T.barres, M = hab ? 175.7 : 163610; X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(12,14,20,.82)'; X.beginPath(); X.roundRect(x - 14, y - 40, w + 28, 112, 14); X.fill();
  X.font = '700 12px Grotesk'; X.fillStyle = '#F3EEE3'; X.textBaseline = 'middle'; X.fillText(hab ? 'HABITANTS' : 'SURFACE', x, y - 22);
  rows.forEach(([n, v, s, col], i) => { const g = ease((t - t0 - i * 0.25) / 1.1); const yy = y + 6 + i * 34; X.fillStyle = '#F3EEE3'; X.font = '700 13px Grotesk'; X.textAlign = 'left'; X.fillText(n, x, yy);
    X.fillStyle = col; X.fillRect(x + 96, yy - 9, (w - 200) * (v / M) * g, 18); X.font = '900 13px Archivo'; X.textAlign = 'right'; X.fillStyle = '#F3EEE3'; X.fillText(s, x + w, yy); });
  X.restore(); }

// ── caméra : Canada → Russie (par l'Arctique) → Australie → Asie du Sud → recul ──
const unwrap = (() => { let p = null; return (l) => { if (p !== null) { while (l - p > 180) l -= 360; while (l - p < -180) l += 360; } p = l; return l; }; })();
const CA = face(unwrap(-98), 56), RU = face(unwrap(96), 74), AU = face(unwrap(134), -24), SA = face(unwrap(84), 22), BD = face(unwrap(90), 24), AS = face(unwrap(92), 40), END = face(unwrap(40), 20);
const cam = makeCam([
  { t: 0, ...CA, d: 4.0, p: 0.05, y: -0.8 }, { t: 1.7, ...CA, d: 2.6, p: 0.22, y: -0.25 }, { t: 3.8, ...CA, d: 2.1, p: 0.42, y: 0.4 },
  { t: 4.9, ...RU, d: 2.3, p: 0.15, y: -0.3 }, { t: 5.25, ...RU, d: 2.25, p: 0.25, y: 0.1 },
  { t: 6.95, ...AU, d: 2.1, p: 0.18, y: -0.4 }, { t: 7.75, ...AU, d: 1.95, p: 0.4, y: 0.3 },
  { t: 8.9, ...SA, d: 2.0, p: 0.12, y: -0.7 }, { t: 10.8, ...SA, d: 1.8, p: 0.3, y: 0.0 }, { t: 12.9, ...SA, d: 1.65, p: 0.45, y: 0.7 },
  { t: 13.6, ...BD, d: 1.55, p: 0.42, y: 0.6 }, { t: 16.2, ...BD, d: 1.5, p: 0.2, y: -0.5 },
  { t: 17.2, ...AS, d: 2.3, p: 0.2, y: -0.3 }, { t: DUR, ...END, d: 2.6, p: 0.12, y: 0.4 },
]);

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  // la vraie carte s'assombrit (fantôme) pendant que les pays rétrécissent
  X.fillStyle = `rgba(4,10,22,${0.25 + 0.5 * ease(t / 2.2)})`; X.fillRect(0, 0, innerWidth, innerHeight);
  for (const o of LIST) { const hi = (o.id === '356' && t > T.inde - 0.2) || (o.id === '050' && t > T.bangladesh - 0.2); drawCountry(o, t, 0.95, hi ? 0.7 + 0.3 * Math.sin(t * 5) : 0); }
  // étiquettes : une à la fois, en glissé ; une seule pastille qui rebondit par phrase (Inde nº1, puis Bangladesh plus grand que la Russie)
  tag('124', 'Canada · 40 M hab.', t, win(t, 1.0, 4.4, 0.4, 0.4));
  tag('643', 'Russie · 144 M hab.', t, win(t, 3.9, 6.0, 0.4, 0.4));
  tag('036', 'Australie · 27 M hab.', t, win(t, 5.7, 7.6, 0.4, 0.4));
  tag('156', 'Chine · 1,42 milliard', t, win(t, 8.6, 11.6, 0.4, 0.4));
  tag('356', 'Inde nº1 · 1,46 milliard', t, win(t, T.inde, 11.9, 0.1, 0.4), '#FF4F1F', '#fff', true, T.inde);
  tag('050', 'Bangladesh · 176 M hab.', t, win(t, T.bangladesh - 0.1, T.teaser + 0.3, 0.3, 0.4), 'rgba(12,14,20,.85)', '#FFB08A', true);
  compare(t);
  if (t > T.plusgrand) pill(X, innerWidth / 2, 700, 'plus d\u2019habitants que la Russie', '#FF4F1F', '#fff', 17, pop(t - T.plusgrand) || 1, win(t, T.plusgrand, T.teaser + 0.3, 0.1, 0.4));
  if (t > T.teaser + 0.3) pill(X, innerWidth / 2, 800, 'Demain midi · quiz, partie 6', 'rgba(21,21,21,.9)', '#F3EEE3', 16, 1, clamp((t - T.teaser - 0.3) / 0.5));
}
const cap = captions([
  { t: 0, html: 'Et si chaque pays avait la taille de sa <em>population</em> ?', instant: true },
  { t: 3.30, html: 'Le <em>Canada</em> fond… et la <em>Russie</em> aussi.', step: 0.26 },
  { t: 5.64, html: 'L\u2019<em>Australie</em> disparaît presque.', step: 0.28 },
  { t: 7.42, html: 'Mais attends de voir l\u2019<em>Asie</em>.', step: 0.22 },
  { t: 9.04, html: 'L\u2019<em>Inde</em> devient le plus grand pays du monde.', step: 0.22 },
  { t: 11.72, html: 'Et le plus fou, c\u2019est le <em>Bangladesh</em> : plus petit que la Tunisie…', step: 0.25 },
  { t: 15.54, html: '… il devient plus grand que la <em>Russie</em>.', step: 0.25 },
  { t: T.teaser, html: 'Demain midi : la partie <em>six</em> du quiz.', step: 0.3 },
]);
window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0; cap(t); document.getElementById('src').style.opacity = clamp((t - T.teaser - 0.4) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
