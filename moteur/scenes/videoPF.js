// Vidéo « Polynésie française : combien de France ? » sur le globe satellite. window.seek(t), 1080×1920 (viewport 540×960, dsf 2).
import * as THREE from 'three';
const G = window.globe;
const { scene, spin, tilt, camera, composer, earthMat, byId, buildHighlight, TEX_W, TEX_H, toVec } = G;
G.setAutoSpin(0); window.T_OFF = 0;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const lerp = (a, b, k) => a + (b - a) * k;
const D = Math.PI / 180;
const face = (lon, lat) => ({ s: -Math.PI / 2 - lon * D, ti: lat * D * 0.9 });
const PF = face(-145, -17), PFZ = face(-146, -16.5), ISL = face(-147.5, -17.3), GR = face(-25, 28);
const K = [
  { t: 0.0, ...PF, d: 2.05 }, { t: 10.3, s: PF.s + 0.03, ti: PF.ti, d: 2.1 },
  { t: 11.0, ...PFZ, d: 2.3 }, { t: 14.6, ...PFZ, d: 2.32 },
  { t: 15.6, ...ISL, d: 1.6 }, { t: 21.0, ...ISL, d: 1.62 },
  { t: 21.8, ...PF, d: 2.15 }, { t: 27.6, s: PF.s + 0.03, ti: PF.ti, d: 2.15 },
  { t: 29.0, ...GR, d: 2.75 }, { t: 32.2, s: GR.s + 0.04, ti: GR.ti, d: 2.75 },
];
function cam(t) { let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], k = ease((t - a.t) / (b.t - a.t)); return { s: lerp(a.s, b.s, k), ti: lerp(a.ti, b.ti, k), d: lerp(a.d, b.d, k) }; }
const camSun = new THREE.Vector3();
function updateSun() { camSun.copy(camera.position).normalize().add(new THREE.Vector3(-0.35, 0.3, 0)).normalize(); earthMat.uniforms.sunDir.value.copy(camSun); }
const HI = new THREE.CanvasTexture(buildHighlight(['250'], '250', TEX_W, TEX_H));

