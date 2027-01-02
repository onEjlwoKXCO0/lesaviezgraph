// 063 « Combien de pays tiennent dans l'océan Pacifique ? » (02/01/2027 19 h). Voix : piste 173, départ coupé à 1,0 s (videos/063/mix.py).
// La Russie décolle de sa vraie place dès l'image 0 et se pose dans le Pacifique ; Canada, Chine, États-Unis ; puis tous les pays tombent à leur vraie taille
// (placement glouton par cercles de même surface, chevauchement léger toléré : la preuve est la jauge de surface, pas l'emboîtement) ; une place reste vide pour une 2e Russie.
import { G, scene, camera, composer, byId, clamp, ease, easeOut, lerp, D, face, win, makeCam, applyCam, overlay, captions, P, proj, trueShape, frameAt, onSphere, local, fillC, ringAt, pop, pill, viewOffset, shape } from './lib.js';
import { tagAt, loadFlagsNum, fillFlag } from './carto.js';
G.setAutoSpin(0); viewOffset(-30);
const NOMS = await fetch('/data/noms-fr.json').then((r) => r.json());
const X = overlay('✓ Pacifique : NOAA (plus de 155 millions de km²), Unesco (165,25 M) · terres émergées 148,9 M dont Antarctique ≈ 14,2 M · Russie 17,1 M km² (ONU, CIA) · Contours : Natural Earth · Image : NASA Earth Observatory');
const FLAGS = await loadFlagsNum();
await Promise.all(['900 20px Archivo', '700 12px Grotesk', '600 11px Inter'].map((x) => document.fonts.load(x)));
document.getElementById('src').style.top = '300px';
const DUR = 21.0, RE = 6371;
const T = { q: 0.14, russie: 2.70, sans: 4.34, canada: 5.52, chine: 6.18, usa: 6.70, mais: 7.68, compteur: 8.44, n195: 9.64, dedans: 11.58, fou: 12.78, deux: 14.94, teaser: 16.12 };
const gdist = (a, b) => { const va = G.toVec(a[1], a[0], 1).clone(), vb = G.toVec(b[1], b[0], 1).clone(); return Math.acos(clamp(va.dot(vb), -1, 1)); };
const areaLoc = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; s += x1 * y2 - x2 * y1; } return Math.abs(s) / 2 * RE * RE; };
// pays (195 : ONU + Vatican + Palestine) présents dans les contours
const ALL = [...new Set(G.COUNTRIES.map((c) => c.id))].filter((id) => NOMS[id]).map((id) => { const pts = trueShape(id); return { id, pts, area: areaLoc(pts) }; }).sort((a, b) => b.area - a.area);
const BIG = [['643', [-186, 31], T.sans, '#8EC5EA', 'Russie · 17,1 M km²', [96, 62]], ['124', [-140, 33], T.canada + 0.1, '#F2B766', 'Canada · 10,0 M km²', [-100, 58]],
  ['156', [-197, 0], T.chine + 0.1, '#BFE3B4', 'Chine · 9,6 M km²', [104, 35]], ['840', [-150, 4], T.usa + 0.35, '#C9B6E4', 'États-Unis · 9,8 M km²', [-98, 39]]];
