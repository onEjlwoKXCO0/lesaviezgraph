// 056 Quiz 7 gradué, du plus facile au plus dur (01/01/2027, 12 h 30). Voix : piste 160 découpée par videos/056/mix.py.
// Règle du 29/12 : le rythme vient du mouvement (la caméra vole d'un pays à l'autre, l'anneau du compte à rebours se vide en continu,
// le drapeau remplit le pays puis glisse dans sa case) ; une seule pastille qui rebondit par réponse (le nom du pays).
import { G, scene, camera, composer, byId, clamp, ease, easeOut, lerp, D, face, win, makeCam, applyCam, overlay, captions, P, ringAt, pop, pill, loadFlags, viewOffset, mainRing } from './lib.js';
G.setAutoSpin(0); viewOffset(-60);
const Q = [ // id ISO, code drapeau, nom, centre [lon, lat]
  { id: '076', c: 'br', n: 'Brésil', at: [-52.0, -10.5] },
  { id: '484', c: 'mx', n: 'Mexique', at: [-102.0, 23.5] },
  { id: '300', c: 'gr', n: 'Grèce', at: [22.3, 39.2] },
  { id: '764', c: 'th', n: 'Thaïlande', at: [101.0, 14.5] },
  { id: '398', c: 'kz', n: 'Kazakhstan', at: [67.5, 48.0] },
];
// départs des phrases (mix.py) : 0 question, 1 Espagne, 2 « Numéro deux », 3 Inde, 4 « Numéro trois », 5 Vietnam, 6 « Numéro quatre… attends », 7 Pérou, 8 « Et le boss final », 9 Mongolie, 10 conclusion
const ST = [0.05, 3.05, 4.83, 8.57, 11.22, 14.94, 16.18, 22.02, 23.65, 27.99, 31.85];
const CD = 2.8, ANS = [ST[1], ST[3], ST[5], ST[7], ST[9]], CDS = [0, ST[3] - CD, ST[5] - CD, ST[7] - CD, ST[9] - CD];
const FL = {}; await Promise.all(Q.map((q) => new Promise((ok) => { const im = new Image(); im.onload = () => { FL[q.c] = im; ok(); }; im.src = `/flags/${q.c}.png`; })));
const X = overlay('✓ Kazakhstan 2 724 900 km², plus grand pays enclavé du monde (Guinness World Records ; CIA World Factbook) · Frontières : Natural Earth · Drapeaux : flag-icons · Image : NASA Earth Observatory');
await Promise.all(['900 20px Archivo', '700 12px Grotesk', '600 11px Inter'].map((x) => document.fonts.load(x)));
document.getElementById('src').style.top = '790px';

// ── caméra : vue continentale (le pays reste repérable), lente poussée pendant le compte à rebours, grand vol entre les pays ──
const unwrap = (() => { let prev = null; return (lon) => { if (prev !== null) { while (lon - prev > 180) lon -= 360; while (lon - prev < -180) lon += 360; } prev = lon; return lon; }; })();
const L = Q.map((q) => unwrap(q.at[0]));
const F = Q.map((q, i) => face(L[i], q.at[1]));
const K = [];
// chaque question : arrivée large et en biais, plongée pendant le compte à rebours, la caméra continue de tourner autour du pays après la réponse
const T0 = [0, 6.15, 12.5, 19.6, 25.6], TEND = [3.9, 10.3, 16.5, 23.3, 30.4], DA = [2.75, 2.1, 1.6, 1.85, 2.3]; // distance à la réponse selon la taille du pays
// vols de plus de 150° (Vietnam → Pérou, Pérou → Mongolie) : la caméra monte d'abord à mi-chemin (pas de « sauts »)
Q.forEach((q, i) => { const f = F[i], t0 = T0[i], sg = i % 2 ? -1 : 1;
  if (i === 0) { K.push({ t: t0, s: f.s - 0.05, ti: f.ti + 0.06, d: 5.6, p: 0.02, y: -2.2 }); K.push({ t: 1.4, s: f.s - 0.12, ti: f.ti - 0.03, d: 3.05, p: 0.18, y: -0.45 }); }
  else K.push({ t: t0, s: f.s - 0.08 * sg, ti: f.ti - 0.04, d: DA[i] + 0.8, p: 0.1, y: -0.8 * sg });
  K.push({ t: ANS[i], s: f.s - 0.01 * sg, ti: f.ti, d: DA[i], p: 0.3, y: 0.0 });
  K.push({ t: TEND[i], s: f.s + 0.1 * sg, ti: f.ti + 0.03, d: i === 2 || i === 3 ? 2.6 : DA[i] + 0.3, p: 0.4, y: 0.75 * sg });
  if (i === 1) K.push({ t: 11.4, ...face((L[1] + L[2]) / 2, 36), d: 3.8, p: 0.0, y: 0.0 }); });
