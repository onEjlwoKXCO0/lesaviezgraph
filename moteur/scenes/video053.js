// 053 « Quel pays est l'Italie… à l'envers ? » (31/12/2026, 16 h 30). Voix : piste 152 (teaser recollé), videos/053/mix.py.
// Rythme par le mouvement : l'Italie se retourne, traverse le globe, la caméra voyage (Europe → Nouvelle-Zélande → France → antipodes → Caraïbes).
// Une seule pastille qui rebondit par phrase, sur le mot clé.
import { G, scene, camera, composer, byId, clamp, ease, easeOut, lerp, D, face, win, makeCam, applyCam, overlay, captions, P, proj, fillC, ringAt, pop, pill, frameAt, onSphere, local, viewOffset } from './lib.js';
G.setAutoSpin(0); viewOffset(30);
const X = overlay('✓ Italie 301 340 km² · Nouvelle-Zélande 268 838 km² (CIA World Factbook) · Rome 41,9° N · Wellington 41,3° S · antipodes de la France : Journal du Net, geodatos');
const FL = {}; for (const c of ['it', 'nz', 'fr']) { FL[c] = new Image(); FL[c].src = `/flags/${c}.png`; }
await Promise.all(Object.values(FL).map((im) => im.decode().catch(() => {})));

// ── données ──
const IT = byId.get('380'), NZ = byId.get('554'), FRc = byId.get('250');
const SHIFT = 162.3; // Rome (12,5° E) → Wellington (174,8° E)
const ringArea = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + (p[0] * q[1] - q[0] * p[1]); }, 0)) / 2;
const itRings = IT.rings.filter((r) => ringArea(r) > 0.6); // botte + Sicile + Sardaigne
const C0 = IT.centroid, C1 = [C0[0] + SHIFT, -C0[1]];
const F0 = frameAt(...C0); const itLocal = itRings.map((r) => r.map(([lo, la]) => local(F0, lo, la)));
const ghost = itRings.map((r) => r.map(([lo, la]) => [lo + SHIFT, -la]));
const cen = (r) => [r.reduce((a, p) => a + p[0], 0) / r.length, r.reduce((a, p) => a + p[1], 0) / r.length];
const frRings = FRc.rings.filter((r) => { const [lo, la] = cen(r); return ringArea(r) > 0.3 && lo > -6 && lo < 10 && la > 41 && la < 52; }); /* France métropolitaine + Corse */ const frAnti = frRings.map((r) => r.map(([lo, la]) => [lo + 180, -la]));
const ANT = [2.5 + 180, -46.6];