// masque du Pacifique (sans les terres) et points candidats
const land = (lo, la) => { for (const c of G.COUNTRIES) { for (const r of c.rings) { if (r.length < 4) continue; let ins = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { let xi = r[i][0], xj = r[j][0]; const yi = r[i][1], yj = r[j][1]; let x = lo; while (x < -180) x += 360; while (x > 180) x -= 360; if ((yi > la) !== (yj > la) && x < ((xj - xi) * (la - yi)) / (yj - yi) + xi) ins = !ins; } if (ins) return true; } } return false; };
const inPac = (lo, la) => la > -52 && la < 56 && lo > (la > -2 ? -240 : -207) && lo < (la > 8 ? -108 : la > -20 ? -84 : -75) && !land(lo, la);
const CAND = []; for (let la = -50; la <= 54; la += 1.3) for (let lo = -240; lo <= -76; lo += 1.3 / Math.max(0.35, Math.cos(la * D))) if (inPac(lo, la)) CAND.push([lo, la]);
const CTR = [-222, 8]; // spirale partie de l'ouest : la place qui reste est un croissant à l'est
CAND.sort((a, b) => gdist(a, CTR) - gdist(b, CTR));
// remplissage exact par surface : cases de même surface (Δlon = 1,3° / cos lat), remplies en spirale depuis le centre ; le masque vaut 155 M km²
const N = CAND.length, CELLS = CAND.map(([lo, la]) => ({ lo, la, dlo: 1.3 / Math.max(0.35, Math.cos(la * D)) }));
const nOf = (km2) => Math.round(km2 / 155e6 * N);
const L = []; let cur = 0;
const russia = ALL.find((o) => o.id === '643');
// forme de la Russie recalculée autour du centre de sa masse principale (le centre fourni tombe dans le Pacifique : antiméridien)
{ const c = byId.get('643'); const ring = c.rings.reduce((a, r) => (r.length > a.length ? r : a), []); let vx = 0, vy = 0, vz = 0; for (const [lo, la] of ring) { const v = G.toVec(la, lo, 1); vx += v.x; vy += v.y; vz += v.z; }
  const ctr = [Math.atan2(-vz, vx) / D, Math.asin(vy / Math.hypot(vx, vy, vz)) / D]; const F = frameAt(...ctr);
  russia.pts = ring.map(([lo, la]) => { const v = G.toVec(la, lo, 1).normalize(); const cc = clamp(v.dot(F.C), -1, 1); const an = Math.acos(cc); const e = v.dot(F.E), n = v.dot(F.Nn); const h = Math.hypot(e, n) || 1e-9; return [e / h * an, n / h * an]; }); russia.ctr = ctr; }
const KM = { '643': 17.1e6, '124': 9.98e6, '156': 9.6e6, '840': 9.83e6 };
const centroid = (a, b) => { let x = 0, y = 0; for (let k = a; k < b; k++) { x += CELLS[k].lo; y += CELLS[k].la; } return [x / (b - a), y / (b - a)]; };
// les 4 géants gardent leur vraie forme (drapeau) à leur place ; les cases sous leurs formes leur appartiennent
const inPoly = (pts, x, y) => { let ins = false; for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { const [xi, yi] = pts[a], [xj, yj] = pts[b]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins; } return ins; };
const COVER = new Uint8Array(N);
for (const [id, pos, tl, col, lab, from] of BIG) { const o = id === '643' ? russia : ALL.find((q) => q.id === id); const F = frameAt(...pos);
  CELLS.forEach((c, k) => { if (COVER[k]) return; const [x, y] = local(F, c.lo, c.la); if (Math.hypot(x, y) < 0.6 && inPoly(o.pts, x, y)) COVER[k] = 1; });
  L.push({ ...o, at: pos, pos, tl, col, lab, from, big: true }); }
// cases libres rangées le long d'une courbe de Hilbert (lon, sin lat) : chaque pays reçoit un bloc compact, pas une bande
const hil = (n, x, y) => { let d = 0; for (let s = n / 2; s > 0; s /= 2) { const rx = (x & s) > 0 ? 1 : 0, ry = (y & s) > 0 ? 1 : 0; d += s * s * ((3 * rx) ^ ry); if (ry === 0) { if (rx === 1) { x = s - 1 - x; y = s - 1 - y; } const t = x; x = y; y = t; } } return d; };
const FREE = []; CELLS.forEach((c, k) => { if (!COVER[k]) FREE.push(k); });
const hk = (k) => { const c = CELLS[k]; return hil(256, Math.floor(clamp((c.lo + 245) / 175) * 255), Math.floor(clamp((Math.sin(c.la * D) + 0.8) / 1.62) * 255)); };
FREE.sort((a, b) => hk(a) - hk(b));
const REST = ALL.filter((o) => !BIG.some((b) => b[0] === o.id)); const sumR = REST.reduce((s, o) => s + o.area, 0);
const NREST = nOf(134.7e6 - 46.5e6); let accA = 0;
REST.forEach((o, i) => { const c0 = cur; accA += o.area; cur = Math.max(c0, Math.round(NREST * accA / sumR)); const k = i / (REST.length - 1);
  const idx = FREE.slice(c0, cur); L.push({ ...o, idx, at: idx.length ? [idx.reduce((s, q) => s + CELLS[q].lo, 0) / idx.length, idx.reduce((s, q) => s + CELLS[q].la, 0) / idx.length] : [0, 0], tl: i < 8 ? T.mais + 0.25 + i * 0.22 : T.n195 + 0.05 + 1.8 * Math.pow((i - 8) / (REST.length - 9), 0.7) }); });
