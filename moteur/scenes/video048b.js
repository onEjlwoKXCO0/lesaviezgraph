// 048 Baarle — nouveau passage « la règle des maisons » (15,8 → 27,5 s), 29/12/2026, rendu « visualisation architecturale ».
// Rue en relief posée sur la vraie photo satellite (image de la vidéo publiée à 15,8 s, Sentinel-2) : caméra orthographique
// qui passe de la vue satellite à l'isométrique, matériaux PBR, ombres douces, occlusion ambiante (GTAO), anti-crénelage.
// Les images 474 à 824 sont rendues ici puis collées dans la vidéo publiée (videos/048/splice.py). Une seule pastille qui rebondit par phrase.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { G, clamp, ease, easeOut, lerp, win, overlay, captions, pop, loadFlags, flag } from './lib.js';
G.setAutoSpin(0);
await loadFlags(['nl', 'be']);
const X = overlay('');
document.head.insertAdjacentHTML('beforeend', `<style>#ov::before{display:none}#grad{position:fixed;inset:0 0 auto 0;height:330px;z-index:8;pointer-events:none;background:linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.45) 60%,rgba(0,0,0,0))}
#cred{position:fixed;left:0;right:0;top:893px;text-align:center;font-family:Inter;font-weight:600;font-size:9.5px;color:rgba(243,238,227,.85);z-index:9;text-shadow:0 0 4px #000}
#bg{position:fixed;inset:0;width:100%;height:100%;z-index:5}#gl{position:fixed;inset:0;z-index:6}</style>`);
document.body.insertAdjacentHTML('beforeend', `<img id="bg" src="/data/baarle-fond-048.jpg"><div id="grad"></div><div id="cred">Contains modified Copernicus Sentinel data 2024 · contours © OpenStreetMap</div>`);
await document.getElementById('bg').decode();

// ── moteur de rendu ──
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(2); R.setSize(innerWidth, innerHeight); R.domElement.id = 'gl';
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; document.body.appendChild(R.domElement);
const S = new THREE.Scene(); S.background = new THREE.Color('#16201b');
const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = 0.55;
const PH = 100, PW = PH * innerWidth / innerHeight, ASP = innerWidth / innerHeight;
const C3 = new THREE.OrthographicCamera(-PW / 2, PW / 2, PH / 2, -PH / 2, 0.1, 1000);

// ── sol : la photo satellite (sans éclairage, pour coller à la vidéo) + une couche qui reçoit les ombres ──
const tex = await new THREE.TextureLoader().loadAsync('/data/baarle-fond-048.jpg'); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: tex })); ground.rotation.x = -Math.PI / 2; S.add(ground);
const far = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshBasicMaterial({ color: '#2c4235' })); far.rotation.x = -Math.PI / 2; far.position.y = -0.05; S.add(far);
const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.ShadowMaterial({ opacity: 0.42 })); shadowCatcher.rotation.x = -Math.PI / 2; shadowCatcher.position.y = 0.03; shadowCatcher.receiveShadow = true; S.add(shadowCatcher);

// ── lumière douce : ciel + soleil bas, ombres douces ──
S.add(new THREE.HemisphereLight('#eaf2ff', '#5b5040', 0.85));
const sun = new THREE.DirectionalLight('#fff0d6', 2.6); sun.position.set(-26, 34, 22); sun.target.position.set(0, 0, 6); S.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 }); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;

// ── textures procédurales (briques, tuiles, pavés, asphalte) ──
function canvasTex(w, h, draw, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const brickMap = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#d9d2c6'; g.fillRect(0, 0, w, h); const bh = h / 16, bw = w / 8;
  for (let r = 0; r < 16; r++) for (let c = -1; c < 9; c++) { const x = c * bw + (r % 2) * bw / 2, y = r * bh; const l = 236 + rnd() * 16 - 8; g.fillStyle = `rgb(${l},${l - 6},${l - 16})`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4); } });
const tileMap = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2b2524'; g.fillRect(0, 0, w, h); const th = h / 14, tw = w / 10;
  for (let r = 0; r < 14; r++) for (let c = -1; c < 11; c++) { const x = c * tw + (r % 2) * tw / 2, y = r * th; const l = 70 + rnd() * 18; g.fillStyle = `rgb(${l + 26},${l - 4},${l - 12})`; g.beginPath(); g.roundRect(x + 1.5, y + 1.5, tw - 3, th - 1, [0, 0, 6, 6]); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 1.5, y + th - 4, tw - 3, 3); } });