// ── caméra (vols ≥ 2 s, pas d'aller-retour dans un même passage) ──
const unwrap = (() => { let prev = null; return (lon) => { if (prev !== null) { while (lon - prev > 180) lon -= 360; while (lon - prev < -180) lon += 360; } prev = lon; return lon; }; })();
const f = (lon, lat) => face(unwrap(lon), lat);
const EU = f(12.5, 38.5), MID = f(95, 2), NZf = f(173, -41.0), EQ = f(172, -26), ALP = f(170.5, -43.2), VOL = f(175.3, -39.3), NZ2 = f(173, -41.5);
const FR = f(2.5, 46.5), MID2 = f(90, 0), ANTf = f(ANT[0] - 360 + 360, ANT[1]), SM = f(-63.05 + 360, 18.07);
const MIDa = face(60, 22), MIDb = face(120, -20), FRa = face(90, 22), MIDc = face(92, 0);
const cam = makeCam([
  { t: 0, ...EU, d: 2.3, p: 0.06, y: -0.6 },
  { t: 1.5, s: EU.s + 0.04, ti: EU.ti, d: 1.75, p: 0.24, y: -0.1 },
  { t: 3.0, s: EU.s + 0.06, ti: EU.ti, d: 1.95, p: 0.18, y: 0.15 },
  { t: 3.8, s: EU.s - 0.05, ti: EU.ti - 0.03, d: 2.9, p: 0.08, y: 0.1 },
  { t: 4.6, ...MIDa, d: 3.7, p: 0.0, y: 0.0 },
  { t: 5.3, ...MIDb, d: 3.4, p: 0.04, y: -0.1 },
  { t: 6.2, ...NZf, d: 2.35, p: 0.2, y: -0.3 },
  { t: 8.0, s: NZf.s - 0.06, ti: NZf.ti, d: 1.85, p: 0.38, y: 0.4 },
  { t: 10.3, ...EQ, d: 2.95, p: 0.1, y: -0.2 },
  { t: 12.7, s: NZ2.s + 0.05, ti: NZ2.ti, d: 2.05, p: 0.28, y: 0.35 },
  { t: 15.6, s: NZ2.s - 0.05, ti: NZ2.ti, d: 1.8, p: 0.42, y: -0.4 },
  { t: 17.6, ...ALP, d: 1.62, p: 0.48, y: -0.55 },
  { t: 19.3, ...VOL, d: 1.65, p: 0.42, y: 0.4 },
  { t: 20.2, s: VOL.s + 0.04, ti: VOL.ti, d: 2.7, p: 0.15, y: 0.1 },
  { t: 21.2, ...FRa, d: 3.8, p: 0.0, y: 0.0 },
  { t: 22.2, ...FR, d: 2.4, p: 0.2, y: -0.2 },
  { t: 23.3, s: FR.s - 0.03, ti: FR.ti, d: 2.25, p: 0.26, y: 0.15 },
  { t: 24.0, s: FR.s - 0.08, ti: FR.ti - 0.04, d: 3.1, p: 0.06, y: 0.05 },
  { t: 25.0, ...MIDc, d: 3.9, p: 0.0, y: 0.0 },
  { t: 26.1, ...ANTf, d: 2.4, p: 0.18, y: -0.25 },
  { t: 27.9, s: ANTf.s - 0.06, ti: ANTf.ti, d: 2.15, p: 0.32, y: 0.3 },
  { t: 28.8, s: ANTf.s - 0.15, ti: ANTf.ti + 0.05, d: 3.1, p: 0.06, y: 0.0 },
  { t: 30.2, ...SM, d: 2.45, p: 0.2, y: -0.15 },
  { t: 32.0, s: SM.s - 0.03, ti: SM.ti, d: 2.1, p: 0.3, y: 0.15 },
]);

// ── dessin ──
function pathGeo(rings) { X.beginPath(); let any = false; for (const r of rings) { let pen = false; for (const [lo, la] of r) { const [x, y, v] = P(lo, la, 1.008); if (!v) { pen = false; continue; } if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; any = true; } } X.closePath(); } return any; }
function flagFill(code, alpha, bbox) { const im = FL[code]; if (!im) return; const [x0, y0, x1, y1] = bbox; const w = x1 - x0, h = y1 - y0, r = im.width / im.height; let W = w, H = w / r; if (H < h) { H = h; W = h * r; } X.globalAlpha = alpha; X.drawImage(im, x0 + (w - W) / 2, y0 + (h - H) / 2, W, H); }
function bboxOf(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; }
// l'Italie en vol : basculement autour de l'axe est-ouest (cos) + trajet sur le globe
function italyFlying(at, flip, a, lift) { if (a <= 0) return; const F = frameAt(...at); const k = Math.cos(flip * Math.PI); const all = [];
  const polys = itLocal.map((r) => r.map(([x, y]) => { const [px, py, v] = proj(onSphere(F, x * (1 + lift * 0.25), y * k * (1 + lift * 0.25), 1.008 + lift * 0.02)); all.push([px, py]); return [px, py, v]; }));
  X.save(); X.globalAlpha = a * 0.8; X.fillStyle = 'rgba(15,10,8,.7)'; for (const p of polys) { X.beginPath(); p.forEach(([x, y], i) => (i ? X.lineTo(x, y + 4 + lift * 18) : X.moveTo(x, y + 4 + lift * 18))); X.closePath(); X.fill(); } X.restore();
  X.save(); X.beginPath(); for (const p of polys) { p.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y))); X.closePath(); }
  X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 10 + lift * 16; X.globalAlpha = a; X.fillStyle = '#fff'; X.fill(); X.shadowBlur = 0; X.save(); X.clip(); flagFill('it', a * (0.75 + 0.25 * Math.abs(k)), bboxOf(all)); X.restore();
  X.globalAlpha = a; X.strokeStyle = 'rgba(255,255,255,.95)'; X.lineWidth = 1.4; X.stroke(); X.restore(); }
