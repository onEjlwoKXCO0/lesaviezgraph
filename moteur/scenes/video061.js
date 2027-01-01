// 061 « Ta région fait la taille de quel pays ? Partie 2 » (02/01/2027 14 h 30). Voix : piste 168, départ coupé à 1,7 s (videos/061/mix.py).
// Réponse au commentaire de Rayan (PACA). Fin = image récap des 13 régions (test « enregistrements » du 02/01).
// Recette : chaque pays quitte sa vraie place et vole se poser, à la vraie taille, sur la région ; jauge qui monte pendant la phrase.
import { G, scene, camera, composer, byId, clamp, ease, easeOut, lerp, D, face, win, makeCam, applyCam, overlay, captions, P, proj, trueShape, fillC, ringAt, pop, pill, frameAt, onSphere, viewOffset } from './lib.js';
G.setAutoSpin(0); viewOffset(-60);
const GEO = await fetch('/data/regions-france.geojson').then((r) => r.json());
const REG = {}; for (const f of GEO.features) { const g = f.geometry; REG[f.properties.nom] = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; }
const X = overlay('✓ Superficies : préfectures de région, Insee · pays : ONU et CIA World Factbook · Contours : Natural Earth, france-geojson · Image : NASA Earth Observatory');
await Promise.all(['900 20px Archivo', '700 12px Grotesk', '600 11px Inter'].map((x) => document.fonts.load(x)));

const FLI = {}; for (const c of ['be', 'ht', 'tg', 'ch']) { FLI[c] = new Image(); FLI[c].src = `/flags/${c}.png`; }
await Promise.all(Object.values(FLI).map((im) => im.decode().catch(() => {})));
function flagImg(code, x, y, w, h) { const im = FLI[code]; const r = im.width / im.height; let W = w, H = w / r; if (H < h) { H = h; W = h * r; } X.drawImage(im, x + (w - W) / 2, y + (h - H) / 2, W, H); }

// ── régions ──
function regionPath(nom) { X.beginPath(); for (const poly of REG[nom]) for (const ring of poly) { let pen = false; for (const [lo, la] of ring) { const [x, y, v] = P(lo, la, 1.0065); if (!v) { pen = false; continue; } if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } X.closePath(); } }
function region(nom, fill, a, stroke = '#F3EEE3', w = 1.2, glow = 0) { if (a <= 0) return; X.save(); X.globalAlpha = a; regionPath(nom); X.fillStyle = fill; X.fill('evenodd'); X.strokeStyle = stroke; X.lineWidth = w; X.shadowColor = stroke; X.shadowBlur = glow; X.stroke(); X.restore(); }
// contour qui se trace (0-0,9 s) puis reste fin
function trace(t) { X.save(); X.globalAlpha = 0.95; X.strokeStyle = 'rgba(243,238,227,.85)'; X.lineWidth = 1; const k = 0.35 + 0.65 * easeOut(t / 0.6);
  for (const nom of Object.keys(REG)) { regionPath(nom); X.setLineDash([2400 * k, 2400]); X.stroke(); } X.restore(); }

// ── pays en vol, vraie taille ──
const SH = { be: trueShape('056'), ht: trueShape('332'), tg: trueShape('768'), ch: trueShape('756') };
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