const paveMap = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#8f8a82'; g.fillRect(0, 0, w, h); const s = w / 16; for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) { const l = 168 + rnd() * 20; g.fillStyle = `rgb(${l},${l - 3},${l - 8})`; g.fillRect(c * s + 1.5, r * s + 1.5, s - 3, s - 3); } }, 6, 2);
const asphMap = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a4c4f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const l = 60 + rnd() * 40; g.fillStyle = `rgba(${l},${l},${l + 3},.5)`; g.fillRect(rnd() * w, rnd() * h, 1.4, 1.4); } }, 10, 6);
const M = (o) => new THREE.MeshStandardMaterial(o);
const mat = { plinth: M({ color: '#6d6a66', roughness: 0.9 }), trim: M({ color: '#f4f1ea', roughness: 0.55 }), glass: M({ color: '#2b4b63', roughness: 0.06, metalness: 0.35, envMapIntensity: 1.6 }),
  roof: M({ map: tileMap, roughness: 0.72 }), gutter: M({ color: '#3b3d40', roughness: 0.4, metalness: 0.6 }), pave: M({ map: paveMap, roughness: 0.92, transparent: true }), asph: M({ map: asphMap, roughness: 0.95, transparent: true }),
  curb: M({ color: '#b9b4aa', roughness: 0.85, transparent: true }), leaf: M({ color: '#3f7a3a', roughness: 0.85, flatShading: true }), leaf2: M({ color: '#4f8f45', roughness: 0.85, flatShading: true }), trunk: M({ color: '#5a4332', roughness: 0.9 }),
  hedge: M({ color: '#2f6634', roughness: 0.95, flatShading: true }), metal: M({ color: '#c9c3b8', roughness: 0.3, metalness: 0.9 }) };
const box = (w, h, d, m, x = 0, y = 0, z = 0, cast = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; return b; };
const brickMat = (w, h) => { const t = brickMap.clone(); t.needsUpdate = true; t.repeat.set(w / 2.4, h / 1.8); return M({ map: t, roughness: 0.88, color: '#ffffff' }); };

// ── la rue : chaussée, trottoirs avec bordures (apparaissent avec les maisons) ──
const Z0 = 6; const street = new THREE.Group(); S.add(street);
street.add(box(46, 0.06, 7, mat.asph, 0, 0.03, Z0 + 7.2, false), box(46, 0.16, 3.2, mat.pave, 0, 0.08, Z0 + 4.0, false), box(46, 0.22, 0.28, mat.curb, 0, 0.11, Z0 + 5.65, false), box(46, 0.16, 2.6, mat.pave, 0, 0.08, Z0 + 12.0, false));
const fadeMats = [mat.asph, mat.pave, mat.curb];

// ── maisons ──
const CREAM = new THREE.Color('#ffffff'), YEL = new THREE.Color('#FFD84D'), ORA = new THREE.Color('#FF8A3A');
function roofOn(g, W, Dp, H, rh) { // deux pans de tuiles avec débord, pignons en brique, gouttières, cheminée
  const ov = 0.45, slope = Math.atan2(rh, Dp / 2), len = (Dp / 2 + ov) / Math.cos(slope);
  for (const s of [-1, 1]) { const m = mat.roof.clone(); m.map = tileMap.clone(); m.map.needsUpdate = true; m.map.repeat.set((W + 0.9) / 2, len / 1.6);
    const p = box(W + 0.9, 0.16, len, m); p.position.set(0, H + rh / 2 - ov * Math.tan(slope) / 2, s * (Dp / 4 + ov / 2)); p.rotation.x = s * slope; g.add(p);
    const gut = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, W + 0.9, 10), mat.gutter); gut.rotation.z = Math.PI / 2; gut.position.set(0, H - ov * Math.tan(slope) - 0.05, s * (Dp / 2 + ov - 0.05)); gut.castShadow = true; g.add(gut); }
  const sh = new THREE.Shape(); sh.moveTo(-Dp / 2, 0); sh.lineTo(0, rh); sh.lineTo(Dp / 2, 0); sh.lineTo(-Dp / 2, 0);
  for (const s of [-1, 1]) { const gm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }), brickMat(Dp, rh)); gm.rotation.y = Math.PI / 2; gm.position.set(s * (W / 2) - 0.1, H, 0); gm.castShadow = true; g.add(gm); }
  g.add(box(0.7, 1.6, 0.7, brickMat(0.7, 1.6), W / 2 - 1.1, H + rh - 0.2, -0.6), box(0.85, 0.12, 0.85, mat.plinth, W / 2 - 1.1, H + rh + 0.62, -0.6)); }