function geoFlag(rings, code, a, stroke = '#fff', w = 1.4, glow = 10) { if (a <= 0) return; const pts = []; for (const r of rings) for (const [lo, la] of r) { const [x, y, v] = P(lo, la, 1.008); if (v) pts.push([x, y]); } if (pts.length < 3) return;
  X.save(); if (!pathGeo(rings)) { X.restore(); return; } X.globalAlpha = a; X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = glow; X.fillStyle = '#fff'; X.fill(); X.shadowBlur = 0; X.save(); X.clip(); flagFill(code, a, bboxOf(pts)); X.restore(); X.globalAlpha = a; X.strokeStyle = stroke; X.lineWidth = w; X.stroke(); X.restore(); }
function outline(rings, a, col, w = 2, dash = null, fillCol = null) { if (a <= 0) return; X.save(); if (!pathGeo(rings)) { X.restore(); return; } X.globalAlpha = a; if (fillCol) { X.fillStyle = fillCol; X.fill(); } if (dash) X.setLineDash(dash); X.strokeStyle = col; X.lineWidth = w; X.shadowColor = col; X.shadowBlur = 8; X.stroke(); X.restore(); }
function latLine(lat, a, col, w, dash, lo0 = -180, lo1 = 180, prog = 1) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.strokeStyle = col; X.lineWidth = w; X.shadowColor = col; X.shadowBlur = 10; if (dash) X.setLineDash(dash); X.beginPath(); let pen = false; const end = lo0 + (lo1 - lo0) * prog;
  for (let lo = lo0; lo <= end; lo += 1) { const [x, y, v] = P(lo, lat, 1.008); if (!v) { pen = false; continue; } if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } X.stroke(); X.restore(); }
function poly(pts, a, col, w, prog = 1) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.strokeStyle = col; X.lineWidth = w; X.lineCap = 'round'; X.shadowColor = col; X.shadowBlur = 12; X.beginPath(); const n = Math.max(2, Math.round(pts.length * prog)); let pen = false;
  for (let i = 0; i < n; i++) { const [x, y, v] = P(...pts[i], 1.01); if (!v) { pen = false; continue; } if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } X.stroke(); X.restore(); }
