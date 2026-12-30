// 054 « Où la France touche-t-elle les Pays-Bas ? » (Saint-Martin, 31/12/2026, 19 h). Voix : piste 155, videos/054/mix.py.
// Recette du record Diomède : bizarrerie de carte + vraie image satellite (Sentinel-2, 9/12/2025). Rythme par le mouvement :
// vol Europe → Caraïbes, puis l'image satellite voyage (zoom, panoramique, légère rotation) ; une pastille qui rebondit par phrase.
import { G, scene, camera, composer, byId, clamp, ease, easeOut, lerp, D, face, win, makeCam, applyCam, overlay, captions, P, ringAt, pop, pill, viewOffset } from './lib.js';
G.setAutoSpin(0); viewOffset(20);
const X = overlay('✓ Universalis · IEDOM · CIA World Factbook · Guinness World Records · Contains modified Copernicus Sentinel data 2025 · frontière : Natural Earth');
const SM = await fetch('/data/saint-martin.json').then((r) => r.json());
const SAT = new Image(); SAT.src = '/' + SM.image_pad; await SAT.decode(); const PAD = SM.pad; // image élargie : bords fondus dans la mer
const FL = {}; for (const c of ['fr', 'nl']) { FL[c] = new Image(); FL[c].src = `/flags/${c}.png`; await FL[c].decode().catch(() => {}); }

// ── globe : l'Europe (France et Pays-Bas), puis vol vers les Caraïbes ──
const ISL = [-63.06, 18.06];
const unwrap = (() => { let prev = null; return (lon) => { if (prev !== null) { while (lon - prev > 180) lon -= 360; while (lon - prev < -180) lon += 360; } prev = lon; return lon; }; })();
const f = (lo, la) => face(unwrap(lo), la);
const EUR = f(5.0, 54.8), ATL = f(-32, 32), CAR = f(ISL[0], ISL[1]);
const cam = makeCam([
  { t: 0, ...EUR, d: 2.05, p: 0.06, y: -0.45 }, { t: 1.4, s: EUR.s + 0.02, ti: EUR.ti, d: 1.8, p: 0.2, y: -0.05 },
  { t: 2.4, s: EUR.s + 0.06, ti: EUR.ti - 0.03, d: 2.6, p: 0.08, y: 0.1 }, { t: 3.6, ...ATL, d: 3.6, p: 0.0, y: 0.0 },
  { t: 4.7, ...CAR, d: 1.9, p: 0.15, y: -0.1 }, { t: 5.8, s: CAR.s, ti: CAR.ti, d: 1.12, p: 0.25, y: 0.05 }, { t: 33, s: CAR.s, ti: CAR.ti, d: 1.12, p: 0.25, y: 0.05 },
]);
// ── l'image satellite : sa propre « caméra » (centre x, y dans l'image ; échelle ; rotation en radians) ──
// s = centre x, ti = centre y, d = échelle, y = rotation (makeCam lisse chaque canal)
const V = makeCam([
  { t: 5.3, s: 800, ti: 640, d: 0.3, p: 0, y: 0.0 },
  { t: 6.6, s: 790, ti: 620, d: 0.4, p: 0, y: -0.03 },
  { t: 8.9, s: 820, ti: 700, d: 0.4, p: 0, y: 0.03 },
  { t: 10.6, s: 1050, ti: 860, d: 0.52, p: 0, y: 0.05 },
  { t: 12.0, s: 760, ti: 760, d: 0.55, p: 0, y: 0.0 },
  { t: 13.6, s: 470, ti: 740, d: 0.78, p: 0, y: -0.05 },
  { t: 15.2, s: 760, ti: 640, d: 0.4, p: 0, y: -0.02 },
  { t: 17.7, s: 800, ti: 650, d: 0.36, p: 0, y: 0.04 },
  { t: 20.5, s: 820, ti: 640, d: 0.4, p: 0, y: -0.03 },
  { t: 22.6, s: 1300, ti: 900, d: 0.46, p: 0, y: 0.03 },
  { t: 25.0, s: 900, ti: 300, d: 0.42, p: 0, y: -0.04 },
  { t: 27.2, s: 600, ti: 700, d: 0.36, p: 0, y: 0.02 },
  { t: 29.4, s: 800, ti: 650, d: 0.36, p: 0, y: -0.02 },
  { t: 33, s: 800, ti: 640, d: 0.31, p: 0, y: 0.0 },
]);
const CX = () => innerWidth / 2, CY = () => 500;
function toScr(v, x, y) { const dx = (x - v.s) * v.d, dy = (y - v.ti) * v.d, c = Math.cos(v.y), s = Math.sin(v.y); return [CX() + dx * c - dy * s, CY() + dx * s + dy * c]; }
function pathPx(v, pts, prog = 1) { const n = pts.length - 1, L = n * prog; X.beginPath(); for (let i = 0; i <= Math.floor(L); i++) { const [x, y] = toScr(v, ...pts[i]); i ? X.lineTo(x, y) : X.moveTo(x, y); } const k = L - Math.floor(L); if (k > 0 && Math.floor(L) < n) { const a = pts[Math.floor(L)], b = pts[Math.floor(L) + 1]; X.lineTo(...toScr(v, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)); } }
function pointAt(pts, prog) { const n = pts.length - 1, L = clamp(prog) * n, i = Math.min(n - 1, Math.floor(L)), k = L - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; }
const B = SM.border;
function halfPlane(v, north) { const ext = 3000, pts = [[B[0][0] - ext, B[0][1] + (north ? 0 : 0)], ...B, [B[B.length - 1][0] + ext, B[B.length - 1][1] + ext * 0.39]]; X.beginPath(); pts.forEach(([x, y], i) => { const [a, b] = toScr(v, x, y); i ? X.lineTo(a, b) : X.moveTo(a, b); });
  for (const [x, y] of north ? [[B[B.length - 1][0] + ext, -ext], [B[0][0] - ext, -ext]] : [[B[B.length - 1][0] + ext, ext * 3], [B[0][0] - ext, ext * 3]]) X.lineTo(...toScr(v, x, y)); X.closePath(); }
