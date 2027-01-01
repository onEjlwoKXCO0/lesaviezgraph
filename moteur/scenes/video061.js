// 061 « Ta région fait la taille de quel pays ? Partie 2 » (02/01/2027 14 h 30). Voix : piste 168, départ coupé à 1,7 s (videos/061/mix.py).
// Refait le 01/01 20 h 15 (retour de l'utilisateur : trop lent, qualité basse, « on veut voir les drapeaux ») : dès l'image 0, les 13 régions font défiler
// des drapeaux (machine à sous) ; chacune s'arrête sur son drapeau au mot de la voix, le pays tombe dessus à sa vraie taille ; fin = les 13 régions en drapeaux.
import { G, scene, camera, composer, byId, clamp, ease, easeOut, lerp, D, face, win, makeCam, applyCam, overlay, captions, P, proj, trueShape, fillC, ringAt, pop, pill, frameAt, onSphere, viewOffset } from './lib.js';
G.setAutoSpin(0); viewOffset(-60);
const GEO = await fetch('/data/regions-france.geojson').then((r) => r.json());
const REG = {}; for (const f of GEO.features) { const g = f.geometry; REG[f.properties.nom] = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; }
const X = overlay('✓ Superficies : préfectures de région, Insee · pays : ONU et CIA World Factbook · Contours : Natural Earth, france-geojson · Image : NASA Earth Observatory');
const POOL = ['qa', 'be', 'am', 'ht', 'md', 'ch', 'tg', 'sk', 'ge', 'at', 'ie', 'cy', 'it', 'es', 'de', 'pt', 'ma', 'dz', 'ca', 'br', 'jp', 'sn', 'ci', 'tn', 'gr', 'nl', 'se', 'mx'];
const FL = {}; await Promise.all(POOL.map((c) => new Promise((ok) => { const im = new Image(); im.onload = () => { FL[c] = im; ok(); }; im.onerror = ok; im.src = `/flags/s/${c}.png`; })));
await Promise.all(['900 20px Archivo', '700 12px Grotesk', '600 11px Inter'].map((x) => document.fonts.load(x)));
// ── régions ──
function regionPath(nom) { X.beginPath(); for (const poly of REG[nom]) for (const ring of poly) { let pen = false; for (const [lo, la] of ring) { const [x, y, v] = P(lo, la, 1.0065); if (!v) { pen = false; continue; } if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } X.closePath(); } }
function region(nom, fill, a, stroke = '#F3EEE3', w = 1.2, glow = 0) { if (a <= 0) return; X.save(); X.globalAlpha = a; regionPath(nom); X.fillStyle = fill; X.fill('evenodd'); X.strokeStyle = stroke; X.lineWidth = w; X.shadowColor = stroke; X.shadowBlur = glow; X.stroke(); X.restore(); }
// contour qui se trace (0-0,9 s) puis reste fin
function trace(t) { X.save(); X.globalAlpha = 0.95; X.strokeStyle = 'rgba(243,238,227,.85)'; X.lineWidth = 1; const k = 0.35 + 0.65 * easeOut(t / 0.6);
  for (const nom of Object.keys(REG)) { regionPath(nom); X.setLineDash([2400 * k, 2400]); X.stroke(); } X.restore(); }


