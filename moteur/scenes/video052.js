// 052 Quiz 6 gradué, du plus facile au plus dur (31/12/2026, 12 h 30). Voix : piste 151 découpée par videos/052/mix.py.
// Règle du 29/12 : le rythme vient du mouvement (la caméra vole d'un pays à l'autre, l'anneau du compte à rebours se vide en continu,
// le drapeau remplit le pays puis glisse dans sa case) ; une seule pastille qui rebondit par réponse (le nom du pays).
import { G, scene, camera, composer, byId, clamp, ease, easeOut, lerp, D, face, win, makeCam, applyCam, overlay, captions, P, ringAt, pop, pill, loadFlags, viewOffset, mainRing } from './lib.js';
G.setAutoSpin(0); viewOffset(-60);
const Q = [ // id ISO, code drapeau, nom, centre [lon, lat]
  { id: '724', c: 'es', n: 'Espagne', at: [-3.7, 40.2] },
  { id: '356', c: 'in', n: 'Inde', at: [79.0, 22.0] },
  { id: '704', c: 'vn', n: 'Vietnam', at: [106.3, 16.0] },
  { id: '604', c: 'pe', n: 'Pérou', at: [-75.0, -9.5] },
  { id: '496', c: 'mn', n: 'Mongolie', at: [103.8, 46.8] },
];
// départs des phrases (mix.py) : 0 question, 1 Espagne, 2 « Numéro deux », 3 Inde, 4 « Numéro trois », 5 Vietnam, 6 « Numéro quatre… attends », 7 Pérou, 8 « Et le boss final », 9 Mongolie, 10 conclusion
const ST = [0.05, 2.94, 4.94, 8.44, 10.8, 14.32, 15.36, 21.14, 22.17, 26.01, 29.71];
const CD = 2.8, ANS = [ST[1], ST[3], ST[5], ST[7], ST[9]], CDS = [0, ST[3] - CD, ST[5] - CD, ST[7] - CD, ST[9] - CD];
const FL = {}; await Promise.all(Q.map((q) => new Promise((ok) => { const im = new Image(); im.onload = () => { FL[q.c] = im; ok(); }; im.src = `/flags/${q.c}.png`; })));
const X = overlay('✓ Mongolie ≈ 2 hab./km² (Guinness World Records ; Universalis) · Frontières : Natural Earth · Drapeaux : flag-icons · Image : NASA Earth Observatory');
document.getElementById('src').style.top = '790px';

// ── caméra : vue continentale (le pays reste repérable), lente poussée pendant le compte à rebours, grand vol entre les pays ──
const unwrap = (() => { let prev = null; return (lon) => { if (prev !== null) { while (lon - prev > 180) lon -= 360; while (lon - prev < -180) lon += 360; } prev = lon; return lon; }; })();
const L = Q.map((q) => unwrap(q.at[0]));
const F = Q.map((q, i) => face(L[i], q.at[1]));
const K = [];
// chaque question : arrivée large et en biais, plongée pendant le compte à rebours, la caméra continue de tourner autour du pays après la réponse
const T0 = [0, 6.0, 11.9, 18.8, 23.6], TEND = [3.6, 9.5, 15.6, 21.9, 28.6], DA = [1.62, 2.4, 1.85, 2.0, 2.3]; // distance à la réponse selon la taille du pays
// vols de plus de 150° (Vietnam → Pérou, Pérou → Mongolie) : la caméra monte d'abord à mi-chemin (pas de « sauts »)
Q.forEach((q, i) => { const f = F[i], t0 = T0[i], sg = i % 2 ? -1 : 1;
  if (i === 0) { K.push({ t: t0, s: f.s - 0.45, ti: f.ti - 0.1, d: 4.6, p: 0.02, y: -1.2 }); K.push({ t: 1.4, s: f.s - 0.12, ti: f.ti - 0.03, d: 2.3, p: 0.18, y: -0.45 }); }
  else K.push({ t: t0, s: f.s - 0.14 * sg, ti: f.ti - 0.04, d: DA[i] + 0.8, p: 0.1, y: -0.8 * sg });
  K.push({ t: ANS[i], s: f.s - 0.01 * sg, ti: f.ti, d: DA[i], p: 0.3, y: 0.0 });
  K.push({ t: TEND[i], s: f.s + 0.1 * sg, ti: f.ti + 0.03, d: i === 2 || i === 3 ? 2.6 : DA[i] + 0.3, p: 0.4, y: 0.75 * sg });
  if (i === 2) K.push({ t: 17.2, ...face((L[2] + L[3]) / 2, 5), d: 3.8, p: 0.0, y: 0.0 });
  if (i === 3) K.push({ t: 22.75, ...face((L[3] + L[4]) / 2, 25), d: 3.8, p: 0.0, y: 0.0 }); });