function lenOf(p) { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; }
const LFR = lenOf(SM.walk_fr), LNL = lenOf(SM.walk_nl);

function geoFlag(id, code, a) { if (a <= 0) return; const c = byId.get(id); const rings = c.rings.filter((r) => { const lo = r.reduce((s, p) => s + p[0], 0) / r.length, la = r.reduce((s, p) => s + p[1], 0) / r.length; return lo > -6 && lo < 10 && la > 41 && la < 54; });
  const pts = []; X.save(); X.beginPath(); for (const r of rings) { let pen = false; for (const [lo, la] of r) { const [x, y, v] = P(lo, la, 1.008); if (!v) { pen = false; continue; } pts.push([x, y]); if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } X.closePath(); }
  if (pts.length < 3) { X.restore(); return; } X.globalAlpha = a; X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 10; X.fillStyle = '#fff'; X.fill(); X.shadowBlur = 0; X.save(); X.clip();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } X.drawImage(FL[code], x0, y0, x1 - x0, y1 - y0); X.restore();
  X.strokeStyle = '#fff'; X.lineWidth = 1.4; X.stroke(); X.restore(); }
function lbl(x, y, txt, a, sc = 1, bg = 'rgba(12,14,20,.85)', fg = '#F3EEE3', size = 14) { if (a > 0) pill(X, x, y, txt, bg, fg, size, sc, a); }
function note(txt, y, a) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.font = '700 13px Grotesk'; const w = X.measureText(txt).width + 20; X.fillStyle = 'rgba(12,14,20,.8)'; X.beginPath(); X.roundRect(innerWidth / 2 - w / 2, y - 13, w, 26, 13); X.fill(); X.fillStyle = '#F3EEE3'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(txt, innerWidth / 2, y + 1); X.restore(); }

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  // 1. Europe : la France et les Pays-Bas s'allument, la Belgique entre les deux
  const aE = win(t, -1, 2.9, 0.2, 0.5); geoFlag('250', 'fr', aE * clamp((t + 0.6) / 0.5)); geoFlag('528', 'nl', aE * clamp((t - 0.5) / 0.4));
  if (aE > 0) { const [x, y, v] = P(4.6, 50.6, 1.01); if (v) lbl(x, y, 'Belgique', aE * clamp((t - 1.0) / 0.4), 1, 'rgba(12,14,20,.7)', '#F3EEE3', 11); const [a1, b1, v1] = P(2.4, 46.6, 1.01); if (v1) lbl(a1, b1 + 34, 'France', aE, 1, '#fff', '#151515', 13); const [a2, b2, v2] = P(5.6, 52.4, 1.01); if (v2) lbl(a2 + 40, b2 - 18, 'Pays-Bas', aE * clamp((t - 0.5) / 0.4), pop(t - 0.55) || 1, '#FF7A1A', '#fff', 13); }
  // 2. vol : l'île pointée dans les Caraïbes
  if (t > 3.6 && t < 6.2) { const a = win(t, 3.6, 6.2, 0.3, 0.4); const [x, y, v] = P(...ISL, 1.01); if (v) { ringAt(X, ISL, ((t - 3.8) % 1.0) / 1.0, '#FF4F1F', 40, 2.5); lbl(x, y - 30, 'Saint-Martin', a * clamp((t - 4.9) / 0.3), pop(t - 5.13) || 1, '#FF4F1F', '#fff', 15); } if (t < 4.9) lbl(innerWidth / 2, 760, 'Caraïbes', a * clamp((t - 4.0) / 0.3), 1, 'rgba(12,14,20,.8)', '#fff', 13); }
  // 3. l'image satellite prend le relais (fondu 5,3 → 5,9 s) et ne s'arrête jamais de bouger
  const aS = clamp((t - 5.3) / 0.6); if (aS <= 0) return;
  const v = V(t); const sepia = win(t, 18.0, 21.4, 0.6, 0.6);
  X.save(); X.globalAlpha = aS; X.fillStyle = '#0B1A2C'; X.fillRect(0, 0, innerWidth, innerHeight);
  X.translate(CX(), CY()); X.rotate(v.y); X.scale(v.d, v.d); X.filter = sepia > 0 ? `sepia(${0.8 * sepia}) saturate(${1 - 0.4 * sepia})` : 'none'; X.drawImage(SAT, -v.s - PAD, -v.ti - PAD); X.filter = 'none'; X.restore();
  // nord France (bleu), sud Pays-Bas (orange) : teinte douce de part et d'autre de la frontière
  const aFr = win(t, 6.8, 28.4, 0.5, 0.5) * aS, aNl = win(t, 7.6, 28.4, 0.5, 0.5) * aS;
  X.save(); X.globalCompositeOperation = 'soft-light'; X.globalAlpha = aFr * 0.6; halfPlane(v, true); X.fillStyle = '#2E6BFF'; X.fill(); X.globalAlpha = aNl * 0.45; halfPlane(v, false); X.fillStyle = '#FF7A1A'; X.fill(); X.restore();
  // la frontière se trace d'ouest en est (6,2 → 7,4 s), puis elle « respire » doucement
  const pb = ease(clamp((t - 6.2) / 1.2)); if (pb > 0) { X.save(); X.globalAlpha = aS * win(t, 6.2, 31, 0.2, 0.6); X.strokeStyle = '#FFFFFF'; X.lineWidth = 3.2; X.setLineDash([12, 7]); X.lineDashOffset = -t * 30; X.shadowColor = '#fff'; X.shadowBlur = 10; pathPx(v, B, pb); X.stroke(); X.restore(); }
  { const [x, y] = toScr(v, 760, 430); lbl(x, y, 'France', aFr, 1, '#2E6BFF', '#fff', 15); const [x2, y2] = toScr(v, 980, 1080); lbl(x2, y2, 'Pays-Bas', aNl * (1 - win(t, 14.0, 17.9, 0.3, 0.3)) * (1 - win(t, 22.6, 28.5, 0.3, 0.3)), pop(t - 8.35) || 1, '#FF7A1A', '#fff', 15); }
  // aucun contrôle : une barrière posée sur la frontière s'efface, « 0 contrôle »
  if (t > 9.2 && t < 12.3) { const a = win(t, 9.2, 12.3, 0.3, 0.3), k = ease(clamp((t - 10.53) / 0.6)); const [x, y] = toScr(v, 1100, 880); X.save(); X.globalAlpha = a * (1 - k); X.translate(x, y); X.rotate(-0.4 * k); X.fillStyle = '#fff'; X.fillRect(-46, -6, 92, 12); X.fillStyle = '#E4002B'; for (let i = -40; i < 46; i += 24) X.fillRect(i, -6, 12, 12); X.fillStyle = '#333'; X.fillRect(-52, -16, 8, 40); X.restore();
    lbl(x, y - 40, '0 contrôle', a * clamp((t - 10.45) / 0.2), pop(t - 10.53) || 1, '#FF4F1F', '#fff', 17); }
  // le lagon coupé en deux
  if (t > 12.6 && t < 15.0) { const a = win(t, 12.6, 15.0, 0.3, 0.4) * aS; const [x, y] = toScr(v, ...SM.lagoon); X.save(); X.globalAlpha = a; X.strokeStyle = '#7FD3FF'; X.lineWidth = 3; X.shadowColor = '#7FD3FF'; X.shadowBlur = 12; X.beginPath(); X.arc(x, y, 115 * v.d * (1 + 0.04 * Math.sin(t * 5)), 0, 7); X.stroke(); X.restore();
    lbl(x, y - 125 * v.d - 18, 'un lagon coupé en deux', a, pop(t - 13.03) || 1, '#7FD3FF', '#0B1A2A', 15); }
  // record : 87 km², plus petite île habitée partagée entre deux pays
  if (t > 13.9 && t < 18.2) { const a = win(t, 13.9, 18.2, 0.3, 0.4); const n = Math.round(87 * ease(clamp((t - 14.0) / 2.0))); X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(12,14,20,.84)'; X.beginPath(); X.roundRect(innerWidth / 2 - 130, 690, 260, 98, 16); X.fill(); X.font = '900 44px Archivo'; X.fillStyle = '#FF4F1F'; X.textAlign = 'center'; X.fillText(n + ' km²', innerWidth / 2, 744); X.font = '700 13px Grotesk'; X.fillStyle = '#F3EEE3'; X.fillText('l\u2019île entière · moins que Paris (105 km²)', innerWidth / 2, 772); X.restore();
    lbl(innerWidth / 2, 668, 'record du monde', a * clamp((t - 16.1) / 0.2), pop(t - 16.21) || 1, '#FFC94D', '#151515', 15); }
  // 1648 : les années défilent à rebours, l'image vire au sépia
  if (t > 17.9 && t < 21.6) { const a = win(t, 17.9, 21.6, 0.3, 0.3); const yr = Math.round(lerp(2025, 1648, easeOut(clamp((t - 18.1) / 2.25)))); X.save(); X.globalAlpha = a; X.font = '900 78px Archivo'; X.textAlign = 'center'; X.fillStyle = '#fff'; X.shadowColor = 'rgba(0,0,0,.75)'; X.shadowBlur = 18; const sc = t > 20.38 ? (pop(t - 20.38) || 1) : 1; X.translate(innerWidth / 2, 760); X.scale(sc, sc); X.fillText(String(yr), 0, 0); X.restore(); }
  // la légende : deux marcheurs partent d'Oyster Pond, le Français par le nord, le Hollandais par le sud (même temps, le Français va plus loin)
  if (t > 21.6) { const a = win(t, 21.6, 28.5, 0.3, 0.4) * aS, k = clamp((t - 22.9) / 4.0); const kFr = ease(k); // même temps de marche : le Français couvre le long chemin du nord, le Hollandais le court chemin du sud
    lbl(innerWidth / 2, 690, 'selon la légende', a * clamp((t - 21.7) / 0.3), 1, 'rgba(12,14,20,.85)', '#FFC94D', 14);
    for (const [pts, pr, col, txt, flag] of [[SM.walk_fr, kFr, '#2E6BFF', 'le Français', 'fr'], [SM.walk_nl, kFr, '#FF7A1A', 'le Hollandais', 'nl']]) {
      X.save(); X.globalAlpha = a; X.strokeStyle = col; X.lineWidth = 5; X.lineCap = 'round'; X.lineJoin = 'round'; X.shadowColor = col; X.shadowBlur = 12; pathPx(v, pts, pr); X.stroke(); X.restore();
      const [px, py] = pointAt(pts, pr), [x, y] = toScr(v, px, py); X.save(); X.globalAlpha = a; X.fillStyle = '#fff'; X.beginPath(); X.arc(x, y, 8, 0, 7); X.fill(); X.drawImage(FL[flag], x - 9, y - 6, 18, 12); X.restore();
      if (t > 23.0 && t < 26.6) lbl(x, y - 22, txt, a * win(t, 23.0, 26.6, 0.3, 0.3), 1, col, '#fff', 12); }
    if (t > 26.7) { const aa = win(t, 26.7, 28.6, 0.3, 0.3); lbl(innerWidth / 2, 740, 'France 53 km² · Pays-Bas 34 km²', aa, 1, 'rgba(12,14,20,.88)', '#F3EEE3', 15); lbl(innerWidth / 2, 700, 'plus loin', aa * clamp((t - 27.7) / 0.2), pop(t - 27.8) || 1, '#2E6BFF', '#fff', 18); } }
  // teaser
  if (t > 28.5) note('Demain midi · le quiz, partie 7', 760, clamp((t - 28.6) / 0.4));
}

