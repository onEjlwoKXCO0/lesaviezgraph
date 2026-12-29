// 050 « Combien de pays tiennent dans l'Antarctique ? » (30/12/2026). Voix : piste 146 resserrée par videos/050/mix.py.
// Chaque pays tombe à sa vraie taille sur l'Antarctique, puis devient un secteur de même surface (partage calculé ici, en projection polaire).
// Rythme par le mouvement : orbite continue autour du pôle, chutes, jauge qui se remplit. Une pastille qui rebondit : « + la France ! ».
import { G, scene, camera, composer, byId, clamp, ease, easeOut, lerp, D, face, win, makeCam, applyCam, overlay, captions, P, proj, trueShape, frameAt, onSphere, ringAt, pop, pill, viewOffset } from './lib.js';
G.setAutoSpin(0); viewOffset(-35);
const TOT = 14200000; // Antarctique, CIA World Factbook
const C = [ // ordre autour du pôle ; surfaces : CIA / Universalis ; France métropolitaine : Insee
  { id: '356', c: 'in', n: 'Inde', km2: 3287263, land: 1.30, fall: 1.36 },
  { id: '032', c: 'ar', n: 'Argentine', km2: 2780400, land: 3.45, fall: 0.75 },
  { id: '398', c: 'kz', n: 'Kazakhstan', km2: 2724900, land: 4.85, fall: 0.75 },
  { id: '012', c: 'dz', n: 'Algérie', km2: 2381741, land: 8.30, fall: 0.8 },
  { id: '484', c: 'mx', n: 'Mexique', km2: 1964375, land: 10.95, fall: 0.75 },
  { id: '250', c: 'fr', n: 'France métropolitaine', km2: 543940, land: 15.40, fall: 0.9 },
];
const T_RESTE = 12.4, T_TEASER = 17.15, DUR = 23.4;
const FLI = {}; await Promise.all(C.map((p) => new Promise((ok) => { const im = new Image(); im.onload = () => { FLI[p.c] = im; ok(); }; im.src = `/flags/${p.c}.png`; })));
const X = overlay('✓ Antarctique 14,2 M km² (CIA) · Inde, Argentine, Kazakhstan, Algérie, Mexique (CIA, Universalis) · France métropolitaine 543 940 km² (Insee) · Image : NASA Earth Observatory');
document.getElementById('src').style.top = '300px';