function windowOn(g, x, y, z, w = 1.15, h = 1.05) { g.add(box(w + 0.18, h + 0.18, 0.1, mat.trim, x, y, z), box(w, h, 0.06, mat.glass, x, y, z + 0.04), box(0.06, h, 0.04, mat.trim, x, y, z + 0.08), box(w, 0.06, 0.04, mat.trim, x, y, z + 0.08), box(w + 0.36, 0.08, 0.22, mat.trim, x, y - h / 2 - 0.12, z + 0.08)); }
function treeAt(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.2, 8), mat.trunk); tr.position.y = 1.1; tr.castShadow = true; g.add(tr);
  [[0, 2.9, 0, 1.25, mat.leaf], [0.55, 2.5, 0.3, 0.9, mat.leaf2], [-0.5, 2.6, -0.2, 0.95, mat.leaf2], [0, 3.6, 0, 0.8, mat.leaf]].forEach(([a, b, c, r, m]) => { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); f.position.set(a, b, c); f.castShadow = true; g.add(f); }); S.add(g); return g; }
function doorGroup() { const d = new THREE.Group(); const slab = M({ color: '#b8331d', roughness: 0.45 });
  d.add(box(1.4, 2.4, 0.14, mat.trim, 0, 1.5, 0.05), box(1.1, 2.15, 0.12, slab, 0, 1.42, 0.1), box(0.36, 0.7, 0.05, slab, -0.24, 1.95, 0.17), box(0.36, 0.7, 0.05, slab, 0.24, 1.95, 0.17), box(0.36, 0.7, 0.05, slab, -0.24, 0.95, 0.17), box(0.36, 0.7, 0.05, slab, 0.24, 0.95, 0.17),
    box(1.7, 0.1, 0.7, mat.trim, 0, 2.85, 0.35), box(1.6, 0.2, 0.7, mat.plinth, 0, 0.1, 0.45));
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), mat.metal); hd.position.set(0.38, 1.4, 0.2); d.add(hd); d.userData.slab = slab; return d; }
const houses = [];
function house(x, split, wallTint) { const g = new THREE.Group(); g.position.set(x, 0, Z0); S.add(g); const W = 6, Dp = 5, H = 3.6, rh = 2.3; const walls = [];
  if (split) { const xb = 0.6, wl = W / 2 + xb, wr = W / 2 - xb; const mL = brickMat(wl, H), mR = brickMat(wr, H); g.add(box(wl, H, Dp, mL, -W / 2 + wl / 2, H / 2 + 0.3, 0), box(wr, H, Dp, mR, xb + wr / 2, H / 2 + 0.3, 0)); walls.push(mL, mR); }
  else { const m = brickMat(W, H); m.color.set(wallTint); g.add(box(W, H, Dp, m, 0, H / 2 + 0.3, 0)); walls.push(m); }
  g.add(box(W + 0.12, 0.42, Dp + 0.12, mat.plinth, 0, 0.21, 0));
  const top = new THREE.Group(); top.position.y = 0.3; g.add(top); roofOn(top, W, Dp, H, rh);
  windowOn(g, -1.75, 2.3, Dp / 2 + 0.02, 1.15, 1.0); windowOn(g, 1.75, 2.3, Dp / 2 + 0.02, 1.15, 1.0);
  if (!split) { const d = doorGroup(); d.position.set(0, 0, Dp / 2); d.scale.set(0.9, 0.9, 0.9); g.add(d); }
  g.add(box(W - 0.4, 0.9, 0.7, mat.hedge, 0, 0.45, -Dp / 2 - 1.2));
  houses.push({ g, walls }); return g; }
house(-8.4, false, '#f3e3cf'); const mid = house(0, true); house(8.4, false, '#e9e4dc');
const door = doorGroup(); door.position.set(1.75, 0, 2.5); mid.add(door);
const TREES = [[-13.4, Z0 + 4.4, 1.05], [5.0, Z0 + 4.6, 0.8], [13.6, Z0 + 4.2, 1.1], [-4.2, Z0 - 5.4, 1.2]].map(([x, z, s]) => ({ g: treeAt(x, z), s }));
// frontière : pointillés blancs au sol et ligne sur la façade
const dashes = []; for (let z = -60; z <= 60; z += 1.6) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.9), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); d.rotation.x = -Math.PI / 2; d.position.set(0.6, 0.2, Z0 + z); S.add(d); dashes.push(d); }
const wallLine = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.65, 0.06), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); wallLine.position.set(0.6, 2.12, 2.5 + 0.08); wallLine.renderOrder = 2; mid.add(wallLine);