const cap = captions([
  { t: 0, html: 'Où la France touche-t-elle les <em>Pays-Bas</em> ?', instant: true },
  { t: 2.53, html: 'Pas en Europe : sur une île des Caraïbes, <em>Saint-Martin</em>.', step: 0.26 },
  { t: 6.05, html: 'Au nord, la France. Au sud, les <em>Pays-Bas</em>.', step: 0.28 },
  { t: 9.09, html: 'Et attends : il n\u2019y a <em>aucun contrôle</em> à la frontière.', step: 0.26 },
  { t: 12.23, html: 'Elle coupe même un <em>lagon</em> en deux.', step: 0.24 },
  { t: 13.89, html: 'C\u2019est la plus petite île habitée du monde <em>partagée entre deux pays</em>.', step: 0.24 },
  { t: 17.92, html: 'Mais le plus fou, c\u2019est comment ils l\u2019ont partagée, en <em>1648</em>.', step: 0.24 },
  { t: 21.55, html: 'Selon la légende, un Français et un Hollandais ont marché chacun de leur côté… et le Français est allé <em>plus loin</em>.', step: 0.23 },
  { t: 28.51, html: 'Demain midi : le quiz, partie <em>sept</em>.', step: 0.3 },
]);
document.getElementById('src').style.top = '880px';
window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0;
  cap(t); document.getElementById('src').style.opacity = clamp((t - 6.0) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
