// Outils communs des scènes (29/12/2026) : caméra PCHIP, calque texte, projections, formes vraie taille, drapeaux, sous-titres.
// Règle de montage (29/12) : le rythme vient du mouvement ; une seule pastille qui rebondit par phrase, le reste en fondu ou glissé.
import * as THREE from 'three';
export const G = window.globe;
export const { scene, spin, tilt, camera, composer, earthMat, byId, toVec } = G;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const lerp = (a, b, k) => a + (b - a) * k;
export const D = Math.PI / 180;
export const face = (lon, lat, k = 0.9) => ({ s: -Math.PI / 2 - lon * D, ti: lat * D * k });
export const win = (t, a, b, fi = 0.3, fo = 0.3) => Math.min(clamp((t - a) / fi), clamp((b - t) / fo));

// caméra : images clés {t, s, ti, d, p, y}, interpolation monotone (pas de dépassement, pas d'aller-retour)
export function makeCam(K) {
  const CH = ['s', 'ti', 'd', 'p', 'y'], TAN = {};
  for (const ch of CH) { const n = K.length, h = [], dl = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) { h[i] = K[i + 1].t - K[i].t; dl[i] = (K[i + 1][ch] - K[i][ch]) / h[i]; }
    for (let i = 1; i < n - 1; i++) { if (dl[i - 1] * dl[i] <= 0) m[i] = 0; else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / dl[i - 1] + w2 / dl[i]); } }
    TAN[ch] = m; }
  return (t) => { t = clamp(t, K[0].t, K[K.length - 1].t); let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], h = b.t - a.t, u = (t - a.t) / h;
    const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u;
    const o = {}; for (const ch of CH) o[ch] = h00 * a[ch] + h10 * h * TAN[ch][i] + h01 * b[ch] + h11 * h * TAN[ch][i + 1]; o.p = clamp(o.p, 0, 1.15); return o; };
}
// décale l'image vers le bas (le sujet au centre malgré la vue de drone) ; oy en pixels CSS, négatif = vers le bas
export function viewOffset(oy) { camera.setViewOffset(innerWidth, innerHeight, 0, oy, innerWidth, innerHeight); camera.updateProjectionMatrix(); }
export function applyCam(c) {
  spin.rotation.y = c.s; tilt.rotation.x = c.ti;
  const dist = c.d - 1, sp = Math.sin(c.p); const F = new THREE.Vector3(-Math.sin(c.y), Math.cos(c.y), 0);
  camera.position.set(Math.sin(c.y) * sp * dist, 0.12 * (1 - sp) - Math.cos(c.y) * sp * dist, 1 + Math.cos(c.p) * dist);
  camera.up.copy(F); camera.lookAt(F.x * 0.15 * sp, F.y * 0.15 * sp, clamp(sp / 0.35));
  const s = camera.position.clone().normalize().add(new THREE.Vector3(-0.35, 0.3, 0)).normalize(); earthMat.uniforms.sunDir.value.copy(s);
}