// îles de Polynésie française (coordonnées approchées, pour les points et la zone de 370 km = 200 milles)
const ISLES = [[-149.43,-17.65],[-149.83,-17.53],[-151.74,-16.50],[-151.43,-16.83],[-151.0,-16.74],[-152.25,-16.44],[-151.81,-16.26],[-154.68,-16.53],[-154.52,-15.81],[-153.97,-16.78],
[-147.65,-15.12],[-148.17,-15.0],[-145.96,-14.40],[-145.6,-16.3],[-145.5,-17.35],[-143.65,-16.6],[-140.9,-18.1],[-138.8,-14.83],[-141.25,-14.17],[-138.4,-17.33],[-136.4,-18.5],[-137.0,-18.3],[-138.55,-20.78],[-138.9,-21.83],[-138.75,-22.23],[-148.7,-14.88],[-145.2,-14.6],[-142.6,-17.55],[-138.78,-19.28],[-138.85,-18.78],[-135.6,-21.5],[-136.5,-21.3],
[-134.97,-23.12],[-134.48,-23.34],
[-140.14,-8.87],[-140.08,-9.40],[-139.55,-8.90],[-139.03,-9.77],[-139.10,-9.95],[-138.64,-10.47],[-140.68,-8.0],[-140.57,-7.93],
[-151.35,-22.45],[-149.47,-23.36],[-147.66,-23.87],[-152.81,-22.65],[-144.33,-27.6],[-143.5,-27.9],[-154.7,-21.8]];
const TAHITI = [-149.43, -17.65], MARQ = [-140.1, -8.9];
const R = 6371;
function dest([lon, lat], brg, km) { const d = km / R, p1 = lat * D, l1 = lon * D, th = brg * D; const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(th)); const l2 = l1 + Math.atan2(Math.sin(th) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2)); return [l2 / D, p2 / D]; }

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
#ov .cap span{opacity:0}
#ov .src{position:absolute;left:50px;right:50px;top:300px;background:rgba(0,0,0,.55);padding:6px 10px;border-radius:8px;font-family:Inter;font-weight:600;font-size:11px;color:#F3EEE3;opacity:0;text-shadow:0 0 6px #000}
#ov .fol{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;top:340px;background:rgba(0,0,0,.7);padding:7px 14px;border-radius:999px;font-family:Grotesk;font-weight:700;font-size:17px;color:#F3EEE3;opacity:0;text-shadow:0 0 8px #000}#ov .fol b{color:#FF4F1F}
.bars{position:absolute;left:50px;right:50px;top:690px;opacity:0;background:rgba(0,0,0,.66);border-radius:12px;padding:12px 14px}
.bars .bl{display:grid;grid-template-columns:118px 1fr 74px;align-items:center;gap:8px;margin:7px 0;font-family:Grotesk;font-weight:700;font-size:14px;color:#F3EEE3}
.bars i{display:block;height:18px;border-radius:3px;width:0}
.bars b{font-family:Archivo;font-weight:900;font-size:15px;text-align:right}
.bars .o{background:#FF4F1F}.bars .w{background:#F3EEE3}
#fx{position:fixed;inset:0;z-index:8;pointer-events:none}
`;
document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="ov">
<div class="brand">le saviez graph <i>●●●●<b>●</b></i></div><div class="chk">✓ FAIT VÉRIFIÉ</div>
<div class="cap" id="cap"></div>
<div class="src" id="src">✓ Sources : IEOM 2023 · Eurostat · Universalis · SHOM</div>
<div class="fol" id="fol"><b>@lesaviezgraph</b> · un fait vérifié par jour</div>
<div class="bars" id="bA"><div class="bl"><span>Mer polynésienne</span><i class="o" id="a1"></i><b>4,5 M km²</b></div><div class="bl"><span>Union européenne</span><i class="w" id="a2"></i><b>4,1 M km²</b></div></div>
<div class="bars" id="bB"><div class="bl"><span>Mer de la France</span><i class="w" id="b1"></i><b>10,2 M km²</b></div><div class="bl"><span>dont Polynésie</span><i class="o" id="b2"></i><b>51 %</b></div></div>
</div>`);
const fx = document.createElement('canvas'); fx.width = innerWidth * 2; fx.height = innerHeight * 2; fx.style.width = innerWidth + 'px'; fx.style.height = innerHeight + 'px'; fx.id = 'fx';
document.getElementById('ov').before(fx); const X = fx.getContext('2d'); X.scale(2, 2);

const wp = new THREE.Vector3(), cp3 = new THREE.Vector3();
function proj(v) { wp.copy(v); spin.localToWorld(wp); const n = wp.clone().normalize(); cp3.copy(camera.position).sub(wp); const vis = n.dot(cp3) > 0; wp.project(camera); return [(wp.x + 1) / 2 * innerWidth, (1 - wp.y) / 2 * innerHeight, vis]; }
const P = (lon, lat, r = 1.006) => proj(toVec(lat, lon, r));
function pill(x, y, txt, bg, fg, size, sc = 1, a = 1) { X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(sc, sc); X.font = `900 ${size}px Archivo`; X.textAlign = 'center'; X.textBaseline = 'middle'; const w = X.measureText(txt).width + size * 0.9, h = size * 1.5; X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 8; X.fillStyle = bg; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, h / 2.6); X.fill(); X.shadowBlur = 0; X.fillStyle = fg; X.fillText(txt, 0, 1); X.restore(); }
const pop = (u) => (u < 0 ? 0 : u < 0.35 ? 1 + 0.35 * Math.sin((u / 0.35) * Math.PI) : 1);
function fillC(id, col, alpha) { const c = byId.get(id); if (!c || alpha <= 0) return; X.save(); X.globalAlpha = alpha; X.fillStyle = col; X.strokeStyle = 'rgba(255,255,255,.9)'; X.lineWidth = 1.2;
  for (const ring of c.rings) { if (ring.length < 3) continue; X.beginPath(); let pen = false, any = false; for (const [lo, la] of ring) { const [x, y, v] = P(lo, la); if (!v) continue; any = true; if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } if (any) { X.closePath(); X.fill(); X.stroke(); } } X.restore(); }

