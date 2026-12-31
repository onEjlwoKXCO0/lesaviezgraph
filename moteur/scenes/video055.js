// 055 « Ta région fait la taille de quel pays ? » (31/12/2026). Voix : piste 157, départ coupé à 1,15 s (videos/055/mix.py).
// Recette : chaque pays quitte sa vraie place et vole se poser, à la vraie taille, sur la région ; jauge qui monte pendant la phrase.
import { G, scene, camera, composer, byId, clamp, ease, easeOut, lerp, D, face, win, makeCam, applyCam, overlay, captions, P, proj, trueShape, fillC, ringAt, pop, pill, frameAt, onSphere, viewOffset } from './lib.js';
G.setAutoSpin(0); viewOffset(-60);
const GEO = await fetch('/data/regions-france.geojson').then((r) => r.json());
const REG = {}; for (const f of GEO.features) { const g = f.geometry; REG[f.properties.nom] = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; }
const X = overlay('✓ Superficies : Insee et préfectures de région · CIA World Factbook (pays) · Contours : Natural Earth, france-geojson · Image : NASA Earth Observatory');

const FLI = {}; for (const c of ['at', 'ie', 'be', 'qa', 'fr']) { FLI[c] = new Image(); FLI[c].src = `/flags/${c}.png`; }
await Promise.all(Object.values(FLI).map((im) => im.decode().catch(() => {})));
function flagImg(code, x, y, w, h) { const im = FLI[code]; const r = im.width / im.height; let W = w, H = w / r; if (H < h) { H = h; W = h * r; } X.drawImage(im, x + (w - W) / 2, y + (h - H) / 2, W, H); }

// ── caméra (clés dans l'ordre du temps) ──
const FR = face(2.6, 46.6), NA = face(0.6, 45.3), OC = face(1.2, 45.6), NO = face(2.7, 49.6), MID = face(37, 33), IDF = face(2.5, 48.7), W = face(6, 30);
const OC2 = face(-3, 48.5), MID2 = face(27, 38);
const cam = makeCam([
  { t: 0, s: FR.s - 0.14, ti: FR.ti + 0.04, d: 2.02, p: 0.12, y: -0.46 },
  { t: 1.6, s: FR.s - 0.03, ti: FR.ti, d: 1.67, p: 0.26, y: -0.14 },
  { t: 3.9, s: NA.s, ti: NA.ti + 0.01, d: 1.50, p: 0.36, y: 0.02 },
  { t: 5.4, s: OC2.s, ti: OC2.ti, d: 1.74, p: 0.30, y: 0.10 },
  { t: 7.6, s: OC.s + 0.01, ti: OC.ti - 0.03, d: 1.48, p: 0.40, y: 0.18 },
  { t: 9.4, s: NO.s, ti: NO.ti, d: 1.45, p: 0.46, y: 0.26 },
  { t: 11.9, s: NO.s + 0.01, ti: NO.ti + 0.005, d: 1.36, p: 0.52, y: 0.34 },
  { t: 13.6, s: MID.s - 0.05, ti: MID.ti, d: 2.25, p: 0.30, y: 0.20 },
  { t: 15.4, s: MID2.s, ti: MID2.ti, d: 2.30, p: 0.24, y: 0.10 },
  { t: 17.3, s: IDF.s, ti: IDF.ti, d: 1.32, p: 0.50, y: 0.02 },
  { t: 18.3, s: IDF.s + 0.01, ti: IDF.ti, d: 1.36, p: 0.48, y: -0.04 },
  { t: 20.4, s: W.s, ti: W.ti, d: 2.60, p: 0.16, y: -0.20 },
  { t: 22.4, s: W.s + 0.06, ti: W.ti - 0.02, d: 2.95, p: 0.08, y: -0.30 },
]);