const R2I = FREE.slice(cur, cur + nOf(17.1e6)); const R2 = [R2I.reduce((s, q) => s + CELLS[q].lo, 0) / R2I.length, R2I.reduce((s, q) => s + CELLS[q].la, 0) / R2I.length];
console.error('PACK libres ' + FREE.length + ', reste ' + NREST + ', R2 ' + R2I.length + ', marge ' + (FREE.length - cur - R2I.length));
function cells(idx, col, alpha, im = null) { if (alpha <= 0 || !idx.length) return; X.save(); X.globalAlpha = alpha;  X.fillStyle = col; X.beginPath(); const bx = [1e9, 1e9, -1e9, -1e9];
  for (const k of idx) { const c = CELLS[k]; const q = [[c.lo - c.dlo / 2, c.la - 0.66], [c.lo + c.dlo / 2, c.la - 0.66], [c.lo + c.dlo / 2, c.la + 0.66], [c.lo - c.dlo / 2, c.la + 0.66]].map(([lo, la]) => P(lo, la, 1.0065)); if (q.some((p) => !p[2])) continue; X.moveTo(q[0][0], q[0][1]); for (let m = 1; m < 4; m++) X.lineTo(q[m][0], q[m][1]); X.closePath(); for (const [x, y] of q) { bx[0] = Math.min(bx[0], x); bx[1] = Math.min(bx[1], y); bx[2] = Math.max(bx[2], x); bx[3] = Math.max(bx[3], y); } }
  X.fill(); if (im && bx[2] > bx[0]) fillFlag(X, im, bx); X.restore(); }
// forme vraie taille remplie d'un drapeau
function flagShape(pts, at, sc, a, im, glow = 10) { if (a <= 0) return; const F = frameAt(...at); const xy = []; for (const [x, y] of pts) { const [px, py, v] = proj(onSphere(F, x * sc, y * sc, 1.009)); if (v) xy.push([px, py]); } if (xy.length < 3) return;
  const bx = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of xy) { bx[0] = Math.min(bx[0], x); bx[1] = Math.min(bx[1], y); bx[2] = Math.max(bx[2], x); bx[3] = Math.max(bx[3], y); }
  X.save(); X.globalAlpha = a; X.beginPath(); xy.forEach(([x, y], k) => (k ? X.lineTo(x, y) : X.moveTo(x, y))); X.closePath(); X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = glow; X.fillStyle = '#fff'; X.fill(); X.shadowBlur = 0; fillFlag(X, im, bx); X.strokeStyle = '#fff'; X.lineWidth = 1.6; X.stroke(); X.restore(); }
const STICK = ['250', '056', '012', '756', '504', '076', '356', '036', '032', '398', '484', '392', '710', '180', '024', '364', '124'].filter((id) => FLAGS[id]);
function sticker(o, t) { const u = t - o.tl - 0.1; if (u < 0) return; const [x, y, v] = P(...o.at, 1.01); if (!v) return; const sc = pop(u) || 1, im = FLAGS[o.id]; const w = 34 * sc, h = 25 * sc;
  X.save(); X.globalAlpha = clamp(u / 0.15); X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 8; X.fillStyle = '#fff'; X.beginPath(); X.roundRect(x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6, 5); X.fill(); X.shadowBlur = 0; X.drawImage(im, x - w / 2, y - h / 2, w, h); X.restore(); }
const AUD = { '250': 'France', '056': 'Belgique', '012': 'Algérie', '756': 'Suisse', '504': 'Maroc' };