const DUR = 17.7;
const T = { paca: 2.66, belgique: 4.04, bretagne: 4.86, haiti: 5.62, mais: 6.48, est: 7.46, ge: 8.06, togo: 9.64, fou: 10.34, cvl: 11.08, suisse: 13.30, teaser: 14.12 };
const FR = face(2.4, 46.4), PA = face(5.6, 44.3), BR = face(-1.5, 47.6), BR2 = face(-2.6, 48.1), GE = face(5.4, 48.4), CV = face(1.9, 47.4), MI = face(3.2, 47.6);
const cam = makeCam([
  { t: 0, s: PA.s - 0.06, ti: PA.ti + 0.03, d: 1.85, p: 0.12, y: -0.42 },
  { t: 1.7, s: PA.s - 0.02, ti: PA.ti, d: 1.62, p: 0.28, y: -0.12 },
  { t: 3.9, s: PA.s, ti: PA.ti, d: 1.46, p: 0.40, y: 0.04 },
  { t: 5.0, s: BR.s, ti: BR.ti, d: 1.78, p: 0.26, y: 0.12 },
  { t: 6.3, s: BR2.s, ti: BR2.ti, d: 1.5, p: 0.40, y: 0.2 },
  { t: 7.8, s: GE.s, ti: GE.ti - 0.04, d: 1.72, p: 0.26, y: 0.1 },
  { t: 9.9, s: GE.s, ti: GE.ti, d: 1.44, p: 0.46, y: -0.05 },
  { t: 11.3, s: MI.s, ti: MI.ti, d: 1.6, p: 0.32, y: -0.15 },
  { t: 13.5, s: CV.s, ti: CV.ti, d: 1.42, p: 0.46, y: -0.02 },
  { t: 15.0, s: FR.s, ti: FR.ti + 0.004, d: 1.40, p: 0.06, y: 0.0 },
  { t: DUR, s: FR.s + 0.012, ti: FR.ti + 0.004, d: 1.36, p: 0.05, y: 0.03 },
]);
const C_PA = [6.05, 43.95], C_BR = [-2.9, 48.15], C_GE = [5.6, 48.7], C_CV = [1.7, 47.5];
const BE0 = [4.6, 50.65], HT0 = [-72.7, 19.0], TG0 = [1.0, 8.6], CH0 = [8.2, 46.8];
// récap : chaque région et son pays (superficies proches, à ±5 % ; voir textes du 02/01)
const RECAP = [['Île-de-France', 'Qatar', [2.5, 48.7]], ['Hauts-de-France', 'Belgique', [2.8, 50.0]], ['Normandie', 'Arménie', [0.2, 49.1]], ['Bretagne', 'Haïti', [-2.9, 48.15]],
  ['Pays de la Loire', 'Moldavie', [-0.8, 47.4]], ['Centre-Val de Loire', 'Suisse', [1.7, 47.5]], ['Grand Est', 'Togo', [5.6, 48.7]], ['Bourgogne-Franche-Comté', 'Slovaquie', [4.8, 47.2]],
  ['Auvergne-Rhône-Alpes', 'Géorgie', [4.5, 45.5]], ['Nouvelle-Aquitaine', 'Autriche', [0.3, 45.2]], ['Occitanie', 'Irlande', [2.2, 43.75]], ['Provence-Alpes-Côte d\'Azur', 'Belgique', [6.05, 43.95]], ['Corse', 'Chypre', [9.1, 42.15]]];