function label(lo, la, txt, a, sc = 1, dy = -24, bg = 'rgba(12,14,20,.82)', fg = '#F3EEE3', size = 13) { const [x, y, v] = P(lo, la, 1.01); if (!v || a <= 0) return; pill(X, x, y + dy, txt, bg, fg, size, sc, a); }
function dot(lo, la, a, col = '#FF4F1F', r = 4.5) { const [x, y, v] = P(lo, la, 1.01); if (!v || a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = col; X.shadowColor = col; X.shadowBlur = 10; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.restore(); }
function note(txt, y, a) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.font = '700 13px Grotesk'; const w = X.measureText(txt).width + 20; X.translate((1 - a) * 16, 0); X.fillStyle = 'rgba(12,14,20,.78)'; X.beginPath(); X.roundRect(innerWidth / 2 - w / 2, y - 13, w, 26, 13); X.fill(); X.fillStyle = '#F3EEE3'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(txt, innerWidth / 2, y + 1); X.restore(); }
// jauge des surfaces : les barres montent pendant la phrase, la valeur finale sur « taille »
function bars(t, a) { if (a <= 0) return; const y = 792, x = 66, w = innerWidth - 132; const gI = ease(clamp((t - 7.1) / 0.9)), gN = ease(clamp((t - 7.5) / 1.1));
  X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(12,14,20,.82)'; X.beginPath(); X.roundRect(x - 14, y - 34, w + 28, 100, 14); X.fill();
  X.font = '700 13px Grotesk'; X.fillStyle = '#F3EEE3'; X.textBaseline = 'middle'; X.fillText('Italie', x, y - 12); X.fillText('Nouvelle-Zélande', x, y + 24);
  const bx = x + 128, bw = w - 228; X.fillStyle = '#009246'; X.fillRect(bx, y - 20, bw * gI, 15); X.fillStyle = '#FF4F1F'; X.shadowColor = '#FF4F1F'; X.shadowBlur = 10; X.fillRect(bx, y + 16, bw * 0.892 * gN, 15); X.shadowBlur = 0;
  X.font = '900 14px Archivo'; X.textAlign = 'right'; X.fillStyle = '#F3EEE3'; X.fillText(Math.round(301340 * gI).toLocaleString('fr-FR') + ' km²', x + w, y - 12); X.fillText(Math.round(268838 * gN).toLocaleString('fr-FR') + ' km²', x + w, y + 24); X.restore(); }