// ── partage de l'Antarctique en secteurs autour du pôle (projection polaire équidistante, poids sin(c)/c) ──
const ant = byId.get('010');
const N = 900, K = N / 2 / 32; // colatitude 0-32° → rayon 0-450 px
const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
const pol = (lo, la) => { const c = 90 + la; return [N / 2 + K * c * Math.sin(lo * D), N / 2 + K * c * Math.cos(lo * D)]; };
g.fillStyle = '#fff'; g.beginPath(); for (const r of ant.rings) { r.forEach(([lo, la], i) => { const [x, y] = pol(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); } g.fill('nonzero');
const px = g.getImageData(0, 0, N, N).data, NB = 1440, bins = new Float64Array(NB), bx = new Float64Array(NB), by = new Float64Array(NB);
let tot = 0;
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (px[(y * N + x) * 4] < 128) continue; const dx = x - N / 2, dy = y - N / 2, r = Math.hypot(dx, dy) / K; if (r < 0.01) continue; const c = r * D, w = Math.sin(c) / c;
  const th = (Math.atan2(dx, dy) / D + 360) % 360; const b = Math.floor(th * 4) % NB; bins[b] += w; bx[b] += w * dx; by[b] += w * dy; tot += w; }
const pxKm = (1 / K) * 111.2; const measured = tot * pxKm * pxKm; // contrôle : surface mesurée de la carte
const TH0 = 317; // début du 1er secteur (degrés de longitude)
let acc = 0, b0 = Math.round(TH0 * 4) % NB; const SECT = [];
for (const p of [...C, { n: 'reste', km2: TOT - C.reduce((s, q) => s + q.km2, 0) }]) { const target = (p.km2 / TOT) * tot; let s = 0, sx = 0, sy = 0, b = b0, n = 0; while (s < target && n < NB) { s += bins[b]; sx += bx[b]; sy += by[b]; b = (b + 1) % NB; n++; }
  const r = Math.hypot(sx, sy) / s / K; const lon = Math.atan2(sx, sy) / D; SECT.push({ lon0: b0 / 4, lon1: b / 4, centre: [lon, -90 + r] }); b0 = b; }
window.SECT = SECT; window.MEASURED = measured;

// chemins : Antarctique (pour découper), secteur (part de gâteau autour du pôle)
function antPath() { X.beginPath(); for (const r of ant.rings) { let pen = false; for (const [lo, la] of r) { const [x, y, v] = P(lo, la); if (!v) { pen = false; continue; } if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } X.closePath(); } }
function sectorPath(s) { let a = s.lon0, b = s.lon1; if (b <= a) b += 360; const [px0, py0] = P(0, -90); X.beginPath(); X.moveTo(px0, py0); for (let lo = a; lo <= b + 0.01; lo += 1) { const [x, y] = P(lo, -58); X.lineTo(x, y); } X.closePath(); }
function bboxSector(s) { let a = s.lon0, b = s.lon1; if (b <= a) b += 360; const pts = [P(0, -90)]; for (let lo = a; lo <= b; lo += 3) for (const la of [-85, -78, -70, -63]) pts.push(P(lo, la)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; }
function sectorFill(i, a, glow = 0) { if (a <= 0) return; const s = SECT[i], p = C[i]; X.save(); antPath(); X.clip(); sectorPath(s); X.clip(); const [x0, y0, x1, y1] = bboxSector(s); const im = FLI[p.c];
  X.globalAlpha = a * 0.86; const w = x1 - x0, h = y1 - y0, r = im.width / im.height; let W = w, H = w / r; if (H < h) { H = h; W = h * r; } X.drawImage(im, (x0 + x1) / 2 - W / 2, (y0 + y1) / 2 - H / 2, W, H);
  X.globalAlpha = a; X.strokeStyle = 'rgba(255,255,255,.95)'; X.lineWidth = 2 + 2 * glow; X.shadowColor = '#fff'; X.shadowBlur = 8 * glow; sectorPath(s); X.stroke(); X.restore(); }
function restFill(a, t, before) { if (a <= 0) return; const s = before ? { lon0: SECT[5].lon0, lon1: SECT[6].lon1 } : SECT[6]; X.save(); antPath(); X.clip(); sectorPath(s); X.clip(); X.globalAlpha = a; X.fillStyle = 'rgba(255,79,31,.30)'; X.fill(); X.setLineDash([7, 6]); X.lineDashOffset = -t * 30; X.strokeStyle = '#FF8A5C'; X.lineWidth = 2.5; X.shadowColor = '#FF4F1F'; X.shadowBlur = 12; sectorPath(s); X.stroke(); X.restore(); }
// vraie forme qui tombe (glisse depuis l'extérieur, se pose), puis se fond dans son secteur
const SH = C.map((p) => trueShape(p.id));
function flagShape(i, at, sc, a) { if (a <= 0) return; const F = frameAt(...at), xy = []; for (const [x, y] of SH[i]) { const [px, py, v] = proj(onSphere(F, x * sc, y * sc, 1.01)); if (v) xy.push([px, py]); } if (xy.length < 3) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of xy) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  X.save(); X.globalAlpha = a * 0.85; X.fillStyle = 'rgba(20,14,10,.75)'; X.beginPath(); xy.forEach(([x, y], k) => (k ? X.lineTo(x, y + 4.5) : X.moveTo(x, y + 4.5))); X.closePath(); X.fill(); X.restore();
  X.save(); X.globalAlpha = a; X.beginPath(); xy.forEach(([x, y], k) => (k ? X.lineTo(x, y) : X.moveTo(x, y))); X.closePath(); X.save(); X.clip(); const im = FLI[C[i].c], w = x1 - x0, h = y1 - y0, r = im.width / im.height; let W = w, H = w / r; if (H < h) { H = h; W = h * r; }
  X.drawImage(im, (x0 + x1) / 2 - W / 2, (y0 + y1) / 2 - H / 2, W, H); X.restore(); X.strokeStyle = '#fff'; X.lineWidth = 1.4; X.stroke(); X.restore(); }
function drop(i, t) { const p = C[i], s = SECT[i]; const u = (t - (p.land - p.fall)) / p.fall; if (u < 0) return; const k = easeOut(u);
  const out = (1 - k) * 26; const at = [s.centre[0], s.centre[1] + out]; const melt = clamp((t - p.land - 0.35) / 0.6);
  flagShape(i, at, 1 + 1.1 * (1 - k), clamp(u * 2.2 + (i === 0 ? 0.75 : 0)) * (1 - 0.9 * melt));
  sectorFill(i, melt, 1 - melt); if (t > p.land) ringAt(X, s.centre, (t - p.land) / 0.9, '#FFFFFF', 60, 3); }

// ── caméra : vue sous le pôle Sud, orbite continue (la Terre tourne sous nous), plongée puis recul pour le teaser ──
const S0 = face(25, -88).s, TI = -88 * D * 0.9;
const cam = makeCam([
  { t: 0, s: S0, ti: TI, d: 3.6, p: 0.05, y: -0.55 },
  { t: 1.5, s: S0 + 1.1, ti: TI, d: 2.35, p: 0.12, y: -0.2 },
  { t: 3.4, s: S0 + 2.2, ti: TI + 0.04, d: 2.1, p: 0.42, y: 0.15 },
  { t: 6.2, s: S0 + 3.7, ti: TI + 0.01, d: 2.3, p: 0.08, y: 0.35 },
  { t: 8.4, s: S0 + 4.9, ti: TI + 0.05, d: 2.05, p: 0.44, y: 0.1 },
  { t: 11.0, s: S0 + 6.3, ti: TI + 0.01, d: 2.25, p: 0.1, y: -0.2 },
  { t: 12.3, s: S0 + 6.9, ti: TI + 0.03, d: 2.18, p: 0.24, y: -0.25 },
  { t: 15.6, s: S0 + 8.4, ti: TI + 0.04, d: 2.02, p: 0.38, y: 0.1 },
  { t: 17.2, s: S0 + 9.1, ti: TI + 0.01, d: 2.2, p: 0.18, y: 0.25 },
  { t: DUR, s: S0 + 12.0, ti: -40 * D * 0.9, d: 2.75, p: 0.1, y: 0.12 },
]);

// jauge du bas : la surface de l'Antarctique se remplit pays après pays
function gauge(t) { const a = clamp(t / 0.3) * (1 - clamp((t - T_TEASER - 0.5) / 0.6)); if (a <= 0) return; const x = 56, w = innerWidth - 112, y = 842;
  X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(12,14,20,.82)'; X.beginPath(); X.roundRect(x - 14, y - 48, w + 28, 92, 14); X.fill();
  X.font = '700 12px Grotesk'; X.fillStyle = '#F3EEE3'; X.textBaseline = 'middle'; X.fillText('ANTARCTIQUE · 14,2 MILLIONS DE KM²', x, y - 30);
  X.fillStyle = 'rgba(243,238,227,.15)'; X.fillRect(x, y - 14, w, 20); let cx = x, used = 0;
  C.forEach((p, i) => { const k = ease((t - p.land) / 0.5); if (k <= 0) return; const ww = w * p.km2 / TOT * k; const im = FLI[p.c]; X.save(); X.beginPath(); X.rect(cx, y - 14, ww, 20); X.clip(); X.drawImage(im, cx, y - 24, Math.max(ww, 40), 40); X.restore(); X.strokeStyle = 'rgba(0,0,0,.5)'; X.strokeRect(cx, y - 14, ww, 20); cx += ww; used += p.km2 * k; });
  const n = C.filter((p) => t >= p.land).length; X.font = '900 15px Archivo'; X.textAlign = 'right'; X.fillStyle = '#FF8A5C'; X.fillText(n ? `${n} pays` : '?', x + w, y - 30);
  const r = clamp((t - T_RESTE) / 0.4); if (r > 0) { X.textAlign = 'center'; X.globalAlpha = a * r; X.font = '700 13px Grotesk'; X.fillStyle = '#FFD2B8'; const left = TOT - C.slice(0, t >= C[5].land ? 6 : 5).reduce((s, p) => s + p.km2, 0); X.fillText(`il reste ≈ ${(left / 1e6).toFixed(1).replace('.', ',')} million de km²`, innerWidth / 2 + (1 - r) * 16, y + 24); }
  X.restore(); }
function label(i, t) { const p = C[i], s = SECT[i]; const a = win(t, p.land + 0.1, T_TEASER + 1.0, 0.35, 0.5); if (a <= 0 || i === 5) return; const [x, y, v] = P(...s.centre, 1.01); if (!v) return;
  X.save(); X.globalAlpha = a; X.font = '900 13px Archivo'; X.textAlign = 'center'; X.textBaseline = 'middle'; const w = X.measureText(p.n).width + 16; X.fillStyle = 'rgba(12,14,20,.82)'; X.beginPath(); X.roundRect(x - w / 2, y + 14, w, 22, 8); X.fill(); X.fillStyle = '#fff'; X.fillText(p.n, x, y + 25.5); X.restore(); }

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  // contour lumineux de l'Antarctique dès l'image 0
  X.save(); X.globalAlpha = 0.9 * (1 - 0.5 * clamp((t - T_TEASER) / 1)); antPath(); X.strokeStyle = '#BFE8FF'; X.lineWidth = 2.2; X.shadowColor = '#9FDCFF'; X.shadowBlur = 14; X.stroke(); X.restore();
  // le reste (orange) : visible quand on dit « il reste encore de la place », la France vient s'y poser
  restFill(win(t, T_RESTE - 0.1, T_TEASER + 1.5, 0.4, 0.6) * (t > C[5].land + 0.6 ? 0.55 : 1), t, t < C[5].land + 0.6);
  for (let i = 0; i < 6; i++) { drop(i, t); label(i, t); }
  if (t > C[5].land) pill(X, innerWidth / 2, 700, '+ la France métropolitaine !', '#FF4F1F', '#fff', 19, pop(t - C[5].land) || 1, win(t, C[5].land, T_TEASER + 0.6, 0.1, 0.4));
  gauge(t);
  if (t > T_TEASER + 0.3) pill(X, innerWidth / 2, 780, 'Ce soir · 19 h', 'rgba(21,21,21,.9)', '#F3EEE3', 16, 1, clamp((t - T_TEASER - 0.3) / 0.5));
}
const cap = captions([
  { t: 0, html: 'Combien de pays tiennent dans l\u2019<em>Antarctique</em> ?', instant: true },
  { t: 2.22, html: 'L\u2019Inde : <em>un</em>.', step: 0.3 },
  { t: 3.38, html: 'L\u2019Argentine : <em>deux</em>.', step: 0.3 },
  { t: 4.75, html: 'Le Kazakhstan : <em>trois</em>.', step: 0.32 },
  { t: 6.25, html: 'Et attends, ce n\u2019est pas <em>fini</em>.', step: 0.24 },
  { t: 8.10, html: 'L\u2019Algérie, le plus grand pays d\u2019Afrique : <em>quatre</em>.', step: 0.27 },
  { t: 10.90, html: 'Le Mexique : <em>cinq</em>.', step: 0.25 },
  { t: 12.37, html: 'Mais le plus fou, c\u2019est qu\u2019il reste encore de la <em>place</em>…', step: 0.2 },
  { t: 14.77, html: '… pour toute la <em>France métropolitaine</em>.', step: 0.3 },
  { t: T_TEASER, html: 'Ce soir : la carte du monde si chaque pays avait la taille de sa <em>population</em>.', step: 0.27 },
]);
window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0; cap(t); document.getElementById('src').style.opacity = clamp((t - 19.6) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