const SP = face(unwrap(125), 2.0);
K.push({ t: 32.6, s: F[4].s + 0.06, ti: F[4].ti, d: 2.75, p: 0.15, y: 0.1 });
K.push({ t: 37.8, s: SP.s, ti: SP.ti, d: 3.3, p: 0.05, y: 0.0 });
const cam = makeCam(K);

// pays : silhouette lumineuse pendant la question, drapeau dans la forme à la réponse
function path(id) { const c = byId.get(id); X.beginPath(); let any = false; for (const ring of c.rings) { if (ring.length < 3) continue; let pen = false; for (const [lo, la] of ring) { const [x, y, v] = P(lo, la); if (!v) { pen = false; continue; } any = true; if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } X.closePath(); } return any; }
function bbox(id) { const c = byId.get(id); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const r of [mainRing(c)]) for (const [lo, la] of r) { const [x, y, v] = P(lo, la); if (!v) continue; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; }
function silhouette(q, a, glow) { if (a <= 0) return; X.save(); X.globalAlpha = a; if (!path(q.id)) { X.restore(); return; } X.shadowColor = '#FFFFFF'; X.shadowBlur = 18 + 10 * glow; X.fillStyle = 'rgba(255,250,240,.96)'; X.fill(); X.shadowBlur = 0; X.lineWidth = 1.6; X.strokeStyle = '#fff'; X.stroke(); X.restore(); }
function flagIn(q, k, a = 1) { if (k <= 0 || a <= 0) return; X.save(); X.globalAlpha = a; if (!path(q.id)) { X.restore(); return; } X.clip(); const [x0, y0, x1, y1] = bbox(q.id); const w = x1 - x0, h = y1 - y0, im = FL[q.c];
  // le drapeau monte du bas de la forme (balayage), il ne surgit pas
  const r = im.width / im.height; let W = w * 1.1, H = W / r; if (H < h * 1.1) { H = h * 1.1; W = H * r; } X.beginPath(); X.rect(x0 - 5, y1 - (h + 10) * ease(k), w + 10, (h + 10) * ease(k)); X.clip();
  X.drawImage(im, (x0 + x1) / 2 - W / 2, (y0 + y1) / 2 - H / 2, W, H); X.restore(); }

// compte à rebours : anneau qui se vide en continu, chiffre qui glisse
function countdown(t, t0, t1, a) { if (a <= 0) return; const cx = innerWidth / 2, cy = 770, R = 34; const u = clamp((t - t0) / (t1 - t0)); const n = Math.max(1, 3 - Math.floor(u * 3)); const ph = (u * 3) % 1;
  X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(12,14,20,.78)'; X.beginPath(); X.arc(cx, cy, R + 12, 0, 7); X.fill();
  X.lineWidth = 6; X.strokeStyle = 'rgba(243,238,227,.18)'; X.beginPath(); X.arc(cx, cy, R, 0, 7); X.stroke();
  X.strokeStyle = '#FF4F1F'; X.shadowColor = '#FF4F1F'; X.shadowBlur = 12; X.beginPath(); X.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * (1 - u)); X.stroke(); X.shadowBlur = 0;
  X.font = '900 34px Archivo'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#fff'; X.globalAlpha = a; X.fillText(String(n), cx, cy + 2 + 8 * (1 - easeOut(ph / 0.25))); X.restore(); }