let TT = 0;
const ALPS_NZ = [[167.6, -45.6], [168.4, -44.9], [169.2, -44.2], [170.1, -43.6], [171.0, -43.0], [171.9, -42.5], [172.7, -42.0]];
const ALPS_IT = [[7.0, 45.8], [7.8, 46.1], [8.8, 46.4], [10.0, 46.5], [11.2, 46.7], [12.4, 46.6], [13.6, 46.4]].map(([lo, la]) => [lo + SHIFT, -la]);
const VOLC = [[175.57, -39.28, 'Ruapehu'], [174.06, -39.30, 'Taranaki'], [14.99 + SHIFT, -37.75, 'Etna'], [14.43 + SHIFT, -40.82, 'Vésuve']];

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  // 1. l'Italie : posée, elle se soulève dès 0 s, bascule (0,4 → 2,9 s), puis traverse le globe (3,1 → 6,0 s)
  const kFly = ease(clamp((t - 3.1) / 2.9)), flip = ease(clamp((t - 0.4) / 2.5)), lift = Math.max(clamp(t / 0.6) * (1 - kFly) * 0.6 + Math.sin(kFly * Math.PI) * 0.9, 0);
  const at = [lerp(C0[0], C1[0], kFly), lerp(C0[1], C1[1], kFly)];
  if (t < 6.35) { italyFlying(at, flip, win(t, -1, 6.35, 0.3, 0.3), t > 6.0 ? 0 : lift); if (t < 0.9) label(...C0, '301 340 km²', win(t, -1, 1.6, 0.2, 0.4), 1, 52); }
  // atterrissage : la Nouvelle-Zélande s'allume en or, l'Italie fantôme reste posée dessus
  const aN = win(t, 5.7, 20.4, 0.4, 0.5); outline(NZ.rings, aN, '#FFC94D', 2.4, null, 'rgba(255,201,77,.16)');
  if (t > 5.9 && t < 20.4) { const a = win(t, 5.9, 20.4, 0.3, 0.5); geoFlag(ghost, 'it', a * 0.55, 'rgba(255,255,255,.9)', 1.6, 8); }
  ringAt(X, C1, (t - 5.95) / 1.0, '#FFFFFF', 90, 3);
  if (t > 5.9 && t < 7.2) label(173.5, -38, 'Nouvelle-Zélande', win(t, 5.9, 7.2, 0.2, 0.3), pop(t - 5.95) || 1, -10, '#FFC94D', '#151515', 15);
  // 2. presque la même taille
  bars(t, win(t, 7.0, 11.4, 0.3, 0.4));
  if (t > 8.5 && t < 11.4) note('≈ 89 % de la surface de l\u2019Italie', 868, win(t, 8.5, 11.3, 0.3, 0.3));
  // 3. même distance de l'équateur : l'équateur se trace, puis les 41° Sud
  latLine(0, win(t, 9.0, 17.2, 0.4, 0.5), '#FFFFFF', 2.2, null, 60, 260, ease(clamp((t - 9.0) / 1.4)));
  if (t > 10.9 && t < 17.2) label(165, 0, 'équateur', win(t, 10.9, 17.2, 0.3, 0.4), pop(t - 11.07) || 1, -16);
  latLine(-41.3, win(t, 12.0, 17.2, 0.3, 0.5), '#FF4F1F', 2.4, [8, 6], 150, 200, ease(clamp((t - 12.0) / 1.6)));
  // Rome (sur l'Italie retournée) et Wellington
  const RO = [12.5 + SHIFT, -41.9], WE = [174.78, -41.29];
  dot(...RO, win(t, 11.8, 17.2, 0.2, 0.4), '#009246'); label(...RO, 'Rome · 41,9°', win(t, 11.8, 17.2, 0.3, 0.4), 1, 28, '#009246', '#fff', 12);
  dot(...WE, win(t, 12.9, 17.2, 0.2, 0.4), '#FF4F1F'); label(...WE, 'Wellington · 41,3°', win(t, 12.9, 17.2, 0.3, 0.4), 1, -24, 'rgba(12,14,20,.85)', '#fff', 12);
  if (t > 15.4 && t < 17.2) { const [x, y, v] = P(160, -41.3, 1.01); if (v) pill(X, x, y - 22, '41°', '#FF4F1F', '#fff', 20, pop(t - 15.6) || 1, win(t, 15.4, 17.2, 0.2, 0.3)); }
  // 4. des Alpes des deux côtés (tracés lumineux), puis des volcans des deux côtés (ondes)
  const aA = win(t, 17.0, 20.3, 0.3, 0.5); poly(ALPS_NZ, aA, '#FFFFFF', 4.5, ease(clamp((t - 17.1) / 0.9))); poly(ALPS_IT, aA, '#9FE0B5', 4.5, ease(clamp((t - 17.4) / 0.9)));
  if (t > 17.2 && t < 20.3) { label(170.2, -43.4, 'Alpes du Sud', aA, pop(t - 17.25) || 1, -22, '#fff', '#151515', 13); label(172.4, -46.6, 'Alpes', aA * clamp((t - 17.6) / 0.3), 1, 24, '#009246', '#fff', 12); }
  if (t > 18.4 && t < 20.4) { const a = win(t, 18.4, 20.4, 0.2, 0.4); VOLC.forEach(([lo, la, n], i) => { dot(lo, la, a, i < 2 ? '#FF4F1F' : '#3DDC84', 4); ringAt(X, [lo, la], ((t - 18.55 - i * 0.12) % 0.9) / 0.9, i < 2 ? '#FF4F1F' : '#3DDC84', 30, 2); label(lo, la, n, a, 1, i % 2 ? 22 : -20, 'rgba(12,14,20,.8)', '#fff', 11); }); }
  // 5. la France (le plus fou : ce qu'il y a sous la France)
  const aF = win(t, 20.6, 24.4, 0.4, 0.4); geoFlag(frRings, 'fr', aF, '#fff', 1.6, 12); ringAt(X, [2.5, 46.5], (t - 22.1) / 1.0, '#FFFFFF', 70, 3);
  if (t > 21.9 && t < 24.0) label(2.5, 46.5, 'sous la France ?', win(t, 21.9, 24.0, 0.2, 0.3), pop(t - 22.09) || 1, -60, '#FF4F1F', '#fff', 15);
  // 6. creuse tout droit : un trait part du centre de la France, plonge ; de l'autre côté, la France « en négatif » dans la mer
  if (t > 22.8 && t < 25.2) { const a = win(t, 22.8, 25.2, 0.2, 0.3); const [x, y, v] = P(2.5, 46.5, 1.01); if (v) { const k = ease(clamp((t - 22.9) / 1.0)); X.save(); X.globalAlpha = a; X.strokeStyle = '#FF4F1F'; X.lineWidth = 3; X.setLineDash([10, 6]); X.lineDashOffset = -t * 60; X.beginPath(); X.moveTo(x, y); X.lineTo(x, y + 260 * k); X.stroke(); X.restore(); note('↓ tout droit à travers la Terre', 860, a); } }
  const aAnt = win(t, 25.0, 30.2, 0.4, 0.5); outline(frAnti, aAnt, '#7FD3FF', 2.4, [7, 5], 'rgba(127,211,255,.18)'); outline(NZ.rings, aAnt * 0.9, '#FFC94D', 2, null, 'rgba(255,201,77,.12)');
  ringAt(X, ANT, (t - 25.2) / 1.1, '#7FD3FF', 80, 3);
  if (t > 25.0 && t < 30.2) { label(ANT[0], ANT[1] - 3, 'la France, de l\u2019autre côté', aAnt, (t > 24.7 ? pop(t - 24.79) : 1) || 1, 34, '#7FD3FF', '#0B1A2A', 13); label(173, -40, 'Nouvelle-Zélande', aAnt * clamp((t - 26.4) / 0.4), 1, -18, '#FFC94D', '#151515', 12); }
  // 7. ce soir : Saint-Martin
  if (t > 29.4) { const a = clamp((t - 29.4) / 0.5); dot(-63.05, 18.07, a, '#FF4F1F', 5); ringAt(X, [-63.05, 18.07], ((t - 30.0) % 1.4) / 1.4, '#FF4F1F', 44, 2.5); label(-63.05, 18.07, 'Saint-Martin', a, pop(t - 30.6) || 1, -28, '#FF4F1F', '#fff', 15); note('Ce soir · 19 h', 820, clamp((t - 29.8) / 0.4)); }
}

