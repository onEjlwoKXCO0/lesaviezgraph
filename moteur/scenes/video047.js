// 047 « Combien de France tiennent dans l'Iran ? » — version mouvement (29/12/2026). Voix : piste 132 recalée par videos/047/mix.py.
// Règle : le rythme vient de la caméra et des pays qui glissent ; une seule pastille qui rebondit par phrase.
import * as THREE from 'three';
import { G, scene, camera, composer, earthMat, byId, clamp, ease, easeOut, lerp, D, face, win, makeCam, applyCam, overlay, captions, P, proj, trueShape, shape, fillC, ringAt, pop, pill, loadFlags, flag, frameAt, onSphere, viewOffset } from './lib.js';
G.setAutoSpin(0); viewOffset(-95);
await loadFlags(['fr', 'ch', 'be', 'ir', 'dz']);
const PZ = new Image(); PZ.src = '/data/baarle-puzzle-048.jpg'; await PZ.decode();
const X = overlay('✓ Iran 1 648 195 km² (CIA) · France métropolitaine 543 940 km² (Insee) · Suisse 41 291 km² · Belgique 30 528 km² · Algérie 2 381 741 km² (CIA)');

// ── caméra : drone qui ne s'arrête jamais ──
const IR = face(53.5, 32.5), DZ = face(3, 28), BA = face(4.93, 51.44);
const cam = makeCam([
  { t: 0, s: IR.s - 0.14, ti: IR.ti - 0.03, d: 2.75, p: 0.12, y: -0.46 },
  { t: 1.4, s: IR.s - 0.07, ti: IR.ti, d: 1.96, p: 0.24, y: -0.20 },
  { t: 3.4, s: IR.s - 0.02, ti: IR.ti, d: 1.80, p: 0.32, y: -0.04 },
  { t: 5.0, s: IR.s + 0.00, ti: IR.ti + 0.01, d: 1.68, p: 0.40, y: 0.08 },
  { t: 6.7, s: IR.s + 0.02, ti: IR.ti + 0.02, d: 1.58, p: 0.45, y: 0.18 },
  { t: 8.6, s: IR.s + 0.05, ti: IR.ti + 0.01, d: 1.84, p: 0.38, y: 0.30 },
  { t: 10.4, s: IR.s + 0.08, ti: IR.ti, d: 1.68, p: 0.30, y: 0.12 },
  { t: 12.8, s: IR.s + 0.12, ti: IR.ti, d: 1.96, p: 0.24, y: -0.12 },
  { t: 15.0, s: DZ.s - 0.02, ti: DZ.ti, d: 2.12, p: 0.30, y: -0.04 },
  { t: 17.2, s: DZ.s + 0.02, ti: DZ.ti + 0.01, d: 1.98, p: 0.40, y: 0.10 },
  { t: 19.4, s: BA.s, ti: BA.ti, d: 1.60, p: 0.42, y: 0.10 },
  { t: 21.0, s: BA.s + 0.01, ti: BA.ti, d: 1.46, p: 0.52, y: 0.20 },
  { t: 22.4, s: BA.s + 0.015, ti: BA.ti, d: 1.40, p: 0.56, y: 0.24 },
]);

// ── formes vraie taille ──
const SH = { fr: trueShape('250'), ch: trueShape('756'), be: trueShape('056'), ir: trueShape('364') };
const iran = byId.get('364'), alg = byId.get('012');
function inRing(r, lo, la) { let ins = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) ins = !ins; } return ins; }
const inC = (c, lo, la) => c.rings.some((r) => inRing(r, lo, la));
// N centres dans un pays (grille hexagonale resserrée jusqu'à N), triés d'ouest en est
function pack(c, N, box) { let cand = [];
  for (let st = 8; st >= 0.4; st -= 0.05) { cand = [];
    for (let la = box[1]; la <= box[3]; la += st * 0.866) { const row = Math.round((la - box[1]) / (st * 0.866)); for (let lo = box[0] + (row % 2) * st / 2; lo <= box[2]; lo += st / Math.cos(la * D)) if (inC(c, lo, la)) cand.push([lo, la]); }
    if (cand.length >= N) break; }
  return cand.slice(0, N).sort((a, b) => a[0] - b[0] || b[1] - a[1]); }
