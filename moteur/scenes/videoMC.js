// Vidéo « Mercator : 14 Groenland dans l'Afrique » sur le globe satellite. window.seek(t), 1080×1920 (viewport 540×960, dsf 2).
import * as THREE from 'three';
const G = window.globe;
const { scene, spin, tilt, camera, composer, earthMat, byId, buildHighlight, TEX_W, TEX_H, toVec } = G;
G.setAutoSpin(0); window.T_OFF = 0;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const lerp = (a, b, k) => a + (b - a) * k;
const D = Math.PI / 180;
const face = (lon, lat) => ({ s: -Math.PI / 2 - lon * D, ti: lat * D * 0.9 });
const AF = face(18, 4), MID = face(-12, 38), NOR = face(-30, 58), GRL = face(-40, 68), ALG = face(3, 28), COD = face(23, -3), US = face(-95, 38);
const K = [
  { t: 0.0, ...AF, d: 2.55, p: 0, y: 0 }, { t: 3.3, s: AF.s + 0.03, ti: AF.ti, d: 2.75, p: 0.1, y: 0.05 },
  { t: 6.6, ...MID, d: 3.0, p: 0.2, y: 0.1 }, { t: 9.8, ...NOR, d: 2.6, p: 0.42, y: 0.2 }, { t: 13.2, ...GRL, d: 2.2, p: 0.55, y: 0.3 },
  { t: 15.6, ...ALG, d: 2.35, p: 0.35, y: 0.1 }, { t: 16.6, s: ALG.s + 0.02, ti: ALG.ti, d: 2.25, p: 0.3, y: 0.05 },
  { t: 18.6, ...COD, d: 2.3, p: 0.3, y: -0.05 }, { t: 19.4, s: COD.s + 0.02, ti: COD.ti, d: 2.32, p: 0.25, y: -0.05 },
  { t: 22.4, ...AF, d: 2.62, p: 0.15, y: 0 }, { t: 23.3, s: AF.s + 0.02, ti: AF.ti, d: 2.66, p: 0.1, y: 0 },
  { t: 26.0, ...US, d: 2.4, p: 0.35, y: 0.15 }, { t: 29.4, s: US.s + 0.04, ti: US.ti, d: 2.3, p: 0.4, y: 0.2 },
];
// interpolation monotone (PCHIP) : mouvement continu, sans dépassement ni à-coup
const CH = ['s', 'ti', 'd', 'p', 'y'];
const TAN = {};
for (const ch of CH) { const n = K.length, h = [], dl = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h[i] = K[i + 1].t - K[i].t; dl[i] = (K[i + 1][ch] - K[i][ch]) / h[i]; }
  for (let i = 1; i < n - 1; i++) { if (dl[i - 1] * dl[i] <= 0) m[i] = 0; else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / dl[i - 1] + w2 / dl[i]); } }
  m[0] = 0; m[n - 1] = 0; TAN[ch] = m; }
function cam(t) { t = clamp(t, K[0].t, K[K.length - 1].t); let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], h = b.t - a.t, u = (t - a.t) / h;
  const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u;
  const o = {}; for (const ch of CH) o[ch] = h00 * a[ch] + h10 * h * TAN[ch][i] + h01 * b[ch] + h11 * h * TAN[ch][i + 1];
  o.p = clamp(o.p, 0, 1.15); return o; }
const camSun = new THREE.Vector3();
function updateSun() { camSun.copy(camera.position).normalize().add(new THREE.Vector3(-0.35, 0.3, 0)).normalize(); earthMat.uniforms.sunDir.value.copy(camSun); }
const HI = new THREE.CanvasTexture(buildHighlight(['304'], '304', TEX_W, TEX_H));