// calque : marque, sous-titre du haut, sources, pied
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
#ov .cap span{opacity:0;display:inline-block;margin-right:.24em;transform-origin:0% 80%}
#ov .src{position:absolute;left:50px;right:50px;top:300px;background:rgba(0,0,0,.55);padding:6px 10px;border-radius:8px;font-family:Inter;font-weight:600;font-size:11px;color:#F3EEE3;opacity:0;text-shadow:0 0 6px #000}
#fx{position:fixed;inset:0;z-index:8;pointer-events:none}
`;
export function overlay(srcText, extraHtml = '', extraCss = '') {
  document.head.insertAdjacentHTML('beforeend', `<style>${css}${extraCss}</style>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="ov"><div class="brand">le saviez graph <i>●●●●<b>●</b></i></div><div class="chk">✓ FAIT VÉRIFIÉ</div><div class="cap" id="cap"></div><div class="src" id="src">${srcText}</div>${extraHtml}</div>`);
  const fx = document.createElement('canvas'); fx.width = innerWidth * 2; fx.height = innerHeight * 2; fx.style.width = innerWidth + 'px'; fx.style.height = innerHeight + 'px'; fx.id = 'fx';
  document.getElementById('ov').before(fx); const X = fx.getContext('2d'); X.scale(2, 2);
  const h = document.getElementById('hud'); if (h) h.style.display = 'none';
  return X;
}
export const $ = (id) => document.getElementById(id);

// sous-titres : mots révélés au rythme de la voix ; seul le mot clé (<em>) grossit un peu
export function captions(CAPS) {
  const capEl = $('cap'); let cur = -1;
  const words = (html) => { const tmp = document.createElement('div'); tmp.innerHTML = html; const out = []; const walk = (n, em) => { for (const c of n.childNodes) { if (c.nodeType === 3) c.textContent.split(/(\s+)/).forEach((w) => { if (w.trim()) out.push({ w, em }); }); else walk(c, em || c.nodeName === 'EM'); } }; walk(tmp, false); return out; };
  return (t) => { let i = -1; CAPS.forEach((c, k) => { if (t >= c.t) i = k; }); if (i < 0) { capEl.innerHTML = ''; return; }
    const c = CAPS[i], next = CAPS[i + 1];
    if (i !== cur) { cur = i; let k = 0; capEl.innerHTML = words(c.html).map((x) => `<span data-k="${k++}">${x.em ? `<em>${x.w}</em>` : x.w}</span>`).join(''); }
    const st = c.step || 0.2;
    capEl.querySelectorAll('span').forEach((s) => { const u = t - c.t - (+s.dataset.k) * st; s.style.opacity = c.instant ? 1 : clamp(u / 0.12); const em = !!s.querySelector('em'); const b = em && u > 0 && u < 0.35 ? 1 + 0.12 * Math.sin(u / 0.35 * Math.PI) : 1; s.style.transform = `translateY(${c.instant ? 0 : (1 - easeOut(u / 0.2)) * 6}px) scale(${b.toFixed(3)})`; });
    capEl.style.opacity = next ? clamp((next.t - t) / 0.15) : (c.end ? clamp((c.end - t) / 0.2) : 1); };
}

// projections
const wp = new THREE.Vector3(), cp3 = new THREE.Vector3();
export function proj(v) { wp.copy(v); spin.localToWorld(wp); const n = wp.clone().normalize(); cp3.copy(camera.position).sub(wp); const vis = n.dot(cp3) > 0; wp.project(camera); return [(wp.x + 1) / 2 * innerWidth, (1 - wp.y) / 2 * innerHeight, vis]; }
export const P = (lon, lat, r = 1.006) => proj(toVec(lat, lon, r));
export function frameAt(lon, lat) { const C = toVec(lat, lon, 1).normalize(); const E = new THREE.Vector3(0, 1, 0).cross(C).normalize(); const Nn = C.clone().cross(E).normalize(); return { C, E, Nn }; }
export function onSphere(F, x, y, r = 1.007) { const rr = Math.hypot(x, y) || 1e-9; return F.C.clone().multiplyScalar(Math.cos(rr)).add(F.E.clone().multiplyScalar(x / rr * Math.sin(rr))).add(F.Nn.clone().multiplyScalar(y / rr * Math.sin(rr))).normalize().multiplyScalar(r); }
export function local(F, lon, lat) { const v = toVec(lat, lon, 1).normalize(); const c = clamp(v.dot(F.C), -1, 1); const ang = Math.acos(c); const e = v.dot(F.E), n = v.dot(F.Nn); const h = Math.hypot(e, n) || 1e-9; return [e / h * ang, n / h * ang]; }
// ajoute des points sur les longs côtés droits (49e parallèle, 141e méridien…) : sinon le trait coupe le globe en ligne droite (bande noire, 29/12)
export function densify() { if (G.__dense || !byId.size) return; G.__dense = true; const STEP = 0.75;
  for (const c of byId.values()) c.rings = c.rings.map((r) => { const o = []; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; o.push(p); const dl = q[0] - p[0], da = q[1] - p[1]; if (Math.abs(dl) > 180) continue; const n = Math.floor(Math.max(Math.abs(dl), Math.abs(da)) / STEP); for (let k = 1; k < n; k++) o.push([p[0] + dl * k / n, p[1] + da * k / n]); } return o; }); }
densify();
export const mainRing = (c) => c.rings.reduce((a, r) => { const ar = Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + (p[0] * q[1] - q[0] * p[1]); }, 0)); return ar > a.ar ? { r, ar } : a; }, { r: null, ar: -1 }).r;
// forme « vraie taille » d'un pays (anneau principal) en coordonnées locales (radians) autour de son centre
export function trueShape(id) { densify(); const c = byId.get(id); const F = frameAt(...c.centroid); return mainRing(c).map(([lo, la]) => local(F, lo, la)); }
// dessine une forme locale posée en (lon, lat), échelle sc, rotation rot (rad)
export function shape(X, pts, [lo, la], sc, a, fill, stroke, glow = 6, rot = 0, r = 1.008) { if (a <= 0 || sc <= 0) return; const F = frameAt(lo, la); const cr = Math.cos(rot), sr = Math.sin(rot);
  X.save(); X.globalAlpha = a; X.fillStyle = fill; X.strokeStyle = stroke; X.lineWidth = 1.4; X.shadowColor = stroke; X.shadowBlur = glow; X.beginPath(); let pen = false;
  for (const [x0, y0] of pts) { const x = (x0 * cr - y0 * sr) * sc, y = (x0 * sr + y0 * cr) * sc; const [px, py, v] = proj(onSphere(F, x, y, r)); if (!v) { pen = false; continue; } if (pen) X.lineTo(px, py); else { X.moveTo(px, py); pen = true; } } X.closePath(); X.fill(); X.stroke(); X.restore(); }
// remplit un pays réel (tous ses anneaux)
export function fillC(X, id, col, a, stroke = 'rgba(255,255,255,.9)', w = 1.2, glow = 0) { densify(); const c = byId.get(id); if (!c || a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = col; X.strokeStyle = stroke; X.lineWidth = w; X.shadowColor = stroke; X.shadowBlur = glow;
  for (const ring of c.rings) { if (ring.length < 3) continue; X.beginPath(); let pen = false, any = false; for (const [lo, la] of ring) { const [x, y, v] = P(lo, la); if (!v) { pen = false; continue; } any = true; if (pen) X.lineTo(x, y); else { X.moveTo(x, y); pen = true; } } if (any) { X.closePath(); X.fill(); X.stroke(); } } X.restore(); }
export function ringAt(X, [lo, la], u, col, maxR = 60, w = 3) { if (u < 0 || u > 1) return; const [x, y, v] = P(lo, la, 1.008); if (!v) return; X.save(); X.globalAlpha = 1 - u; X.strokeStyle = col; X.lineWidth = w; X.shadowColor = col; X.shadowBlur = 12; X.beginPath(); X.arc(x, y, 6 + maxR * easeOut(u), 0, 7); X.stroke(); X.restore(); }

// pastille ; pop(u) : seul rebond autorisé (1 par phrase, sur le mot clé)
export const pop = (u) => (u < 0 ? 0 : u < 0.35 ? 1 + 0.3 * Math.sin((u / 0.35) * Math.PI) : 1);
export function pill(X, x, y, txt, bg, fg, size, sc = 1, a = 1, dy = 0) { if (a <= 0 || sc <= 0) return; X.save(); X.globalAlpha = a; X.translate(x, y + dy); X.scale(sc, sc); X.font = `900 ${size}px Archivo`; X.textAlign = 'center'; X.textBaseline = 'middle'; const w = X.measureText(txt).width + size * 0.9, h = size * 1.5; X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 8; X.fillStyle = bg; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, h / 2.6); X.fill(); X.shadowBlur = 0; X.fillStyle = fg; X.fillText(txt, 0, 1); X.restore(); }

// drapeaux (moteur/flags/xx.png, flag-icons MIT)
const FL = {};
export async function loadFlags(codes) { await Promise.all(codes.map((c) => new Promise((ok) => { const im = new Image(); im.onload = () => { FL[c] = im; ok(); }; im.onerror = ok; im.src = `/flags/${c}.png`; }))); }
export function flag(X, code, x, y, w, a = 1, sc = 1) { const im = FL[code]; if (!im || a <= 0) return; const h = w * 0.75; X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(sc, sc); X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 8; X.fillStyle = '#fff'; X.beginPath(); X.roundRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 4); X.fill(); X.shadowBlur = 0; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, 3); X.clip(); X.drawImage(im, -w / 2, -h / 2, w, h); X.restore(); }