function regionBox(nom) { const b = [1e9, 1e9, -1e9, -1e9]; for (const poly of REG[nom]) for (const [lo, la] of poly[0]) { const [x, y, v] = P(lo, la, 1.0065); if (!v) continue; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b; }
function regionFlag(nom, im, a, glow = 0) { if (a <= 0 || !im) return; const b = regionBox(nom); if (b[2] <= b[0]) return; const w = b[2] - b[0], h = b[3] - b[1], r = im.width / im.height; let W = w, H = w / r; if (H < h) { H = h; W = h * r; }
  X.save(); X.globalAlpha = a; regionPath(nom); X.save(); X.clip('evenodd'); X.drawImage(im, (b[0] + b[2]) / 2 - W / 2, (b[1] + b[3]) / 2 - H / 2, W, H); X.restore();
  X.strokeStyle = '#fff'; X.lineWidth = glow ? 2.6 : 1.3; X.shadowColor = '#fff'; X.shadowBlur = glow * 14; X.stroke(); X.restore(); }
// pays qui tombe à sa vraie taille sur la région (0,35 s), reste un instant puis se fond dans le drapeau de la région
const SHP = { be: trueShape('056'), ht: trueShape('332'), tg: trueShape('768'), ch: trueShape('756') };
function dropShape(code, at, t, tl) { const u = (t - tl + 0.35) / 0.35; if (u < 0 || t > tl + 1.1) return; const k = easeOut(u), a = clamp(u * 3) * (1 - clamp((t - tl - 0.7) / 0.4)); const F = frameAt(...at); const xy = [];
  for (const [x0, y0] of SHP[code]) { const sc = 1 + 0.35 * (1 - k); const [px, py, v] = proj(onSphere(F, x0 * sc, y0 * sc, 1.01)); if (v) xy.push([px, py]); } if (xy.length < 3) return;
  const b = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of xy) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } const im = FL[code], w = b[2] - b[0], h = b[3] - b[1], r = im.width / im.height; let W = w, H = w / r; if (H < h) { H = h; W = h * r; }
  X.save(); X.globalAlpha = a; X.beginPath(); xy.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y))); X.closePath(); X.shadowColor = 'rgba(0,0,0,.7)'; X.shadowBlur = 16; X.fillStyle = '#fff'; X.fill(); X.shadowBlur = 0;
  X.save(); X.clip(); X.drawImage(im, (b[0] + b[2]) / 2 - W / 2, (b[1] + b[3]) / 2 - H / 2, W, H); X.restore(); X.strokeStyle = '#fff'; X.lineWidth = 2; X.stroke(); X.restore(); }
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
// région → pays jumeau (superficies à ±5 %, voir content/textes/2027-01-02.md), heure d'arrêt de la machine à sous
const R = [['Provence-Alpes-Côte d\'Azur', 'be', 'Belgique', [6.05, 43.95], T.belgique], ['Bretagne', 'ht', 'Haïti', [-2.9, 48.15], T.haiti], ['Grand Est', 'tg', 'Togo', [5.6, 48.7], T.togo], ['Centre-Val de Loire', 'ch', 'Suisse', [1.7, 47.5], T.suisse],
  ['Île-de-France', 'qa', 'Qatar', [2.5, 48.75]], ['Hauts-de-France', 'be', 'Belgique', [2.8, 50.0]], ['Normandie', 'am', 'Arménie', [0.1, 49.1]], ['Pays de la Loire', 'md', 'Moldavie', [-0.8, 47.4]], ['Bourgogne-Franche-Comté', 'sk', 'Slovaquie', [4.8, 47.2]],
  ['Auvergne-Rhône-Alpes', 'ge', 'Géorgie', [4.5, 45.5]], ['Nouvelle-Aquitaine', 'at', 'Autriche', [0.3, 45.2]], ['Occitanie', 'ie', 'Irlande', [2.2, 43.75]], ['Corse', 'cy', 'Chypre', [9.1, 42.15]]];