const unwrap = (() => { let p = null; return (l) => { if (p !== null) { while (l - p > 180) l -= 360; while (l - p < -180) l += 360; } p = l; return l; }; })();
const K0 = face(unwrap(-205), 40), K1 = face(unwrap(-178), 18), K2 = face(unwrap(-162), 10), K3 = face(unwrap(-160), 2), K4 = face(unwrap(R2[0]), R2[1]), K5 = face(unwrap(-250), 38);
const cam = makeCam([
  { t: 0, ...K0, d: 3.4, p: 0.04, y: -1.5 }, { t: 2.2, ...K0, d: 2.75, p: 0.22, y: 0.05 }, { t: 4.4, ...K1, d: 2.85, p: 0.2, y: 0.1 },
  { t: 7.4, ...K2, d: 3.05, p: 0.16, y: 0.25 }, { t: 8.6, ...face(unwrap(-200), -25), d: 3.1, p: 0.12, y: 0.1 }, { t: 9.6, ...K3, d: 3.45, p: 0.06, y: 0.0 }, { t: 12.3, ...K3, d: 3.3, p: 0.1, y: -0.15 },
  { t: 13.9, ...K4, d: 3.05, p: 0.2, y: -0.05 }, { t: 15.9, ...K4, d: 2.9, p: 0.24, y: 0.1 }, { t: DUR, ...K5, d: 3.4, p: 0.08, y: 0.0 },
]);
const SHAPES = [];
function drop(o, t) {
  if (o.big) { const t0 = o.id === '643' ? 0.0 : o.tl - 1.2; if (t < t0) return; const kk = o.id === '643' ? ease(t / 2.2) : ease((t - t0) / (o.tl - t0)); // la Russie est au-dessus du Pacifique dès 2,2 s (1re récompense avant 1,5 s : elle quitte sa place), se pose sur « sans problème »
    const f = o.id === '643' ? [russia.ctr[0] - 360, russia.ctr[1]] : o.from[0] < -20 ? o.from : [o.from[0] - 360, o.from[1]];
    const at = [lerp(f[0], o.pos[0], kk), lerp(f[1], o.pos[1], kk) + Math.sin(kk * Math.PI) * 5];
    SHAPES.push([o.pts, at, clamp((t - t0) / 0.3), FLAGS[o.id]]);
    if (t > o.tl && t < o.tl + 0.9) ringAt(X, o.pos, (t - o.tl) / 0.9, '#FFFFFF', 70, 3); return; }
  const u = clamp((t - o.tl) / 0.3); if (u <= 0) return; cells(o.idx, '#DDEDF5', 0.95 * u, FLAGS[o.id]); }
function counter(t) { let n = 0; if (t >= L[0].tl) n = 1; for (let i = 1; i < 4; i++) if (t >= L[i].tl) n = i + 1; if (t > T.mais && t < T.n195) n = Math.max(n, 4 + Math.floor(8 * clamp((t - T.mais) / (T.n195 - T.mais))));
  if (t > T.n195) n = Math.max(n, 12, Math.min(195, 4 + Math.round(191 * clamp((t - T.n195) / (T.dedans - T.n195))))); if (t >= T.dedans) n = 195; return n; }