const IBOX = [44, 25, 63.5, 40];
const F3 = [[50.6, 34.6], [58.4, 33.2], [55.6, 28.6]];
const CH40 = pack(iran, 40, IBOX), BE54 = pack(iran, 54, IBOX);
// zone de l'Iran dans l'Algérie : la part nord de l'Algérie de même surface (1 648 195 / 2 381 741 = 69 %)
let LCUT = 25; { const cells = []; for (let la = 18.9; la <= 37.2; la += 0.1) for (let lo = -8.7; lo <= 12; lo += 0.1) if (inC(alg, lo, la)) cells.push(la);
  cells.sort((a, b) => b - a); let tot = cells.reduce((s, la) => s + Math.cos(la * D), 0), acc = 0; for (const la of cells) { acc += Math.cos(la * D); if (acc >= 0.692 * tot) { LCUT = la; break; } } }

// forme remplie avec le vrai drapeau (clip sur la forme)
function flagShape(pts, at, sc, a, code, rot = 0, glow = 6) { if (a <= 0 || sc <= 0) return; const F = frameAt(...at); const cr = Math.cos(rot), sr = Math.sin(rot); const xy = [];
  for (const [x0, y0] of pts) { const [px, py, v] = proj(onSphere(F, (x0 * cr - y0 * sr) * sc, (x0 * sr + y0 * cr) * sc, 1.009)); if (v) xy.push([px, py]); }
  if (xy.length < 3) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of xy) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  // relief : épaisseur sombre sous la forme (comme l'ancien moteur), la forme paraît posée et nette
  X.save(); X.globalAlpha = a * 0.85; X.fillStyle = 'rgba(20,14,10,.75)'; X.beginPath(); xy.forEach(([x, y], i) => (i ? X.lineTo(x, y + 4.5) : X.moveTo(x, y + 4.5))); X.closePath(); X.fill(); X.restore();
  X.save(); X.globalAlpha = a; X.beginPath(); xy.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y))); X.closePath();
  X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = glow; X.fillStyle = '#fff'; X.fill(); X.shadowBlur = 0;
  X.save(); X.clip(); flagImg(code, x0, y0, x1 - x0, y1 - y0); X.restore(); X.strokeStyle = 'rgba(255,255,255,.95)'; X.lineWidth = 1.2; X.stroke(); X.restore(); }
const FLI = {}; for (const c of ['fr', 'ch', 'be', 'ir']) { FLI[c] = new Image(); FLI[c].src = `/flags/${c}.png`; }
await Promise.all(Object.values(FLI).map((im) => im.decode().catch(() => {})));
function flagImg(code, x, y, w, h) { const im = FLI[code]; if (code === 'ch') { X.fillStyle = '#DA291C'; X.fillRect(x, y, w, h); const s = Math.min(w, h); X.fillStyle = '#fff'; X.fillRect(x + w / 2 - s * 0.1, y + h / 2 - s * 0.3, s * 0.2, s * 0.6); X.fillRect(x + w / 2 - s * 0.3, y + h / 2 - s * 0.1, s * 0.6, s * 0.2); return; }
  // le drapeau garde ses proportions et couvre la forme
  const r = im.width / im.height; let W = w, H = w / r; if (H < h) { H = h; W = h * r; } X.drawImage(im, x + (w - W) / 2, y + (h - H) / 2, W, H); }