// plan tangent : (x, y) en radians autour de C → sphère
function frame(lon, lat) { const C = toVec(lat, lon, 1).normalize(); const E = new THREE.Vector3(0, 1, 0).cross(C).normalize(); const Nn = C.clone().cross(E).normalize(); return { C, E, Nn }; }
function onSphere(F, x, y, r = 1.007) { const rr = Math.hypot(x, y) || 1e-9; return F.C.clone().multiplyScalar(Math.cos(rr)).add(F.E.clone().multiplyScalar(x / rr * Math.sin(rr))).add(F.Nn.clone().multiplyScalar(y / rr * Math.sin(rr))).normalize().multiplyScalar(r); }
// coordonnées locales (radians, est/nord) d'un point (lon, lat) autour d'un centre, par projection azimutale équidistante
function local(F, lon, lat) { const v = toVec(lat, lon, 1).normalize(); const c = clamp(v.dot(F.C), -1, 1); const ang = Math.acos(c); const e = v.dot(F.E), n = v.dot(F.Nn); const h = Math.hypot(e, n) || 1e-9; return [e / h * ang, n / h * ang]; }

// France métropolitaine (plus grand polygone)
const fra = byId.get('250');
const fRing = fra.rings.reduce((a, r) => { const ar = Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + (p[0] * q[1] - q[0] * p[1]); }, 0)); return ar > a.ar ? { r, ar } : a; }, { r: null, ar: -1 }).r;
const FRF = frame(...fra.centroid);
const fLocal = fRing.map(([lo, la]) => local(FRF, lo, la));
// 8 France : centres dans la zone des 370 km, les plus proches du centre de la Polynésie
const ZKM = 370;
const inZone = (lon, lat) => ISLES.some(([a, b]) => { const p1 = lat * D, p2 = b * D, dl = (a - lon) * D; return R * Math.acos(clamp(Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl), -1, 1)) < ZKM - 120; });
const CENT = [];
{ const PC = [-145.2, -17.2]; const cand = []; const st = 6.6; // ≈ 730 km
  for (let la = -28; la <= -6; la += st * 0.866) for (let lo = -156 + (Math.round((la + 28) / (st * 0.866)) % 2) * st / 2; lo <= -133; lo += st / Math.cos(la * D) * 0.96) if (inZone(lo, la)) cand.push([lo, la]);
  cand.sort((a, b) => Math.hypot(a[0] - PC[0], a[1] - PC[1]) - Math.hypot(b[0] - PC[0], b[1] - PC[1]));
  CENT.push(...cand.slice(0, 8)); CENT.sort((a, b) => a[0] - b[0]); }
G.nCopies = CENT.length; G.step = 0;
function drawFrance([lo, la], sc, a) { const F = frame(lo, la); X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(255,79,31,.88)'; X.strokeStyle = '#fff'; X.lineWidth = 1.2; X.beginPath(); let pen = false;
  for (const [x, y] of fLocal) { const [px, py, v] = proj(onSphere(F, x * sc, y * sc)); if (!v) continue; if (pen) X.lineTo(px, py); else { X.moveTo(px, py); pen = true; } } X.closePath(); X.fill(); X.stroke(); X.restore(); }
// Europe déplacée : Paris posé sur Tahiti
const EU = ['250','724','620','380','276','826','372','056','528','756','040','616','203','208','578','752','246','442'];
const PARIS = [2.35, 48.86], STOCK = [18.07, 59.33];
const PAF = frame(...PARIS), TAF = frame(...TAHITI);
const euLocal = EU.flatMap((id) => { const c = byId.get(id); if (!c) return []; return c.rings.filter((r) => r.length > 6).map((r) => r.map(([lo, la]) => local(PAF, lo, la))); });
const stockL = local(PAF, ...STOCK);
function drawEurope(a) { X.save(); X.globalAlpha = a; X.strokeStyle = '#F3EEE3'; X.fillStyle = 'rgba(243,238,227,.16)'; X.lineWidth = 1.3; X.shadowColor = 'rgba(0,0,0,.7)'; X.shadowBlur = 4;
  for (const r of euLocal) { X.beginPath(); let pen = false; for (const [x, y] of r) { const [px, py, v] = proj(onSphere(TAF, x, y, 1.009)); if (!v) { pen = false; continue; } if (pen) X.lineTo(px, py); else { X.moveTo(px, py); pen = true; } } X.closePath(); X.fill(); X.stroke(); } X.restore(); }