function gauge(t) { const a = win(t, -1, T.teaser + 0.4, 0.1, 0.5); if (a <= 0) return; const x = 56, w = innerWidth - 112, y = 842, TOT = 155;
  let used = 0; for (let i = 0; i < 4; i++) used += [17.1, 9.98, 9.6, 9.83][i] * ease((t - L[i].tl) / 0.5); used += (134.7 - 46.5) * ease((t - T.n195) / (T.dedans - T.n195)); used += 17.1 * ease((t - T.deux - 0.2) / 0.6);
  X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(12,14,20,.84)'; X.beginPath(); X.roundRect(x - 14, y - 48, w + 28, 92, 14); X.fill();
  X.font = '700 12px Grotesk'; X.fillStyle = '#F3EEE3'; X.textBaseline = 'middle'; X.fillText('PACIFIQUE · AU MOINS 155 MILLIONS DE KM²', x, y - 30);
  X.fillStyle = 'rgba(127,211,255,.22)'; X.fillRect(x, y - 14, w, 20); X.fillStyle = '#7FD3FF'; X.fillRect(x, y - 14, w * Math.min(used, 134.7) / TOT, 20);
  if (used > 134.7) { X.fillStyle = '#FF4F1F'; X.fillRect(x + w * 134.7 / TOT, y - 14, w * (used - 134.7) / TOT, 20); }
  X.font = '900 15px Archivo'; X.textAlign = 'right'; X.fillStyle = '#F3EEE3'; X.fillText(`${Math.round(used).toLocaleString('fr-FR')} M km² occupés`, x + w, y - 30);
  if (t > T.fou) { X.globalAlpha = a * clamp((t - T.fou) / 0.4); X.textAlign = 'center'; X.font = '700 13px Grotesk'; X.fillStyle = '#FFD2B8'; X.fillText(t < T.deux ? 'il reste au moins 20 millions de km²' : '+ une 2e Russie (17,1 M km²)', innerWidth / 2, y + 24); }
  X.restore(); }

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  X.fillStyle = 'rgba(4,10,22,.08)'; X.fillRect(0, 0, innerWidth, innerHeight);
  // ondes sur le Pacifique dès l'image 0 (l'océan « attend »)
  if (t < 9.6) { const SEA = [[-160, 10], [-140, -20], [-175, -30], [-130, 15], [-190, 20], [-150, -40], [-120, -5]]; SEA.forEach((c, k) => ringAt(X, c, ((t + k * 0.31) % 1.6) / 1.6, '#7FD3FF', 80, 2.5)); }
  // la vraie Russie s'allume à l'image 0 (elle va décoller)
  fillC(X, '643', 'rgba(142,197,234,.55)', win(t, -1, 2.0, 0.1, 0.8), '#8EC5EA', 2, 12);
  // place qui reste : clignote en orange quand on dit « il reste », puis la 2e Russie s'y pose
  if (t > T.fou - 0.2 && t < T.deux + 0.3) cells(R2I, '#FF8A5C', 0.3 + 0.25 * Math.sin((t - T.fou) * 6));
  SHAPES.length = 0; for (const o of L) drop(o, t);
  for (const [pts, at, a, im] of SHAPES) flagShape(pts, at, 1, a, im);
  if (t > T.deux - 1.0) { const kk = ease((t - T.deux + 1.0) / 1.0); const at = [lerp(russia.ctr[0] - 360, R2[0], kk), lerp(russia.ctr[1], R2[1], kk) + Math.sin(kk * Math.PI) * 5]; const melt = clamp((t - T.deux - 0.2) / 0.5);
    cells(R2I, '#FF4F1F', melt * 0.5); flagShape(russia.pts, at, 1, clamp((t - T.deux + 1.0) / 0.3), FLAGS['643'], 16); if (t > T.deux) ringAt(X, R2, (t - T.deux) / 1.0, '#FF8A5C', 90, 3); }
  // étiquettes
  for (const o of L.slice(0, 4)) tagAt(X, o.pos, o.lab, win(t, o.tl, T.mais + 0.6, 0.2, 0.4), { size: 13, dy: -30 });
  for (const o of L) if (AUD[o.id]) tagAt(X, o.at, AUD[o.id], win(t, o.tl + 0.05, T.fou, 0.2, 0.4), { size: 11, dy: -30, col: o.id === '250' ? '#FF4F1F' : 'rgba(12,14,20,.86)' });
  if (t > T.deux) tagAt(X, R2, 'Russie nº 2', win(t, T.deux, T.teaser + 0.6, 0.1, 0.4), { col: '#FF4F1F', size: 16, dy: -50 });
  // compteur (image 0 : 0 / 195)
  { const n = counter(t); const a = win(t, -1, T.teaser + 0.3, 0.1, 0.4); pill(X, innerWidth / 2, 335, `${n} / 195 pays`, n === 195 ? '#FF4F1F' : 'rgba(12,14,20,.88)', '#fff', 22, n === 195 ? pop(t - T.dedans) || 1 : 1, a); }
  gauge(t);
  if (t > 16.4) pill(X, innerWidth / 2, 780, 'Demain midi · de la France à la Chine', 'rgba(21,21,21,.9)', '#F3EEE3', 15, 1, clamp((t - 16.4) / 0.5));
}
const cap = captions([
  { t: 0, html: 'Combien de pays tiennent dans l\u2019océan <em>Pacifique</em> ?', instant: true },
  { t: T.russie, html: 'La Russie, le plus grand pays du monde : sans <em>problème</em>.', step: 0.2 },
  { t: 5.2, html: 'Puis le Canada, la Chine, les <em>États-Unis</em>…', step: 0.3 },
  { t: T.mais, html: 'Mais attends la fin du <em>compteur</em>.', step: 0.22 },
  { t: T.n195 - 0.05, html: 'Les cent quatre-vingt-quinze pays du monde… tous <em>dedans</em>.', step: 0.24 },
  { t: T.fou, html: 'Et le plus fou : il reste encore assez de place pour une <em>deuxième Russie</em>.', step: 0.2 },
  { t: T.teaser, html: 'Demain midi : combien de pays traverser de la France à la <em>Chine</em> ?', step: 0.24, end: DUR - 0.1 },
]);

window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0; cap(t); document.getElementById('src').style.opacity = clamp((t - 16.0) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