// arrivée d'une forme : elle glisse d'en haut (vers le nord à l'écran) et se pose (pas de rebond)
function drop(pts, at, tLand, dur, a, code, sc = 1, glow = 6) { const u = (TT - (tLand - dur)) / dur; if (u <= 0) return; const uu = u; const k = easeOut(uu);
  const lift = (1 - k) * 0.12, F = at; flagShape(pts, [F[0], F[1] + lift / D], sc * (1 + 0.25 * (1 - k)), a * clamp(uu * 2.5), code, 0, glow + 10 * (1 - k)); }
let TT = 0;

// compteur du bas : les chiffres montent en douceur ; rebond seulement sur la valeur finale de la phrase
function counter(t, val, label, a, finalAt) { if (a <= 0) return; const cx = innerWidth / 2, cy = 800;
  X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(12,14,20,.78)'; X.strokeStyle = 'rgba(243,238,227,.35)'; X.lineWidth = 1; X.beginPath(); X.roundRect(cx - 120, cy - 46, 240, 92, 18); X.fill(); X.stroke();
  const sc = finalAt != null ? pop(t - finalAt) || 1 : 1; X.translate(cx, cy - 8); X.scale(sc, sc); X.font = '900 44px Archivo'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#FF4F1F'; X.shadowColor = 'rgba(255,79,31,.6)'; X.shadowBlur = 12; X.fillText(val, 0, 0); X.restore();
  X.save(); X.globalAlpha = a; X.font = '700 13px Grotesk'; X.textAlign = 'center'; X.fillStyle = '#F3EEE3'; X.fillText(label, cx, cy + 30); X.restore(); }