const SP = face(unwrap(12.5), 42.0);
K.push({ t: 31.0, s: F[4].s + 0.05, ti: F[4].ti, d: 2.7, p: 0.15, y: 0.1 });
K.push({ t: 35.8, s: SP.s, ti: SP.ti, d: 2.35, p: 0.25, y: 0.2 });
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
  Q.forEach((q, i) => { const a = win(t, CDS[i] - (i === 0 ? 1 : 0.6), ANS[i] + 2.2, 0.4, 0.6); if (a <= 0) return;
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
  // Mongolie : ≈ 2 habitants par km², affiché en grand
  { const a = win(t, 27.3, 30.4, 0.35, 0.4); if (a > 0) { X.save(); X.globalAlpha = a; const y = 640 + (1 - easeOut(clamp((t - 27.3) / 0.5))) * 40; X.fillStyle = 'rgba(12,14,20,.82)'; X.beginPath(); X.roundRect(innerWidth - 230, y - 10, 190, 92, 14); X.fill();
    X.font = '900 34px Archivo'; X.fillStyle = '#FF4F1F'; X.textAlign = 'center'; X.fillText('≈ 2', innerWidth - 135, y + 34); X.font = '700 13px Grotesk'; X.fillStyle = '#F3EEE3'; X.fillText('habitants par km²', innerWidth - 135, y + 62); X.restore(); } }
  slots(t);
  // fin : cap sur l'Italie
  if (t > 31.7) { const a = clamp((t - 31.7) / 0.5); pill(X, innerWidth / 2, 690, 'Cet après-midi · 16 h 30', 'rgba(21,21,21,.9)', '#F3EEE3', 15, 1, a); }
}
const cap = captions([
  { t: 0, html: 'Ce pays, tu le trouves en <em>3 secondes</em> ?', instant: true },
  { t: ST[1], html: 'L\u2019<em>Espagne</em> ! Facile.', step: 0.2 },
  { t: ST[2], html: 'Numéro deux…', step: 0.25 },
  { t: ST[3], html: 'L\u2019<em>Inde</em>. Et après, ça se corse.', step: 0.24 },
  { t: ST[4], html: 'Numéro trois…', step: 0.25 },
  { t: ST[5], html: 'Le <em>Vietnam</em>.', step: 0.2 },
  { t: ST[6], html: 'Numéro quatre… attends, celui-là est plus dur…', step: 0.25 },
  { t: ST[7], html: 'Le <em>Pérou</em>.', step: 0.2 },
  { t: ST[8], html: 'Et le boss final…', step: 0.3 },
  { t: ST[9], html: 'La <em>Mongolie</em> : le pays le moins densément peuplé du monde.', step: 0.23 },
  { t: ST[10], html: 'Alors, combien sur <em>cinq</em> ?', step: 0.3 },
  { t: 31.7, html: 'Cet après-midi : quel pays est l\u2019<em>Italie</em> à l\u2019envers ?', step: 0.27 },
]);
window.seek = function (t) { applyCam(cam(t)); G.clouds.rotation.y = t * 0.012; if (G.antLine) G.antLine.material.opacity = 0; cap(t); document.getElementById('src').style.opacity = clamp((t - 27.4) / 0.4); drawFx(t); composer.render(); };
window.videoReady = true;