// ── post-traitement : occlusion ambiante, sortie, anti-crénelage ──
const comp = new EffectComposer(R); comp.setPixelRatio(2); comp.setSize(innerWidth, innerHeight);
comp.addPass(new RenderPass(S, C3)); const ao = new GTAOPass(S, C3, innerWidth * 2, innerHeight * 2); ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = 1.0;
ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.2, scale: 1.0, samples: 16 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 }); comp.addPass(ao);
comp.addPass(new OutputPass()); comp.addPass(new SMAAPass(innerWidth * 2, innerHeight * 2));

// ── caméra orthographique : vue satellite (de dessus) → isométrique, puis lent tour de la maison ──
// el = hauteur angulaire (90° = de dessus), az = azimut, hh = demi-hauteur visible, cible (x, y, z)
const K = [
  { t: 15.80, el: 90, az: 0, hh: 50, x: 0, y: 0, z: 0 },
  { t: 17.40, el: 58, az: 22, hh: 19, x: 0, y: 1.5, z: Z0 + 1 },
  { t: 19.00, el: 38, az: 36, hh: 12.5, x: 0, y: 2.0, z: Z0 + 2 },
  { t: 20.60, el: 35.3, az: 30, hh: 10.5, x: 0.4, y: 2.2, z: Z0 + 2 },
  { t: 22.20, el: 33, az: 22, hh: 7.4, x: 1.0, y: 2.0, z: Z0 + 2.4 },
  { t: 24.20, el: 33, az: 10, hh: 7.8, x: 0.4, y: 2.1, z: Z0 + 2.4 },
  { t: 26.40, el: 34, az: -8, hh: 7.4, x: -1.2, y: 2.0, z: Z0 + 2.4 },
  { t: 27.50, el: 40, az: -16, hh: 10.5, x: -0.8, y: 1.8, z: Z0 + 1.5 },
];
function pchip(vals, ts) { const n = vals.length, h = [], dl = [], m = new Array(n).fill(0); for (let i = 0; i < n - 1; i++) { h[i] = ts[i + 1] - ts[i]; dl[i] = (vals[i + 1] - vals[i]) / h[i]; }
  for (let i = 1; i < n - 1; i++) { if (dl[i - 1] * dl[i] <= 0) m[i] = 0; else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / dl[i - 1] + w2 / dl[i]); } }
  return (t) => { t = clamp(t, ts[0], ts[n - 1]); let i = 0; while (i < n - 2 && t > ts[i + 1]) i++; const u = (t - ts[i]) / h[i];
    return (2 * u ** 3 - 3 * u ** 2 + 1) * vals[i] + (u ** 3 - 2 * u ** 2 + u) * h[i] * m[i] + (-2 * u ** 3 + 3 * u ** 2) * vals[i + 1] + (u ** 3 - u ** 2) * h[i] * m[i + 1]; }; }
const TS = K.map((k) => k.t), F = Object.fromEntries(['el', 'az', 'hh', 'x', 'y', 'z'].map((c) => [c, pchip(K.map((k) => k[c]), TS)]));
const DR = Math.PI / 180;
function camAt(t) { const el = F.el(t) * DR, az = F.az(t) * DR, hh = F.hh(t), T = new THREE.Vector3(F.x(t), F.y(t), F.z(t));
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); C3.position.copy(T).addScaledVector(dir, 300);
  C3.up.set(-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el)); C3.lookAt(T);
  C3.left = -hh * ASP; C3.right = hh * ASP; C3.top = hh; C3.bottom = -hh; C3.near = 1; C3.far = 900; C3.updateProjectionMatrix(); C3.updateMatrixWorld(); }

const v3 = new THREE.Vector3();
const scr = (x, y, z) => { v3.set(x, y, z).project(C3); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight]; };
function tag(txt, bg, fg, x, y, a, dx) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.translate(dx * (1 - a), 0); X.font = '900 14px Archivo'; const w = X.measureText(txt).width + 16; X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 8; X.fillStyle = bg; X.beginPath(); X.roundRect(x - w / 2, y - 12, w, 24, 8); X.fill(); X.shadowBlur = 0; X.fillStyle = fg; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(txt, x, y + 1); X.restore(); }
function note(txt, y, a, bg = 'rgba(12,14,20,.8)', fg = '#F3EEE3') { if (a <= 0) return; X.save(); X.globalAlpha = a; X.font = '700 13px Grotesk'; const w = X.measureText(txt).width + 22; X.translate((1 - a) * 18, 0); X.fillStyle = bg; X.beginPath(); X.roundRect(innerWidth / 2 - w / 2, y - 14, w, 28, 14); X.fill(); X.fillStyle = fg; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(txt, innerWidth / 2, y + 1); X.restore(); }