// ── régions ──
function regionPath(nom) { X.beginPath(); for (const poly of REG[nom]) for (const ring of poly) { let pen = false; for (const [lo, la] of ring) { const [x, y, v] = P(lo, la, 1.0065); if (!v) { pen = false; continue; } if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } X.closePath(); } }
function region(nom, fill, a, stroke = '#F3EEE3', w = 1.2, glow = 0) { if (a <= 0) return; X.save(); X.globalAlpha = a; regionPath(nom); X.fillStyle = fill; X.fill('evenodd'); X.strokeStyle = stroke; X.lineWidth = w; X.shadowColor = stroke; X.shadowBlur = glow; X.stroke(); X.restore(); }
// contour qui se trace (0-0,9 s) puis reste fin
function trace(t) { X.save(); X.globalAlpha = 0.95; X.strokeStyle = 'rgba(243,238,227,.85)'; X.lineWidth = 1; const k = 0.35 + 0.65 * easeOut(t / 0.6);
  for (const nom of Object.keys(REG)) { regionPath(nom); X.setLineDash([2400 * k, 2400]); X.stroke(); } X.restore(); }

// ── pays en vol, vraie taille ──
const SH = { at: trueShape('040'), ie: trueShape('372'), be: trueShape('056'), qa: trueShape('634') };
function flagShape(pts, at, sc, a, code, glow = 8) { if (a <= 0 || sc <= 0) return; const F = frameAt(...at); const xy = [];
  for (const [x0, y0] of pts) { const [px, py, v] = proj(onSphere(F, x0 * sc, y0 * sc, 1.009)); if (v) xy.push([px, py]); }
  if (xy.length < 3) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of xy) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  X.save(); X.globalAlpha = a * 0.8; X.fillStyle = 'rgba(20,14,10,.75)'; X.beginPath(); xy.forEach(([x, y], i) => (i ? X.lineTo(x, y + 4) : X.moveTo(x, y + 4))); X.closePath(); X.fill(); X.restore();
  X.save(); X.globalAlpha = a; X.beginPath(); xy.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y))); X.closePath();
  X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = glow; X.fillStyle = '#fff'; X.fill(); X.shadowBlur = 0; X.save(); X.clip(); flagImg(code, x0, y0, x1 - x0, y1 - y0); X.restore();
  X.strokeStyle = 'rgba(255,255,255,.95)'; X.lineWidth = 1.3; X.stroke(); X.restore(); }
// vol : la forme part de son pays (t0), suit un arc et se pose sur la région (t1) ; légèrement translucide à l'arrivée pour voir la région dessous
function fly(t, code, from, to, t0, t1, aOut, lift = 4) { if (t < t0 - 0.6 || aOut <= 0) return; const k = ease((t - t0) / (t1 - t0)); const at = [lerp(from[0], to[0], k), lerp(from[1], to[1], k) + Math.sin(k * Math.PI) * lift];
  const aIn = clamp((t - (t0 - 0.6)) / 0.5); const landed = t >= t1; flagShape(SH[code], at, 1, aIn * aOut * (landed ? 0.82 : 1), code, landed ? 6 : 14);
  if (k > 0 && k < 1) { X.save(); X.globalAlpha = 0.6 * aOut; X.strokeStyle = '#FFD2B8'; X.setLineDash([5, 6]); X.lineWidth = 1.6; X.beginPath(); for (let i = 0; i <= 24; i++) { const kk = (i / 24) * k; const [x, y, v] = P(lerp(from[0], to[0], kk), lerp(from[1], to[1], kk) + Math.sin(kk * Math.PI) * lift, 1.01); if (!v) continue; i ? X.lineTo(x, y) : X.moveTo(x, y); } X.stroke(); X.restore(); }
  ringAt(X, to, (t - t1) / 0.9, '#FFFFFF', 60, 3); return at; }