// les 5 cases du bas : chaque drapeau trouvé glisse dans sa case
const SLOT = (i) => [innerWidth / 2 + (i - 2) * 62, 868];
function slots(t) { const aS = clamp(t / 0.4); X.save(); X.globalAlpha = aS;
  for (let i = 0; i < 5; i++) { const [x, y] = SLOT(i); X.fillStyle = 'rgba(12,14,20,.7)'; X.strokeStyle = 'rgba(243,238,227,.45)'; X.lineWidth = 1.2; X.beginPath(); X.roundRect(x - 26, y - 20, 52, 40, 7); X.fill(); X.stroke(); X.font = '700 12px Grotesk'; X.fillStyle = 'rgba(243,238,227,.6)'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(i + 1), x, y + 1); } X.restore();
  Q.forEach((q, i) => { const k = easeOut((t - ANS[i] - 1.1) / 0.6); if (k <= 0) return; const [sx, sy] = SLOT(i); const [x, y] = [innerWidth / 2, 520]; const px = lerp(x, sx, k), py = lerp(y, sy, k) - Math.sin(k * Math.PI) * 30, w = lerp(90, 46, k);
    const im = FL[q.c]; const h = w * 0.75; X.save(); X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 6; X.drawImage(im, px - w / 2, py - h / 2, w, h); X.restore(); }); }

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  Q.forEach((q, i) => { const a = win(t, CDS[i] - (i === 0 ? 1 : 0.6), i === 4 ? 33.6 : ANS[i] + 2.2, 0.4, 0.6); if (a <= 0) return;
    const glow = 0.5 + 0.5 * Math.sin(t * 4); silhouette(q, a * (1 - 0.35 * clamp((t - ANS[i]) / 0.5)), t < ANS[i] ? glow : 0);
    flagIn(q, clamp((t - ANS[i]) / 0.45), a);
    if (t > ANS[i] - 0.05) ringAt(X, q.at, (t - ANS[i]) / 1.0, '#FFFFFF', 70, 3);
    const [x0, y0, x1] = bbox(q.id); const cx = (x0 + x1) / 2;
    if (t > ANS[i]) pill(X, cx, y0 - 30, q.n, '#FF4F1F', '#fff', 20, pop(t - ANS[i]) || 1, a);
    if (t > CDS[i] && t < ANS[i]) pill(X, cx, y0 - 30, '?', 'rgba(21,21,21,.9)', '#F3EEE3', 20, 1, a * clamp((t - CDS[i]) / 0.3)); });
  // compte à rebours de chaque question
  Q.forEach((q, i) => countdown(t, CDS[i], ANS[i], win(t, CDS[i] - 0.15, ANS[i] + 0.2, 0.15, 0.2)));
  // défi (image 0) et numéro de la question
  { const a = win(t, -1, 3.4, 0.1, 0.4); if (a > 0) pill(X, innerWidth / 2, 690, 'QUIZ · 5 pays · du plus facile au plus dur', '#FF4F1F', '#fff', 15, 1, a); }
  [ST[2], ST[4], ST[6], ST[8]].forEach((s, k) => { const a = win(t, s - 0.1, s + 1.6, 0.25, 0.35); if (a > 0) { X.save(); X.globalAlpha = a; X.font = '900 64px Archivo'; X.textAlign = 'center'; X.fillStyle = '#fff'; X.shadowColor = 'rgba(0,0,0,.7)'; X.shadowBlur = 14; X.fillText(['2/5', '3/5', '4/5', '5/5'][k], innerWidth / 2 + (1 - a) * 30, 470); X.restore(); } });
  // Kazakhstan : 2,7 millions de km², sans accès à l'océan
  { const a = win(t, 29.2, 31.8, 0.35, 0.4); if (a > 0) { X.save(); X.globalAlpha = a; const y = 640 + (1 - easeOut(clamp((t - 29.2) / 0.5))) * 40; X.fillStyle = 'rgba(12,14,20,.82)'; X.beginPath(); X.roundRect(innerWidth - 230, y - 10, 190, 92, 14); X.fill();
    X.font = '900 34px Archivo'; X.fillStyle = '#FF4F1F'; X.textAlign = 'center'; X.fillText('2,7 M km²', innerWidth - 135, y + 34); X.font = '700 13px Grotesk'; X.fillStyle = '#F3EEE3'; X.fillText('0 km de côte sur l\u2019océan', innerWidth - 135, y + 62); X.restore(); } }
  slots(t);
  // fin : cap sur les océans (épisode « la taille de sa mer »)
  if (t > 33.6) { const a = clamp((t - 33.6) / 0.5); [[150, 5], [-170, -5], [90, -15], [130, 20], [170, -25]].forEach((c, k) => ringAt(X, c, ((t - 33.8 - k * 0.3) % 1.9) / 1.9, '#7FD3FF', 70, 2.5));
    pill(X, innerWidth / 2, 690, 'Cet après-midi · la taille de sa mer', '#1D6FA3', '#fff', 15, pop(t - 36.6) || 1, a); }
}
const cap = captions([
  { t: 0, html: 'Ce pays, tu le trouves en <em>3 secondes</em> ?', instant: true },
  { t: ST[1], html: 'Le <em>Brésil</em> ! Facile.', step: 0.2 },
  { t: ST[2], html: 'Numéro deux…', step: 0.25 },
  { t: ST[3], html: 'Le <em>Mexique</em>. Et après, ça se corse.', step: 0.24 },
  { t: ST[4], html: 'Numéro trois…', step: 0.25 },
  { t: ST[5], html: 'La <em>Grèce</em>.', step: 0.2 },
  { t: ST[6], html: 'Numéro quatre… attends, celui-là est plus dur…', step: 0.25 },
  { t: ST[7], html: 'La <em>Thaïlande</em>.', step: 0.2 },
  { t: ST[8], html: 'Et le boss final…', step: 0.3 },
  { t: ST[9], html: 'Le <em>Kazakhstan</em> : le plus grand pays du monde sans accès à la mer.', step: 0.23 },
  { t: ST[10], html: 'Alors, combien sur <em>cinq</em> ?', step: 0.3 },
  { t: 33.7, html: 'Cet après-midi : la carte du monde si chaque pays avait la taille de sa <em>mer</em>.', step: 0.2, end: 37.7 },
]);
window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0; cap(t); document.getElementById('src').style.opacity = clamp((t - 28.6) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