const cap = captions([
  { t: 0, html: 'Quel pays est l\u2019<em>Italie</em>… à l\u2019envers ?', instant: true },
  { t: 3.23, html: 'Retourne-la… elle tombe pile sur la <em>Nouvelle-Zélande</em>.', step: 0.3 },
  { t: 7.08, html: 'Presque la même <em>taille</em>.', step: 0.3 },
  { t: 8.59, html: 'Et attends : la même distance de l\u2019<em>équateur</em>.', step: 0.3 },
  { t: 11.74, html: 'Rome au nord, Wellington au sud : toutes les deux à <em>41 degrés</em>.', step: 0.32 },
  { t: 17.01, html: 'Des <em>Alpes</em> des deux côtés… et des volcans des deux côtés.', step: 0.28 },
  { t: 20.01, html: 'Mais le plus fou, c\u2019est ce qu\u2019il y a sous la <em>France</em>.', step: 0.24 },
  { t: 22.81, html: 'Creuse tout droit à travers la Terre… tu ressors dans la mer, à côté de la <em>Nouvelle-Zélande</em>.', step: 0.25 },
  { t: 27.92, html: 'Ce soir : où la France touche-t-elle les <em>Pays-Bas</em> ?', step: 0.3 },
]);
document.getElementById('src').style.top = '880px';
window.seek = function (t) { TT = t; applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0;
  cap(t); document.getElementById('src').style.opacity = clamp((t - 7.0) / 0.4) * (t < 27.5 ? 1 : clamp((28.0 - t) / 0.4)); drawFx(t); composer.render(); };
window.videoReady = true;