// jauge : la région (blanc) contre le pays (orange), monte pendant la phrase ; la valeur finale rebondit sur le mot clé
function gauge(t, a, rName, rKm, cName, cKm, g0, g1, tKey) { if (a <= 0) return; const y = 770, x = 70, w = innerWidth - 140, M = Math.max(rKm, cKm);
  const gR = ease((t - g0) / 1.1), gC = ease((t - g1) / 1.1);
  X.save(); X.globalAlpha = a; X.translate(0, (1 - easeOut(a)) * 14); X.fillStyle = 'rgba(12,14,20,.8)'; X.beginPath(); X.roundRect(x - 14, y - 34, w + 28, 92, 14); X.fill();
  X.font = '700 13px Grotesk'; X.fillStyle = '#F3EEE3'; X.textBaseline = 'middle'; X.fillText(rName, x, y - 14); X.fillText(cName, x, y + 22);
  const bw = w - 270; X.fillStyle = 'rgba(243,238,227,.92)'; X.fillRect(x + 150, y - 21, bw * rKm / M * gR, 14);
  X.fillStyle = '#FF4F1F'; X.shadowColor = '#FF4F1F'; X.shadowBlur = 10; X.fillRect(x + 150, y + 15, bw * cKm / M * gC, 14); X.shadowBlur = 0;
  const fmt = (v) => Math.round(v).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');
  X.font = '900 13px Archivo'; X.textAlign = 'right'; X.fillStyle = '#F3EEE3'; X.fillText(fmt(rKm * gR) + ' km²', x + w, y - 14);
  const sc = pop(t - tKey) || 1; X.save(); X.translate(x + w, y + 22); X.scale(sc, sc); X.fillStyle = '#FFD2B8'; X.fillText(fmt(cKm * gC) + ' km²', 0, 0); X.restore(); X.restore(); }