// ── calque texte ──
const css = `
@font-face{font-family:Archivo;font-weight:900;src:url(/fonts/archivo-latin-900-normal.woff2)}
@font-face{font-family:Grotesk;font-weight:700;src:url(/fonts/space-grotesk-latin-700-normal.woff2)}
@font-face{font-family:Inter;font-weight:600;src:url(/fonts/inter-latin-600-normal.woff2)}
#ov{position:fixed;inset:0;pointer-events:none;z-index:9}
#ov::before{content:'';position:absolute;left:0;right:0;top:0;height:330px;background:linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.45) 60%,rgba(0,0,0,0))}
#ov .brand{position:absolute;left:60px;top:142px;font-family:Grotesk;font-weight:700;font-size:13px;color:#F3EEE3;letter-spacing:.02em;opacity:.9}
#ov .brand i{font-style:normal;letter-spacing:.12em}#ov .brand b{color:#FF4F1F}
#ov .chk{position:absolute;right:60px;top:142px;font-family:Grotesk;font-weight:700;font-size:11px;color:#F3EEE3;letter-spacing:.14em;opacity:.85}
#ov .cap{position:absolute;left:60px;right:60px;top:162px;font-family:Archivo;font-weight:900;font-size:34px;line-height:1.08;letter-spacing:-.02em;color:#fff;text-shadow:0 2px 0 #000,0 0 14px rgba(0,0,0,.85),0 0 3px #000}
#ov .cap em{font-style:normal;color:#FF4F1F}
#ov .cap span{opacity:0;display:inline-block;transform-origin:0% 80%;margin-right:.24em}
#ov .src{position:absolute;left:50px;right:50px;top:300px;background:rgba(0,0,0,.55);padding:6px 10px;border-radius:8px;font-family:Inter;font-weight:600;font-size:11px;color:#F3EEE3;opacity:0;text-shadow:0 0 6px #000}
#ov .fol{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;top:340px;background:rgba(0,0,0,.7);padding:7px 14px;border-radius:999px;font-family:Grotesk;font-weight:700;font-size:17px;color:#F3EEE3;opacity:0;text-shadow:0 0 8px #000}#ov .fol b{color:#FF4F1F}
.bars{position:absolute;left:50px;right:50px;top:560px;opacity:0;background:rgba(0,0,0,.66);border-radius:12px;padding:10px 14px}
.bars .bl{display:grid;grid-template-columns:96px 1fr 84px;align-items:center;gap:8px;margin:7px 0;font-family:Grotesk;font-weight:700;font-size:14px;color:#F3EEE3}
.bars i{display:block;height:18px;border-radius:3px;width:0}
.bars b{font-family:Archivo;font-weight:900;font-size:15px;text-align:right}
.bars .o{background:#FF4F1F;box-shadow:0 0 14px rgba(255,79,31,.9)}.bars .w{background:#F3EEE3}
#fx{position:fixed;inset:0;z-index:8;pointer-events:none}
`;
document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="ov">
<div class="brand">le saviez graph <i>●●●●<b>●</b></i></div><div class="chk">✓ FAIT VÉRIFIÉ</div>
<div class="cap" id="cap"></div>
<div class="src" id="src">✓ Sources : Statistics Greenland · Britannica · NPR · Insee</div>
<div class="fol" id="fol"><b>@lesaviezgraph</b> · un fait vérifié par jour</div>
<div class="bars" id="bA"><div class="bl"><span>Groenland</span><i class="o" id="a1"></i><b id="n1">0</b></div><div class="bl"><span>Algérie</span><i class="w" id="a2"></i><b id="n2">0</b></div><div class="bl" id="l3"><span>RD Congo</span><i class="w" id="a3"></i><b id="n3">0</b></div></div>
</div>`);
const fx = document.createElement('canvas'); fx.width = innerWidth * 2; fx.height = innerHeight * 2; fx.style.width = innerWidth + 'px'; fx.style.height = innerHeight + 'px'; fx.id = 'fx';
document.getElementById('ov').before(fx); const X = fx.getContext('2d'); X.scale(2, 2);

const wp = new THREE.Vector3(), cp3 = new THREE.Vector3();
function proj(v) { wp.copy(v); spin.localToWorld(wp); const n = wp.clone().normalize(); cp3.copy(camera.position).sub(wp); const vis = n.dot(cp3) > 0; wp.project(camera); return [(wp.x + 1) / 2 * innerWidth, (1 - wp.y) / 2 * innerHeight, vis]; }
const P = (lon, lat, r = 1.006) => proj(toVec(lat, lon, r));
function pill(x, y, txt, bg, fg, size, sc = 1, a = 1) { if (a <= 0 || sc <= 0) return; X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(sc, sc); X.font = `900 ${size}px Archivo`; X.textAlign = 'center'; X.textBaseline = 'middle'; const w = X.measureText(txt).width + size * 0.9, h = size * 1.5; X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 8; X.fillStyle = bg; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, h / 2.6); X.fill(); X.shadowBlur = 0; X.fillStyle = fg; X.fillText(txt, 0, 1); X.restore(); }
const pop = (u) => (u < 0 ? 0 : u < 0.35 ? 1 + 0.35 * Math.sin((u / 0.35) * Math.PI) : 1);

function frame(lon, lat) { const C = toVec(lat, lon, 1).normalize(); const E = new THREE.Vector3(0, 1, 0).cross(C).normalize(); const Nn = C.clone().cross(E).normalize(); return { C, E, Nn }; }
function onSphere(F, x, y, r = 1.007) { const rr = Math.hypot(x, y) || 1e-9; return F.C.clone().multiplyScalar(Math.cos(rr)).add(F.E.clone().multiplyScalar(x / rr * Math.sin(rr))).add(F.Nn.clone().multiplyScalar(y / rr * Math.sin(rr))).normalize().multiplyScalar(r); }
function local(F, lon, lat) { const v = toVec(lat, lon, 1).normalize(); const c = clamp(v.dot(F.C), -1, 1); const ang = Math.acos(c); const e = v.dot(F.E), n = v.dot(F.Nn); const h = Math.hypot(e, n) || 1e-9; return [e / h * ang, n / h * ang]; }
const mainRing = (c) => c.rings.reduce((a, r) => { const ar = Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + (p[0] * q[1] - q[0] * p[1]); }, 0)); return ar > a.ar ? { r, ar } : a; }, { r: null, ar: -1 }).r;

// formes « vraie taille » : Groenland et France métropolitaine, en coordonnées locales autour de leur centre
const gre = byId.get('304'), fra = byId.get('250');
const gLocal = mainRing(gre).map(([lo, la]) => local(frame(...gre.centroid), lo, la));
const fLocal = mainRing(fra).map(([lo, la]) => local(frame(...fra.centroid), lo, la));
function shape(pts, [lo, la], sc, a, fill, stroke, glow = 6, r = 1.007) { if (a <= 0 || sc <= 0) return; const F = frame(lo, la); X.save(); X.globalAlpha = a; X.fillStyle = fill; X.strokeStyle = stroke; X.lineWidth = 1.3; X.shadowColor = '#FF8A3D'; X.shadowBlur = glow; X.beginPath(); let pen = false;
  for (const [x, y] of pts) { const [px, py, v] = proj(onSphere(F, x * sc, y * sc, r)); if (!v) { pen = false; continue; } if (pen) X.lineTo(px, py); else { X.moveTo(px, py); pen = true; } } X.closePath(); X.fill(); X.stroke(); X.restore(); }
function fillC(id, col, a, stroke = 'rgba(255,255,255,.9)', w = 1.2, glow = 0) { const c = byId.get(id); if (!c || a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = col; X.strokeStyle = stroke; X.lineWidth = w; X.shadowColor = stroke; X.shadowBlur = glow;
  for (const ring of c.rings) { if (ring.length < 3) continue; X.beginPath(); let pen = false, any = false; for (const [lo, la] of ring) { const [x, y, v] = P(lo, la); if (!v) { pen = false; continue; } any = true; if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } if (any) { X.closePath(); X.fill(); X.stroke(); } } X.restore(); }

// Afrique : liste des pays (codes ISO numériques)
const AFR = ['012','024','204','072','854','108','120','132','140','148','174','178','180','384','262','818','226','232','748','231','266','270','288','324','624','404','426','430','434','450','454','466','478','480','504','508','516','562','566','646','686','690','694','706','710','728','729','834','768','788','800','894','716','732'];
const afrRings = AFR.flatMap((id) => { const c = byId.get(id); return c ? c.rings.filter((r) => r.length > 4) : []; });
function inRing(r, lo, la) { let ins = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) ins = !ins; } return ins; }
const inAfrica = (lo, la) => afrRings.some((r) => inRing(r, lo, la));
// N centres dans l'Afrique (grille hexagonale, écart réduit jusqu'à en avoir N), triés d'ouest en est puis du nord au sud
function pack(N, c0) { let cand = [];
  for (let st = 16; st >= 2; st -= 0.1) { cand = [];
    for (let la = -34; la <= 37; la += st * 0.866) { const row = Math.round((la + 34) / (st * 0.866)); for (let lo = -17 + (row % 2) * st / 2; lo <= 51; lo += st / Math.cos(la * D)) if (inAfrica(lo, la)) cand.push([lo, la]); }
    if (cand.length >= N) break; }
  cand.sort((a, b) => Math.hypot(a[0] - c0[0], a[1] - c0[1]) - Math.hypot(b[0] - c0[0], b[1] - c0[1]));
  const out = cand.slice(0, N); out.sort((a, b) => (b[1] - a[1]) || (a[0] - b[0])); return out; }
const AFC = [18, 4];
const G14 = pack(14, AFC), F55 = pack(55, AFC);
// Groenland « carte de Mercator » : même surface apparente que l'Afrique
const GHOST = Math.sqrt(30.37 / 2.166);

// mini-carte de Mercator (2D)
const merc = (lo, la) => [lo * D, Math.log(Math.tan(Math.PI / 4 + clamp(la, -84, 84) * D / 2))];
const MP = { x0: 150, y0: 382, w: 240, h: 250, lo0: -100, lo1: 70, la0: -36, la1: 81 };
{ const [, ya] = merc(0, MP.la1), [, yb] = merc(0, MP.la0), sx = MP.w / ((MP.lo1 - MP.lo0) * D), sy = MP.h / (ya - yb); MP.s = Math.min(sx, sy); MP.ytop = ya; MP.xoff = MP.x0 + (MP.w - (MP.lo1 - MP.lo0) * D * MP.s) / 2; }
const mxy = (lo, la) => { const [x, y] = merc(lo, la); return [MP.xoff + (x - MP.lo0 * D) * MP.s, MP.y0 + (MP.ytop - y) * MP.s]; };
const WORLD = G.COUNTRIES.flatMap((c) => c.rings.filter((r) => r.length > 8 && r.some(([lo]) => lo > MP.lo0 && lo < MP.lo1)));
function mPoly(rings, fill, stroke, a, w = 1) { X.save(); X.globalAlpha = a; X.fillStyle = fill; X.strokeStyle = stroke; X.lineWidth = w; for (const r of rings) { X.beginPath(); r.forEach(([lo, la], i) => { const [x, y] = mxy(clamp(lo, MP.lo0 - 5, MP.lo1 + 5), la); i ? X.lineTo(x, y) : X.moveTo(x, y); }); X.closePath(); if (fill) X.fill(); if (stroke) X.stroke(); } X.restore(); }
function mercPanel(t, a) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(10,14,22,.82)'; X.strokeStyle = 'rgba(243,238,227,.5)'; X.lineWidth = 1; X.beginPath(); X.roundRect(MP.x0 - 14, MP.y0 - 34, MP.w + 28, MP.h + 48, 14); X.fill(); X.stroke();
  X.font = '700 13px Grotesk'; X.fillStyle = '#F3EEE3'; X.textAlign = 'center'; X.fillText('LA CARTE DE MERCATOR', MP.x0 + MP.w / 2, MP.y0 - 14); X.restore();
  X.save(); X.beginPath(); X.rect(MP.x0 - 6, MP.y0 - 2, MP.w + 12, MP.h + 6); X.clip();
  mPoly(WORLD, 'rgba(243,238,227,.10)', 'rgba(243,238,227,.25)', a, 0.6);
  mPoly(afrRings, 'rgba(243,238,227,.85)', '#F3EEE3', a, 0.8);
  mPoly(gre.rings.filter((r) => r.length > 8), '#FF4F1F', '#fff', a, 1);
  // cercles de même taille réelle : ils gonflent vers le pôle (sur « gonfle »)
  [[10, 0], [10, 30], [10, 50], [-25, 66], [10, 72]].forEach(([lo, la], k) => { const u = clamp((t - 11.05 - k * 0.32) / 0.4); if (u <= 0) return; const [x, y] = mxy(lo, la); const r = 6 * D * MP.s / Math.cos(la * D) * ease(u); X.save(); X.globalAlpha = a * 0.95; X.strokeStyle = '#7FE3FF'; X.fillStyle = 'rgba(127,227,255,.28)'; X.lineWidth = 2; X.shadowColor = '#7FE3FF'; X.shadowBlur = 10; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.stroke(); X.restore(); });
  X.restore();
  const [gx, gy] = mxy(-42, 72), [ax, ay] = mxy(20, 5);
  pill(gx, gy, 'Groenland', 'rgba(21,21,21,.9)', '#F3EEE3', 12, 1, a); pill(ax, ay, 'Afrique', 'rgba(21,21,21,.9)', '#F3EEE3', 12, 1, a);
}
function ringAt([lo, la], u, col, maxR = 60, w = 3) { if (u < 0 || u > 1) return; const [x, y, v] = P(lo, la, 1.008); if (!v) return; X.save(); X.globalAlpha = 1 - u; X.strokeStyle = col; X.lineWidth = w; X.shadowColor = col; X.shadowBlur = 12; X.beginPath(); X.arc(x, y, 6 + maxR * ease(u), 0, 7); X.stroke(); X.restore(); }
// trajet du Groenland : Groenland → Algérie → RD Congo
const P_GR = gre.centroid, P_DZ = byId.get('012').centroid, P_CD = byId.get('180').centroid;
function gPos(t) { if (t < 13.6) return P_GR; if (t < 15.7) { const k = ease((t - 13.6) / 2.1); return [lerp(P_GR[0], P_DZ[0], k), lerp(P_GR[1], P_DZ[1], k)]; } if (t < 17.4) return P_DZ; if (t < 18.7) { const k = ease((t - 17.4) / 1.3); return [lerp(P_DZ[0], P_CD[0], k), lerp(P_DZ[1], P_CD[1], k)]; } return P_CD; }
const US4 = [[-99, 44], [-92, 42], [-97, 36], [-90, 34]];

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  // 1. le Groenland « de la carte » couvre l'Afrique, puis fond à sa vraie taille ; 14 copies remplissent l'Afrique
  const aA = clamp((6.9 - t) / 0.5);
  if (aA > 0) {
    const sh = 1 + (GHOST - 1) * (1 - ease((t - 0.9) / 0.75));
    G14.forEach((c, k) => { const tk = 1.45 + k * 0.115; const u = (t - tk) / 0.25; if (k === 0) return; if (u <= 0) return; shape(gLocal, c, u < 1 ? 1.3 - 0.3 * ease(u) : 1, aA * clamp(u * 1.5), 'rgba(255,79,31,.82)', '#fff', 6); ringAt(c, (u - 1) / 1.4, '#FFD2B8', 40, 2.5); });
    shape(gLocal, G14[0], sh, aA * (t < 1.65 ? 0.9 : 0.82), 'rgba(255,79,31,.82)', '#fff', 10);
    const n = t < 1.45 ? 1 : Math.min(14, 1 + Math.floor((t - 1.45) / 0.115) + 1);
    if (t < 0.95) pill(innerWidth / 2, 470, 'Groenland sur la carte', '#FF4F1F', '#fff', 18, 1, 1);
    else pill(innerWidth / 2, 640, '×' + n, '#FF4F1F', '#fff', 34, n === 14 ? pop(t - 2.95) : 1 + 0.08 * Math.max(0, 1 - ((t - 1.45) % 0.115) / 0.08), aA);
  }
  // 2-3. mini-carte de Mercator : même taille apparente, 1569, ça gonfle vers les pôles
  const aM = Math.min(clamp((t - 3.35) / 0.35), clamp((13.4 - t) / 0.35)); mercPanel(t, aM);
  if (t > 7.55 && t < 13.4) pill(innerWidth / 2, 670, '1569', '#FF4F1F', '#fff', 24, pop(t - 7.6), aM);
  if (t > 10.0 && t < 13.4) pill(innerWidth / 2, 712, 'pour les marins', 'rgba(21,21,21,.9)', '#F3EEE3', 15, pop(t - 10.05), aM);
  // le vrai Groenland s'allume pendant « près des pôles »
  if (t > 11.0 && t < 13.8) fillC('304', 'rgba(255,79,31,.55)', Math.min(clamp((t - 11.0) / 0.4), clamp((13.8 - t) / 0.3)) * (0.7 + 0.3 * Math.sin(t * 5)), '#FF8A3D', 2, 14);
  // 4-5. le Groenland part en voyage : Algérie puis RD Congo
  if (t > 13.4 && t < 19.6) { const a = Math.min(clamp((t - 13.4) / 0.3), clamp((19.6 - t) / 0.4));
    fillC('012', 'rgba(243,238,227,.55)', a * clamp((t - 14.6) / 0.6) * clamp((18.0 - t) / 0.5), '#fff', 2, 10);
    fillC('180', 'rgba(243,238,227,.55)', a * clamp((t - 17.6) / 0.6), '#fff', 2, 10);
    const g = gPos(t); shape(gLocal, g, 1, a * 0.9, 'rgba(255,79,31,.85)', '#fff', 14, 1.01);
    const [x, y, v] = P(...g, 1.01); if (v && (t < 13.9 || (t > 15.6 && t < 17.3) || t > 18.6)) ringAt(g, ((t * 1.1) % 1), '#FF4F1F', 50, 2.5);
    if (t > 15.95 && t < 17.4) pill(innerWidth / 2, 520, 'plus petit que l\u2019Algérie', '#FF4F1F', '#fff', 18, pop(t - 16.0), a);
    if (t > 18.55) pill(innerWidth / 2, 520, 'plus petit que la RD Congo', '#FF4F1F', '#fff', 18, pop(t - 18.6), a); }
  // 6. 55 France dans l'Afrique
  if (t > 19.4 && t < 23.4) { const a = Math.min(clamp((t - 19.4) / 0.3), clamp((23.4 - t) / 0.35));
    F55.forEach((c, k) => { const tk = 19.75 + k * (2.2 / 55); const u = (t - tk) / 0.22; if (u <= 0) return; shape(fLocal, c, (u < 1 ? 1.35 - 0.4 * ease(u) : 0.95), a * clamp(u * 1.5), 'rgba(255,79,31,.85)', '#fff', 4); });
    const n = Math.max(0, Math.min(55, Math.floor((t - 19.75) / (2.2 / 55)) + 1));
    if (t > 19.75) pill(innerWidth / 2, 640, (n === 55 ? '≈ 55 France' : n + ' France'), '#FF4F1F', '#fff', 30, n === 55 ? pop(t - 21.95) : 1, a); }
  // 7. demain : presque 4 France en Amérique du Nord
  if (t > 23.4) { const a = clamp((t - 23.4) / 0.5);
    US4.forEach((c, k) => { const u = (t - (25.6 + k * 0.32)) / 0.25; if (u > 0) shape(fLocal, c, u < 1 ? 1.3 - 0.3 * ease(u) : 1, a * clamp(u * 1.5) * 0.85, 'rgba(255,79,31,.7)', '#fff', 6); });
    const [x, y, v] = P(-95, 40, 1.01); if (v && t > 24.4) pill(x, y - 70, 'Napoléon ?', 'rgba(21,21,21,.9)', '#F3EEE3', 18, pop(t - 24.45), a); }
}
const CAPS = [
  { t: 0, html: "Ta carte te ment : <em>14 Groenland</em> dans l'Afrique." },
  { t: 3.39, html: "Sur beaucoup de cartes, ils ont l'air <em>aussi grands</em>.", step: 0.28 },
  { t: 6.88, html: "Cette carte date de <em>1569</em>, pour les marins :", step: 0.3 },
  { t: 11.0, html: "elle <em>gonfle</em> tout près des pôles.", step: 0.32 },
  { t: 13.49, html: "En vrai, le Groenland est plus petit que <em>l'Algérie</em>…", step: 0.27 },
  { t: 16.84, html: "… et même que la <em>RD Congo</em>.", step: 0.3 },
  { t: 19.41, html: "Et l'Afrique ? Environ <em>55 France</em>.", step: 0.33 },
  { t: 23.12, html: "Demain : comment <em>Napoléon</em> a vendu presque <em>4 France</em>.", step: 0.36 },
];
const capEl = document.getElementById('cap'), srcEl = document.getElementById('src');
let curCap = -1;
function words(html) { const tmp = document.createElement('div'); tmp.innerHTML = html; const out = []; const walk = (n, em) => { for (const c of n.childNodes) { if (c.nodeType === 3) c.textContent.split(/(\s+)/).forEach((w) => { if (w.trim()) out.push({ w, em }); else if (w) out.push({ sp: true }); }); else walk(c, em || c.nodeName === 'EM'); } }; walk(tmp, false); return out; }
function drawCaption(t) {
  let i = -1; CAPS.forEach((c, k) => { if (t >= c.t) i = k; });
  const c = CAPS[i]; const next = CAPS[i + 1]; const instant = i === 0;
  if (i !== curCap) { curCap = i; const ws = words(c.html); let k = 0; capEl.innerHTML = ws.map((x) => x.sp ? '' : `<span data-k="${k++}">${x.em ? `<em>${x.w}</em>` : x.w}</span>`).join(''); }
  const stepW = c.step || 0.2;
  capEl.querySelectorAll('span').forEach((s) => { const k = +s.dataset.k; const u = t - c.t - k * stepW; s.style.opacity = instant ? 1 : clamp(u / 0.1); const isEm = !!s.querySelector('em'); const bump = instant ? (isEm ? 1 + 0.12 * Math.sin(t * 6) * Math.exp(-t * 0.6) : 1) : (u > 0 && u < 0.3 ? 1 + (isEm ? 0.25 : 0.1) * Math.sin(u / 0.3 * Math.PI) : 1); s.style.transform = `scale(${bump.toFixed(3)})`; });
  capEl.style.opacity = next ? clamp((next.t - t) / 0.18) : 1;
}
const $ = (id) => document.getElementById(id);
const fr = (v) => v.toFixed(2).replace('.', ',') + ' M km²';
function bars(t) {
  const a = Math.min(clamp((t - 13.6) / 0.35), clamp((19.5 - t) / 0.35)); $('bA').style.opacity = a;
  // les barres montent pendant la phrase ; l'Algérie dépasse sur « l'Algérie », la RD Congo sur « Congo »
  const g1 = ease(clamp((t - 13.7) / 1.6)), g2 = ease(clamp((t - 13.9) / 2.1)), g3 = ease(clamp((t - 16.9) / 1.7));
  const M = 2.382; const vG = 2.166 * g1, vA = 2.382 * g2, vC = 2.345 * g3;
  $('a1').style.width = (100 * vG / M) + '%'; $('a2').style.width = (100 * vA / M) + '%'; $('a3').style.width = (100 * vC / M) + '%';
  $('n1').textContent = fr(vG); $('n2').textContent = fr(vA); $('n3').textContent = fr(vC); $('l3').style.opacity = clamp((t - 16.85) / 0.3);
}
window.seek = function (t) { t += window.T_OFF || 0;
  const c = cam(t);
  spin.rotation.y = c.s; tilt.rotation.x = c.ti; { const dist = c.d - 1, sp = Math.sin(c.p); const T = new THREE.Vector3(0, 0, 1); const F = new THREE.Vector3(-Math.sin(c.y), Math.cos(c.y), 0);
    camera.position.set(Math.sin(c.y) * sp * dist, 0.12 * (1 - sp) - Math.cos(c.y) * sp * dist, 1 + Math.cos(c.p) * dist); camera.up.copy(F); camera.lookAt(T.x + F.x * 0.15 * sp, T.y + F.y * 0.15 * sp, T.z * clamp(sp / 0.35)); }
  G.clouds.rotation.y = t * 0.012;
  earthMat.uniforms.hiTex.value = HI;
  if (G.antLine) G.antLine.material.opacity = 0;
  updateSun(); drawCaption(t); bars(t);
  srcEl.style.opacity = clamp((t - 27.3) / 0.4);
  $('fol').style.opacity = clamp((t - 27.8) / 0.4);
  drawFx(t); composer.render();
};
{ const h = document.getElementById('hud'); if (h) h.style.display = 'none'; }
window.cam = cam;
window.videoReady = true;