const cap = captions([
  { t: 15.62, html: 'Mais le plus fou, c\u2019est la règle pour les <em>maisons</em>.', step: 0.2 },
  { t: 18.55, html: 'Quand la <em>frontière</em> coupe une maison en deux,', step: 0.22 },
  { t: 20.71, html: 'c\u2019est la <em>porte d\u2019entrée</em> qui décide du pays.', step: 0.25 },
  { t: 23.52, html: 'Une habitante a même changé de pays… en déplaçant sa <em>porte</em>.', step: 0.27 },
  { t: 27.45, html: 'Demain', instant: true },
]);
const tint = (m, c, k) => m.color.copy(CREAM).lerp(c, clamp(k));
window.seek = function (t) {
  camAt(t);
  // la rue et les maisons sortent du sol, l'une après l'autre
  const aS = clamp((t - 16.0) / 0.7); fadeMats.forEach((m) => { m.opacity = aS; }); street.visible = aS > 0;
  houses.forEach((h, k) => { const u = easeOut((t - 16.15 - k * 0.22) / 0.9); h.g.scale.set(1, Math.max(0.001, u), 1); h.g.visible = u > 0.002; });
  TREES.forEach((tr, k) => { const u = easeOut((t - 16.6 - k * 0.15) / 0.8); tr.g.scale.setScalar(Math.max(0.001, u) * tr.s); tr.g.visible = u > 0.002; });
  // la frontière se dessine de loin vers nous (18,6 → 19,8 s)
  dashes.forEach((d) => { const z = d.position.z - Z0; d.material.opacity = 0.95 * clamp((t - 18.6 - (60 - z) / 120 * 1.2) / 0.15); });
  wallLine.material.opacity = clamp((t - 19.35) / 0.2);
  // couleurs : les deux moitiés prennent la couleur de leur pays sur « deux » ; toute la maison suit la porte
  const kS = ease((t - 19.95) / 0.45), kN = ease((t - 22.35) / 0.55), kB = ease((t - 26.25) / 0.6); const [mL, mR] = houses[1].walls;
  if (t < 22.35) { tint(mL, YEL, kS); tint(mR, ORA, kS); } else if (t < 26.25) { mL.color.copy(YEL).lerp(ORA, kN); mR.color.copy(ORA); } else { mL.color.copy(ORA).lerp(YEL, kB); mR.color.copy(ORA).lerp(YEL, kB); }
  // la porte s'éclaire sur « porte » (21,0 s), puis glisse côté Belgique (25,2 → 26,3 s)
  const gl = Math.max(win(t, 20.9, 23.0, 0.25, 0.5), win(t, 25.0, 26.9, 0.25, 0.5)); door.userData.slab.emissive.setRGB(0.5 * gl, 0.14 * gl, 0.04 * gl);
  door.position.x = lerp(1.75, -1.85, ease((t - 25.2) / 1.1));
  comp.render();
  // début et fin en fondu sur la photo satellite (raccords invisibles avec la vidéo publiée)
  R.domElement.style.opacity = Math.min(clamp((t - 15.8) / 0.35), 1 - clamp((t - 26.95) / 0.45));
  document.getElementById('grad').style.opacity = Math.min(clamp((t - 15.85) / 0.5), 1 - clamp((t - 26.95) / 0.45));
  X.clearRect(0, 0, innerWidth, innerHeight);
  const aP = win(t, 19.55, 22.25, 0.35, 0.3); { const [lx, ly] = scr(-2.6, 0.3, Z0 + 4.4), [rx, ry] = scr(3.4, 0.3, Z0 + 4.4); tag('Belgique', '#FFD84D', '#151515', lx, ly, aP, -20); tag('Pays-Bas', '#FF8A3A', '#fff', rx, ry, aP, 20); }
  { const [dx, dy] = scr(door.position.x, 4.2, Z0 + 2.6); const aN = win(t, 22.6, 25.3, 0.12, 0.3), aB = clamp((t - 26.45) / 0.12) * (1 - clamp((t - 26.95) / 0.4));
    if (aN > 0) flag(X, 'nl', dx, dy, 34, aN, pop(t - 22.6) || 1); if (aB > 0) flag(X, 'be', dx, dy, 34, aB, pop(t - 26.45) || 1); }
  note('porte aux Pays-Bas → maison néerlandaise', 840, win(t, 22.75, 25.0, 0.35, 0.35), 'rgba(255,138,58,.94)', '#fff');
  note('porte en Belgique → maison belge', 840, win(t, 26.5, 27.3, 0.3, 0.3), 'rgba(255,216,77,.96)', '#151515');
  cap(t);
};
window.videoReady = true;