const P_NA = [0.4, 45.2], P_OC = [2.2, 43.75], P_HF = [2.75, 49.95], P_IF = [2.5, 48.7];
const AT0 = [14.1, 47.6], IE0 = [-8.0, 53.3], BE0 = [4.6, 50.65], QA0 = [51.2, 25.3];

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  trace(t);
  // 1. Nouvelle-Aquitaine + Autriche
  const a1 = win(t, -1, 4.9, 0.3, 0.5);
  region('Nouvelle-Aquitaine', 'rgba(255,79,31,.30)', a1, '#FF8A5B', 2.2, 12);
  fillC(X, '040', 'rgba(255,255,255,.15)', win(t, 0.4, 1.4, 0.3, 0.3), '#FFFFFF', 2, 10);
  fly(t, 'at', AT0, P_NA, 1.3, 3.85, win(t, 0, 4.85, 0.1, 0.45), 2.2);
  if (t > 0.6 && t < 4.9) { const [x, y, v] = P(...AT0, 1.01); if (v && t < 1.6) pill(X, x, y - 24, 'Autriche', '#FF4F1F', '#fff', 14, 1, win(t, 0.6, 1.6, 0.2, 0.3)); }
  gauge(t, win(t, 2.4, 4.85, 0.3, 0.4), 'Nouvelle-Aquitaine', 84061, 'Autriche', 83871, 2.5, 2.9, 3.85);
  if (t > 3.9 && t < 4.9) { const [x, y, v] = P(...P_NA, 1.01); if (v) pill(X, x, y - 30, '≈ la même taille', '#FF4F1F', '#fff', 14, pop(t - 3.9), win(t, 3.9, 4.85, 0.1, 0.3)); }
  // 2. Occitanie + Irlande
  const a2 = win(t, 4.7, 8.5, 0.3, 0.5);
  region('Occitanie', 'rgba(255,79,31,.30)', a2, '#FF8A5B', 2.2, 12);
  fly(t, 'ie', IE0, P_OC, 5.2, 7.5, win(t, 4.6, 8.5, 0.2, 0.45), 1.5);
  gauge(t, win(t, 5.0, 8.4, 0.3, 0.4), 'Occitanie', 72724, 'Irlande', 70273, 5.2, 6.3, 7.5);
  // 3. vers le nord : Hauts-de-France + Belgique (la voisine glisse vers le sud)
  if (t > 8.5 && t < 10.4) { const u = (t - 8.5) / 1.5; ringAt(X, P_HF, u, '#FFD2B8', 70, 2.5); }
  const a3 = win(t, 9.3, 13.0, 0.4, 0.5);
  region('Hauts-de-France', 'rgba(255,79,31,.32)', a3, '#FF8A5B', 2.2, 12);
  fillC(X, '056', 'rgba(255,255,255,.12)', win(t, 9.4, 10.6, 0.3, 0.3), '#FFFFFF', 2, 10);
  fly(t, 'be', BE0, P_HF, 10.3, 11.85, win(t, 9.7, 13.0, 0.2, 0.45), 0.25);
  gauge(t, win(t, 10.0, 12.9, 0.3, 0.4), 'Hauts-de-France', 31813, 'Belgique', 30528, 10.1, 10.9, 11.85);
  // 4. le plus fou : le Qatar traverse la carte jusqu'à Paris
  const a4 = win(t, 13.5, 18.4, 0.4, 0.5);
  region('Île-de-France', 'rgba(255,79,31,.40)', a4, '#FF8A5B', 2.2, 14);
  fillC(X, '634', 'rgba(255,255,255,.2)', win(t, 13.6, 15.0, 0.3, 0.3), '#FFFFFF', 2, 12);
  if (t > 13.6 && t < 15.0) { const [x, y, v] = P(...QA0, 1.01); if (v) pill(X, x, y - 22, 'Qatar', '#FF4F1F', '#fff', 14, 1, win(t, 13.6, 15.0, 0.2, 0.3)); }
  if (t > 14.6 && t < 16.4) { const [x, y, v] = P(...P_IF, 1.01); if (v) pill(X, x, y - 22, 'Paris', '#F3EEE3', '#151515', 13, 1, win(t, 14.6, 16.4, 0.2, 0.3)); }
  fly(t, 'qa', QA0, P_IF, 14.3, 17.25, win(t, 13.6, 18.4, 0.2, 0.5), 6);
  gauge(t, win(t, 14.6, 18.3, 0.3, 0.4), 'Île-de-France', 12011, 'Qatar', 11586, 14.8, 15.9, 17.25);
  if (t > 17.3 && t < 18.4) { const [x, y, v] = P(...P_IF, 1.01); if (v) pill(X, x, y - 36, 'plus grande !', '#FF4F1F', '#fff', 15, pop(t - 17.3), win(t, 17.3, 18.35, 0.1, 0.3)); }
  // 5. demain : la mer (ondes sur les océans pendant le recul)
  if (t > 18.4) { const a = clamp((t - 18.4) / 0.6); const SEA = [[-30, 30], [-40, 5], [-20, 48], [10, 10], [-55, 22], [30, 32], [-10, 15]];
    SEA.forEach((c, k) => ringAt(X, c, ((t - 18.6 - k * 0.27) % 1.9) / 1.9, '#7FD3FF', 70, 2.5));
        const [x, y, v] = P(2.5, 46.5, 1.01); if (v) pill(X, x, y - 26, 'France', '#F3EEE3', '#151515', 13, 1, a);
    pill(X, innerWidth / 2, 800, 'Demain · la taille de sa mer', '#1D6FA3', '#fff', 17, pop(t - 21.0) || 1, clamp((t - 19.6) / 0.4)); }
}

const cap = captions([
  { t: 0, html: 'Ta région fait la taille de <em>quel pays</em> ?', instant: true },
  { t: 2.55, html: 'Autour de Bordeaux… l\u2019<em>Autriche</em>.', step: 0.3 },
  { t: 4.87, html: 'L\u2019Occitanie, autour de Toulouse : plus grande que l\u2019<em>Irlande</em>.', step: 0.22 },
  { t: 8.55, html: 'Mais attends de voir le <em>Nord</em>.', step: 0.22 },
  { t: 10.21, html: 'Les Hauts-de-France : plus grands que la <em>Belgique</em> entière.', step: 0.24 },
  { t: 13.07, html: 'Et le plus fou, c\u2019est l\u2019Île-de-France, la région de Paris : plus grande que le <em>Qatar</em>.', step: 0.25 },
  { t: 18.29, html: 'Demain : la carte du monde si chaque pays avait la taille de sa <em>mer</em>.', step: 0.22, end: 22.3 },
]);
document.getElementById('src').style.top = '875px';
window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0;
  cap(t); document.getElementById('src').style.opacity = win(t, 18.6, 30, 0.4, 0.3); drawFx(t); composer.render(); };
window.videoReady = true;