function zone(a, col) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = col; X.beginPath();
  for (const c of ISLES) { const pts = []; for (let i = 0; i <= 36; i++) { const [lo, la] = dest(c, i * 10, ZKM); pts.push(P(lo, la, 1.004)); } pts.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y))); X.closePath(); }
  X.fill('nonzero'); X.restore(); }
function dot([lo, la], r, a, col = '#FF4F1F') { const [x, y, v] = P(lo, la, 1.008); if (!v) return; X.save(); X.globalAlpha = a; X.fillStyle = col; X.shadowColor = col; X.shadowBlur = 10; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.restore(); }

function drawFx(t) {
  X.clearRect(0, 0, innerWidth, innerHeight); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  // la mer de la Polynésie (zone de 370 km autour des îles), visible dès l'image 0
  const zA = t < 14.9 ? 1 : t < 21.3 ? clamp(1 - (t - 14.9) / 0.6) * 1 + clamp((t - 20.6) / 0.6) : clamp((27.9 - t) / 0.6);
  zone(0.42 * clamp(zA), 'rgba(80,190,255,1)');
  // 1. 8 France qui se posent dès l'image 0
  const fA = clamp((10.4 - t) / 0.4);
  if (fA > 0) CENT.forEach((c, k) => { const u = (t - 0.05 - k * 0.12) / 0.3; if (u <= 0) return; drawFrance(c, 0.6 + 0.4 * ease(u), fA * clamp(u)); });
  if (t < 10.4) { const [x, y] = [innerWidth / 2, 640]; pill(x, y, '8 France', '#FF4F1F', '#fff', 30, pop(t - 0.15), fA); }
  // 2. Tahiti sur Paris : l'Europe posée sur la Polynésie, Stockholm près des Marquises
  if (t > 10.5 && t < 15.0) { const a = Math.min(clamp((t - 10.5) / 0.4), clamp((15.0 - t) / 0.4)); drawEurope(a * 0.95);
    dot(TAHITI, 5, a, '#FF4F1F'); { const [x, y, v] = P(...TAHITI, 1.01); if (v) pill(x - 4, y + 24, 'Tahiti = Paris', '#FF4F1F', '#fff', 14, pop(t - 10.8), a); }
    if (t > 12.4) { const b = Math.min(a, clamp((t - 12.4) / 0.3)); dot(MARQ, 6, b, '#7FE3FF'); const [sx, sy, sv] = proj(onSphere(TAF, ...stockL, 1.01)); if (sv) { X.save(); X.globalAlpha = b; X.fillStyle = '#F3EEE3'; X.beginPath(); X.arc(sx, sy, 4, 0, 7); X.fill(); X.restore(); pill(sx + 6, sy - 22, 'Stockholm', 'rgba(21,21,21,.88)', '#F3EEE3', 13, pop(t - 12.5), b); }
      const [mx, my, mv] = P(...MARQ, 1.01); if (mv) pill(mx + 4, my + 24, 'Marquises', '#7FE3FF', '#151515', 14, pop(t - 13.3), Math.min(a, clamp((t - 13.3) / 0.3))); } }
  // 3. les îles : des points minuscules
  if (t > 14.9 && t < 21.4) { const a = Math.min(clamp((t - 15.0) / 0.4), clamp((21.4 - t) / 0.4)); ISLES.forEach((c, i) => dot(c, 2.4 + 0.8 * Math.sin(t * 5 + i), a * clamp((t - 15.2 - i * 0.03) / 0.2)));
    if (t > 16.0) pill(innerWidth / 2, 700, '118 îles', 'rgba(21,21,21,.88)', '#F3EEE3', 20, pop(t - 16.1), a);
    if (t > 19.3) pill(innerWidth / 2, 752, '0,09 % de la zone', '#FF4F1F', '#fff', 22, pop(t - 19.4), a); }
  // 4. demain : Groenland (carte trompeuse)
  if (t > 28.6) { const a = clamp((t - 28.6) / 0.5); fillC('304', '#F3EEE3', a * 0.8); const [x, y, v] = P(-41, 72, 1.01); if (v) pill(x, y + 10, '?', '#FF4F1F', '#fff', 26, pop(t - 29.0), a); }
}
const CAPS = [
  { t: 0, html: "Combien de <em>France</em> dans la Polynésie ?" },
  { t: 2.98, html: "<em>Plus de 8.</em>", step: 0.18 },
  { t: 4.18, html: "Avec sa <em>mer</em>, l'océan qui lui revient…", step: 0.3 },
  { t: 7.40, html: "… plus grande que toute l'<em>Union européenne</em>.", step: 0.24 },
  { t: 10.54, html: "Pose <em>Tahiti</em> sur <em>Paris</em>…", step: 0.25 },
  { t: 12.46, html: "… les Marquises tombent près de <em>Stockholm</em>.", step: 0.24 },
  { t: 14.90, html: "Pourtant, ses <em>118 îles</em> réunies…", step: 0.4 },
  { t: 17.94, html: "… moins d'<em>un millième</em> de cette zone.", step: 0.34 },
  { t: 21.34, html: "À elle seule : <em>plus de la moitié</em> de la mer française…", step: 0.3 },
  { t: 25.58, html: "… la <em>2e</em> plus grande du monde.", step: 0.24 },
  { t: 27.96, html: "Demain : la carte de ton école <em>te ment</em>.", step: 0.3 },
  { t: 30.62, html: "Tu regardes depuis <em>quel pays</em> ?", step: 0.12 },
];
const capEl = document.getElementById('cap'), srcEl = document.getElementById('src');
let curCap = -1;
function words(html) { const tmp = document.createElement('div'); tmp.innerHTML = html; const out = []; const walk = (n, em) => { for (const c of n.childNodes) { if (c.nodeType === 3) c.textContent.split(/(\s+)/).forEach((w) => { if (w.trim()) out.push({ w, em }); else if (w) out.push({ sp: true }); }); else walk(c, em || c.nodeName === 'EM'); } }; walk(tmp, false); return out; }
function drawCaption(t) {
  let i = -1; CAPS.forEach((c, k) => { if (t >= c.t) i = k; });
  const c = CAPS[i]; const next = CAPS[i + 1]; const instant = i === 0;
  if (i !== curCap) { curCap = i; const ws = words(c.html); let k = 0; capEl.innerHTML = ws.map((x) => x.sp ? ' ' : `<span data-k="${k++}">${x.em ? `<em>${x.w}</em>` : x.w}</span>`).join(''); }
  const stepW = c.step || 0.2;
  capEl.querySelectorAll('span').forEach((s) => { const k = +s.dataset.k; s.style.opacity = instant ? 1 : clamp((t - c.t - k * stepW) / 0.12); });
  capEl.style.opacity = next ? clamp((next.t - t) / 0.18) : 1;
}
const $ = (id) => document.getElementById(id);
function bars(t) {
  const aA = Math.min(clamp((t - 7.5) / 0.35), clamp((10.5 - t) / 0.35)); $('bA').style.opacity = aA;
  const kA = ease((t - 7.6) / 0.9); $('a1').style.width = (100 * kA) + '%'; $('a2').style.width = (100 * 4.10 / 4.54 * kA) + '%';
  const aB = Math.min(clamp((t - 21.4) / 0.35), clamp((27.8 - t) / 0.35)); $('bB').style.opacity = aB;
  const kB = ease((t - 21.5) / 0.8), kB2 = ease((t - 22.6) / 1.0); $('b1').style.width = (100 * kB) + '%'; $('b2').style.width = (100 * 0.5163 * kB2) + '%';
}
window.seek = function (t) { t += window.T_OFF || 0;
  const c = cam(t);
  spin.rotation.y = c.s; tilt.rotation.x = c.ti; camera.position.set(0, 0.12, c.d); camera.lookAt(0, 0, 0);
  G.clouds.rotation.y = t * 0.012;
  earthMat.uniforms.hiTex.value = HI;
  if (G.antLine) G.antLine.material.opacity = 0;
  updateSun(); drawCaption(t); bars(t);
  srcEl.style.opacity = clamp((t - 30.0) / 0.4);
  $('fol').style.opacity = clamp((t - 30.9) / 0.4);
  drawFx(t); composer.render();
};
{ const h = document.getElementById('hud'); if (h) h.style.display = 'none'; }
window.videoReady = true;