const PAL = ['#FF4F1F', '#FFB08A', '#8EC5EA', '#BFE3B4', '#F2B766', '#C9B6E4', '#FFD23F', '#7FD3FF', '#F7A1C4', '#9BE3D0', '#E8C07D', '#FF8A5B', '#B8D98F'];
function recap(t) { const a = clamp((t - (T.teaser + 0.3)) / 0.6); if (a <= 0) return;
  RECAP.forEach(([r, c], i) => { const k = clamp((t - T.teaser - 0.3 - i * 0.07) / 0.4); region(r, PAL[i] + 'AA', k, '#151515', 1.2, 0); });
  RECAP.forEach(([r, c, at], i) => { const k = clamp((t - T.teaser - 0.5 - i * 0.07) / 0.35); const [x, y, v] = P(...at, 1.01); if (!v || k <= 0) return;
    X.save(); X.globalAlpha = k; X.font = '900 12px Archivo'; X.textAlign = 'center'; X.textBaseline = 'middle'; const w = X.measureText(c).width + 12; X.fillStyle = 'rgba(12,14,20,.86)'; X.beginPath(); X.roundRect(x - w / 2, y - 10, w, 20, 7); X.fill(); X.fillStyle = '#fff'; X.fillText(c, x, y + 0.5); X.restore(); });
  pill(X, innerWidth / 2, 735, 'Ta région = quel pays ?', '#FF4F1F', '#fff', 18, 1, a); }

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  trace(t);
  // 1. PACA (réponse à Rayan) + Belgique qui décolle dès l'image 0
  const a1 = win(t, -1, 4.9, 0.3, 0.5);
  region('Provence-Alpes-Côte d\'Azur', 'rgba(255,79,31,.32)', a1, '#FF8A5B', 2.2, 12);
  fly(t, 'be', BE0, C_PA, 0.3, 4.0, win(t, -1, 4.85, 0.1, 0.45), 1.2);
  pill(X, innerWidth / 2, 335, 'Tu nous l\u2019as demandé : la PACA', 'rgba(12,14,20,.88)', '#F3EEE3', 16, 1, win(t, -1, 2.6, 0.1, 0.4));
  gauge(t, win(t, 2.4, 4.85, 0.3, 0.4), 'PACA', 31400, 'Belgique', 30528, 2.5, 2.9, T.belgique);
  // 2. Bretagne + Haïti (traverse l'Atlantique)
  const a2 = win(t, 4.6, 6.9, 0.3, 0.5);
  region('Bretagne', 'rgba(255,79,31,.32)', a2, '#FF8A5B', 2.2, 12);
  fly(t, 'ht', HT0, C_BR, 4.3, 5.95, win(t, 4.2, 6.9, 0.2, 0.45), 9);
  gauge(t, win(t, 4.9, 6.9, 0.3, 0.4), 'Bretagne', 27208, 'Haïti', 27750, 5.0, 5.3, T.haiti);
  // 3. vers l'Est
  if (t > 6.6 && t < 8.6) ringAt(X, C_GE, ((t - 6.6) % 1.0) / 1.0, '#FFD2B8', 70, 2.5);
  // 4. Grand Est + Togo (remonte depuis l'Afrique)
  const a4 = win(t, 7.3, 10.7, 0.3, 0.5);
  region('Grand Est', 'rgba(255,79,31,.32)', a4, '#FF8A5B', 2.2, 12);
  fly(t, 'tg', TG0, C_GE, 7.4, 9.65, win(t, 7.2, 10.7, 0.2, 0.45), 3);
  gauge(t, win(t, 8.0, 10.6, 0.3, 0.4), 'Grand Est', 57433, 'Togo', 56785, 8.1, 8.6, T.togo);
  // 5. Centre-Val de Loire + Suisse
  const a5 = win(t, 10.9, 14.4, 0.3, 0.5);
  region('Centre-Val de Loire', 'rgba(255,79,31,.36)', a5, '#FF8A5B', 2.2, 14);
  fly(t, 'ch', CH0, C_CV, 11.3, 13.3, win(t, 11.0, 14.4, 0.2, 0.45), 1.2);
  gauge(t, win(t, 11.4, 14.3, 0.3, 0.4), 'Centre-Val de Loire', 39151, 'Suisse', 41277, 11.5, 12.0, T.suisse);
  if (t > T.suisse && t < 14.4) { const [x, y, v] = P(...C_CV, 1.01); if (v) pill(X, x, y - 40, 'presque !', '#FF4F1F', '#fff', 15, pop(t - T.suisse) || 1, win(t, T.suisse, 14.35, 0.1, 0.3)); }
  // 6. récap (à garder)
  recap(t);
  if (t > 15.2) pill(X, innerWidth / 2, 800, 'Cet après-midi · la taille de son nom', 'rgba(21,21,21,.9)', '#F3EEE3', 15, 1, clamp((t - 15.2) / 0.4));
}
const cap = captions([
  { t: 0, html: 'Et ta région, elle fait la taille de <em>quel pays</em> ?', instant: true },
  { t: 2.52, html: 'La PACA : un peu plus grande que la <em>Belgique</em>.', step: 0.22 },
  { t: 4.76, html: 'La Bretagne : presque <em>Haïti</em>.', step: 0.28 },
  { t: T.mais, html: 'Mais attends de voir l\u2019<em>Est</em>.', step: 0.22 },
  { t: 8.0, html: 'Le Grand Est : plus grand que le <em>Togo</em>.', step: 0.24 },
  { t: T.fou, html: 'Et le plus fou, c\u2019est le Centre-Val de Loire : presque aussi grand que la <em>Suisse</em>.', step: 0.2 },
  { t: T.teaser, html: 'Cet après-midi : et si chaque pays avait la taille de son <em>nom</em> ?', step: 0.22, end: DUR - 0.1 },
]);
document.getElementById('src').style.top = '875px';
window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0;
  cap(t); document.getElementById('src').style.opacity = win(t, 14.4, 30, 0.4, 0.3); drawFx(t); composer.render(); };
window.videoReady = true;