R.forEach((r, i) => { if (r[4] === undefined) r[4] = T.teaser + 0.25 + (i - 4) * 0.17; });
const FR = face(2.4, 46.5), PA = face(5.2, 44.9), BR = face(-1.4, 47.6), GE = face(4.6, 48.2), CV = face(2.0, 47.2);
const cam = makeCam([
  { t: 0, s: FR.s - 0.05, ti: FR.ti + 0.02, d: 1.55, p: 0.1, y: -0.35 }, { t: 2.2, s: PA.s - 0.01, ti: PA.ti, d: 1.45, p: 0.22, y: -0.1 }, { t: 4.2, s: PA.s, ti: PA.ti, d: 1.40, p: 0.28, y: 0.04 },
  { t: 5.6, s: BR.s, ti: BR.ti, d: 1.43, p: 0.26, y: 0.12 }, { t: 7.0, s: BR.s + 0.02, ti: BR.ti, d: 1.46, p: 0.2, y: 0.16 }, { t: 9.6, s: GE.s, ti: GE.ti, d: 1.40, p: 0.3, y: -0.04 },
  { t: 11.2, s: CV.s + 0.01, ti: CV.ti, d: 1.45, p: 0.22, y: -0.12 }, { t: 13.4, s: CV.s, ti: CV.ti, d: 1.40, p: 0.3, y: 0.0 }, { t: 15.0, s: FR.s, ti: FR.ti + 0.004, d: 1.40, p: 0.06, y: 0.0 },
  { t: DUR, s: FR.s + 0.012, ti: FR.ti + 0.004, d: 1.37, p: 0.05, y: 0.03 },
]);
function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  trace(t);
  // machine à sous : chaque région fait défiler des drapeaux, s'arrête sur le sien ; les régions arrêtées restent pleines
  R.forEach(([nom, code, , at, tl], i) => {
    if (t < tl) { const k = Math.floor(t / 0.11 + i * 3.7) % POOL.length; regionFlag(nom, FL[POOL[k]], 0.42); X.save(); X.globalAlpha = 0.25; regionPath(nom); X.fillStyle = '#0B0E14'; X.fill('evenodd'); X.restore(); }
    else regionFlag(nom, FL[code], 0.96, t < tl + 0.6 ? 1 - (t - tl) / 0.6 : 0);
    if (i < 4) dropShape(code, at, t, tl); });
  pill(X, innerWidth / 2, 335, 'Tu nous l\u2019as demandé : la PACA', 'rgba(12,14,20,.88)', '#F3EEE3', 16, 1, win(t, -1, 2.6, 0.1, 0.4));
  region('Provence-Alpes-Côte d\'Azur', 'rgba(0,0,0,0)', win(t, -1, 4.0, 0.1, 0.3) * (0.6 + 0.4 * Math.sin(t * 6)), '#FF8A5B', 2.6, 14);
  if (t > 6.5 && t < 9.6) ringAt(X, [5.6, 48.7], ((t - 6.5) % 0.9) / 0.9, '#FFD2B8', 70, 2.5);
  gauge(t, win(t, 2.6, 4.9, 0.3, 0.3), 'PACA', 31400, 'Belgique', 30528, 2.7, 3.0, T.belgique);
  gauge(t, win(t, 4.9, 6.6, 0.2, 0.3), 'Bretagne', 27208, 'Haïti', 27750, 4.95, 5.15, T.haiti);
  gauge(t, win(t, 8.1, 10.4, 0.3, 0.3), 'Grand Est', 57433, 'Togo', 56785, 8.2, 8.6, T.togo);
  gauge(t, win(t, 11.4, 14.2, 0.3, 0.3), 'Centre-Val de Loire', 39151, 'Suisse', 41277, 11.5, 12.0, T.suisse);
  if (t > T.suisse && t < 14.2) { const [x, y, v] = P(1.7, 47.5, 1.01); if (v) pill(X, x, y - 44, 'presque !', '#FF4F1F', '#fff', 15, pop(t - T.suisse) || 1, win(t, T.suisse, 14.15, 0.1, 0.3)); }
  // noms sous les drapeaux arrêtés (petits, le drapeau d'abord)
  R.forEach(([nom, code, name, at, tl], i) => { const a = i < 4 ? win(t, tl + 0.3, 30, 0.3, 0.3) : clamp((t - tl - 0.1) / 0.3); if (a <= 0) return; const [x, y, v] = P(...at, 1.01); if (!v) return;
    X.save(); X.globalAlpha = a; X.font = '900 11px Archivo'; X.textAlign = 'center'; X.textBaseline = 'middle'; const w = X.measureText(name).width + 10; X.fillStyle = 'rgba(12,14,20,.82)'; X.beginPath(); X.roundRect(x - w / 2, y + 8, w, 17, 6); X.fill(); X.fillStyle = '#fff'; X.fillText(name, x, y + 17); X.restore(); });
  if (t > T.teaser + 0.2) pill(X, innerWidth / 2, 735, 'Ta région = quel pays ?', '#FF4F1F', '#fff', 18, pop(t - 16.0) || 1, clamp((t - T.teaser - 0.2) / 0.4));
  if (t > 15.4) pill(X, innerWidth / 2, 800, 'Cet après-midi · la taille de son nom', 'rgba(21,21,21,.9)', '#F3EEE3', 15, 1, clamp((t - 15.4) / 0.4));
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
  cap(t); document.getElementById('src').style.opacity = win(t, 16.2, 30, 0.4, 0.3); drawFx(t); composer.render(); };
window.videoReady = true;