function note(txt, y, a, dx = 0) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.font = '700 12px Grotesk'; const w = X.measureText(txt).width + 18; X.translate((1 - a) * 18 + dx, 0); X.fillStyle = 'rgba(12,14,20,.75)'; X.beginPath(); X.roundRect(innerWidth / 2 - w / 2, y - 12, w, 24, 12); X.fill(); X.fillStyle = '#F3EEE3'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(txt, innerWidth / 2, y + 1); X.restore(); }
const countN = (t, t0, t1, N) => Math.max(0, Math.min(N, Math.floor((t - t0) / ((t1 - t0) / N)) + 1));

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  // Iran éclairé dès 0 s (contour qui respire très doucement)
  const aI = win(t, -1, 13.6, 0.3, 0.5); fillC(X, '364', 'rgba(255,214,150,.22)', aI, 'rgba(255,224,170,1)', 2.4, 14);
  // 1. trois France (posées à 1,3 s, sur « deux » et sur « trois »)
  const aF = win(t, -1, 5.4, 0.3, 0.6); const LF = [1.3, 2.65, 3.17];
  F3.forEach((c, k) => { drop(SH.fr, c, LF[k], k === 0 ? 1.5 : 0.75, aF, 'fr'); ringAt(X, c, (t - LF[k]) / 0.9, '#FFFFFF', 46, 2.5); });
  const nF = t < 1.3 ? 0 : t < 2.65 ? 1 : t < 3.17 ? 2 : 3;
  counter(t, nF ? String(nF) : '?', nF ? 'France dans l\u2019Iran' : 'France dans l\u2019Iran ?', win(t, -1, 5.0, 0.3, 0.5), nF === 3 ? 3.17 : null);
  note('France métropolitaine · 543 940 km²', 870, win(t, 0.2, 4.9, 0.4, 0.4));
  if (t > 3.3 && t < 5.2) note('≈ 3,03 France', 900, win(t, 3.3, 5.0, 0.3, 0.3));
  // 2. la Suisse : une seule d'abord (sur « Suisse »), puis la vague de 40
  const aC = win(t, 6.2, 9.6, 0.2, 0.5);
  const t0C = 7.25, t1C = 8.45;
  CH40.forEach((c, k) => { const tl = k === 0 ? 6.6 : t0C + (k / 39) * (t1C - t0C); drop(SH.ch, k === 0 ? [54, 32.5] : c, tl, 0.45, aC, 'ch', 0.96, 4); });
  const nC = t < 6.6 ? 0 : t < t0C ? 1 : Math.min(40, 1 + countN(t, t0C, t1C, 39));
  counter(t, nC >= 40 ? '≈ 40' : String(nC), 'Suisse dans l\u2019Iran', win(t, 6.5, 9.4, 0.25, 0.4), nC >= 40 ? 8.46 : null);
  note('Suisse · 41 291 km²', 870, win(t, 6.7, 9.3, 0.3, 0.3));
  // 3. la Belgique : une seule (sur « Belgique ? »), puis la vague de 54
  const aB = win(t, 9.3, 13.4, 0.2, 0.5); const t0B = 10.5, t1B = 11.6;
  BE54.forEach((c, k) => { const tl = k === 0 ? 9.55 : t0B + (k / 53) * (t1B - t0B); drop(SH.be, k === 0 ? [54, 32.5] : c, tl, 0.4, aB, 'be', 0.96, 3); });
  const nB = t < 9.55 ? 0 : t < t0B ? 1 : Math.min(54, 1 + countN(t, t0B, t1B, 53));
  counter(t, nB >= 54 ? '≈ 54' : String(nB), 'Belgique dans l\u2019Iran', win(t, 9.45, 13.3, 0.25, 0.4), nB >= 54 ? 11.62 : null);
  note('Belgique · 30 528 km²', 870, win(t, 9.6, 13.2, 0.3, 0.3));
  // 4. l'Iran vole jusqu'à l'Algérie et s'y pose (sur « dedans »), puis remplit sa part de surface
  if (t > 13.2 && t < 19.0) { const a = win(t, 13.2, 19.0, 0.3, 0.5);
    fillC(X, '012', 'rgba(243,238,227,.22)', a * clamp((t - 14.2) / 0.5), '#F3EEE3', 2, 12);
    const k = ease((t - 13.4) / 2.3), c0 = iran.centroid, c1 = [2.6, 31.4]; const at = [lerp(c0[0], c1[0], k), lerp(c0[1], c1[1], k) + Math.sin(k * Math.PI) * 3];
    const zA = clamp((t - 16.75) / 0.6); flagShape(SH.ir, at, 1, a * (1 - zA * 0.85), 'ir', 0, 14);
    if (zA > 0) zone(a * zA);
    ringAt(X, c1, (t - 16.66) / 1.0, '#FFFFFF', 70, 3);
    bars(t, a); }
  // 5. ce soir : Baarle
  if (t > 18.6) { const a = clamp((t - 18.6) / 0.5); const [x, y, v] = P(4.93, 51.44, 1.01);
    if (v) { ringAt(X, [4.93, 51.44], ((t - 19.4) % 1.6) / 1.6, '#FF4F1F', 40, 2.5); X.save(); X.globalAlpha = a; X.fillStyle = '#FF4F1F'; X.beginPath(); X.arc(x, y, 5, 0, 7); X.fill(); X.restore(); pill(X, x, y - 26, 'Baarle', '#FF4F1F', '#fff', 15, pop(t - 19.6), a); }
    const aZ = ease((t - 20.15) / 0.5); if (aZ > 0) { const sc = 1.18 - 0.14 * ease((t - 20.15) / 2.25); X.save(); X.globalAlpha = aZ; X.translate(innerWidth / 2, innerHeight / 2); X.scale(sc, sc); X.rotate((1 - ease((t - 20.15) / 2.25)) * 0.05); X.drawImage(PZ, -innerWidth / 2, -innerHeight / 2, innerWidth, innerHeight); X.restore(); }
    note('Ce soir · 19 h', 800, clamp((t - 19.0) / 0.5)); }
}
// part nord de l'Algérie (69 %) au drapeau iranien
function zone(a) { const c = byId.get('012'); X.save(); X.beginPath(); for (const ring of c.rings) { let pen = false; for (const [lo, la] of ring) { const [x, y, v] = P(lo, la); if (!v) { pen = false; continue; } if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } X.closePath(); }
  X.clip(); const pts = []; for (let lo = -10; lo <= 13; lo += 0.5) pts.push(P(lo, LCUT)); for (let lo = 13; lo >= -10; lo -= 0.5) pts.push(P(lo, 38));
  X.beginPath(); pts.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y))); X.closePath(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  X.clip(); X.globalAlpha = a * 0.92; flagImg('ir', x0, y0, x1 - x0, y1 - y0); X.restore();
  const [lx, ly] = P(1.5, LCUT, 1.01); X.save(); X.globalAlpha = a; X.setLineDash([6, 5]); X.strokeStyle = '#fff'; X.lineWidth = 2; X.beginPath(); const [ax, ay] = P(-6, LCUT), [bx, by] = P(9.5, LCUT); X.moveTo(ax, ay); X.lineTo(bx, by); X.stroke(); X.restore(); }
// jauge : Algérie contre Iran, monte pendant la phrase
function bars(t, a) { const y = 790, x = 70, w = innerWidth - 140; const gA = ease(clamp((t - 14.3) / 1.2)), gI = ease(clamp((t - 15.3) / 1.35));
  X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(12,14,20,.8)'; X.beginPath(); X.roundRect(x - 14, y - 34, w + 28, 108, 14); X.fill();
  X.font = '700 13px Grotesk'; X.fillStyle = '#F3EEE3'; X.textBaseline = 'middle'; X.fillText('Algérie', x, y - 14); X.fillText('Iran', x, y + 26);
  X.fillStyle = 'rgba(243,238,227,.9)'; X.fillRect(x + 70, y - 22, (w - 150) * gA, 16); X.fillStyle = '#FF4F1F'; X.shadowColor = '#FF4F1F'; X.shadowBlur = 10; X.fillRect(x + 70, y + 18, (w - 150) * 0.692 * gI, 16); X.shadowBlur = 0;
  X.font = '900 14px Archivo'; X.textAlign = 'right'; X.fillStyle = '#F3EEE3'; X.fillText((2.38 * gA).toFixed(2).replace('.', ',') + ' M km²', x + w, y - 14); X.fillText((1.65 * gI).toFixed(2).replace('.', ',') + ' M km²', x + w, y + 26);
  const r = clamp((t - 17.0) / 0.4); if (r > 0) { X.globalAlpha = a * r; X.textAlign = 'center'; X.font = '700 13px Grotesk'; X.fillStyle = '#FFD2B8'; X.fillText('il reste ≈ 730 000 km²', innerWidth / 2 + (1 - r) * 16, y + 58); } X.restore(); }

const cap = captions([
  { t: 0, html: 'Combien de <em>France</em> tiennent dans l\u2019<em>Iran</em> ?', instant: true },
  { t: 2.22, html: 'Une. Deux. <em>Trois France</em> entières.', step: 0.3 },
  { t: 4.53, html: 'Et attends de voir ce que ça donne avec la <em>Suisse</em>.', step: 0.27 },
  { t: 7.18, html: 'Presque <em>quarante</em> Suisse.', step: 0.32 },
  { t: 9.15, html: 'Et la <em>Belgique</em> ? Tiens-toi bien.', step: 0.24 },
  { t: 11.02, html: 'Plus de <em>cinquante</em> Belgique dans l\u2019Iran.', step: 0.26 },
  { t: 13.23, html: 'Mais le plus fou, c\u2019est l\u2019<em>Algérie</em> :', step: 0.27 },
  { t: 15.19, html: 'c\u2019est l\u2019<em>Iran</em> qui rentre dedans.', step: 0.27 },
  { t: 17.30, html: 'Ce soir : le village où la frontière traverse les <em>maisons</em>.', step: 0.3 },
]);
document.getElementById('src').style.top = '880px';
window.seek = function (t) { TT = t; applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0;
  cap(t); document.getElementById('src').style.opacity = clamp((t - 19.6) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
